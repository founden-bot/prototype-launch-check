// Optional browser regression test. The app itself has no dependencies.
const {chromium} = require('playwright');
const {join} = require('node:path');
const fs = require('node:fs/promises');
const {tmpdir} = require('node:os');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

async function check(browser,width,dir) {
  const context = await browser.newContext({viewport:{width,height:880}});
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [], sent = [], unexpected = [];
  page.context().on('weberror', err => errors.push(err.error().message));
  await page.context().route('https://founden.ai/**', async route => {
    sent.push(route.request().url());
    await route.fulfill({contentType:'text/html',body:'Test destination'});
  });
  page.context().on('request',req=>{
    const url = new URL(req.url());
    if (url.protocol.startsWith('http') && url.hostname !== 'founden.ai') unexpected.push(url.hostname);
  });
  const button = name => page.getByRole('button',{name,exact:true});
  const visible = async (p = page) => {
    await p.locator('.screen img').evaluate(img=>img.decode());
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth - innerWidth),0);
  };
  const submit = async content => {
    const popup = page.waitForEvent('popup');
    await button('Open idea in Founden').click();
    await (await popup).close();
    const url = new URL(sent.at(-1));
    assert.equal(url.pathname, '/founden/start');
    assert.equal(url.searchParams.get('utm_campaign'),'screenshot_tour');
    assert.equal(url.searchParams.get('utm_source'),'github');
    assert.equal(url.searchParams.get('utm_content'),content + '-submit');
    assert.equal(url.searchParams.get('vibe'),await page.locator('#brief').inputValue());
    assert(!url.href.includes('private-file') && !url.href.includes('image%2F'));
  };
  await page.goto(pathToFileURL(join(__dirname,'index.html')).href+'?via=github');
  await visible();
  if (process.env.SHOTS) await page.screenshot({path:join(process.env.SHOTS,'tour'+width+'.jpg'),fullPage:true});
  for (let i=0;i<3;i++) {
    await page.locator('.target').click();
    await visible();
  }
  assert.equal(await page.locator('.caption').innerText(),'Tour complete');
  assert.equal(await page.locator('#handoff').getAttribute('open'),'');
  await submit('example');
  await button('Replay').click();
  await button('Next').click();
  await button('Back').click();
  const buffer = await page.locator('.screen').screenshot();
  const item = {buffer, name:'private-file.png', mimeType:'image/png'};
  await page.locator('#files').setInputFiles([item,item]);
  await page.locator('#editing').waitFor();
  assert.equal(await page.locator('#brief').inputValue(),'');
  await visible();
  const label = 'Art & design </script><script>window.injected=true</script>';
  await page.locator('#name').fill(label);
  await page.locator('#caption').fill('Choose the cover');
  const box = await page.locator('.screen').boundingBox();
  await page.locator('.screen').click({position:{x:box.width*0.25,y:box.height*0.75}});
  await page.locator('.screen').press('Shift+ArrowRight');
  const x = await page.locator('.target').evaluate(e=>parseFloat(e.style.left));
  assert(Math.abs(x - 30) < 1);
  await button('Move later').click();
  await button('Edit screen 1').click();
  await page.locator('#caption').fill('Choose the issue');
  await button('Remove').click();
  assert.equal(await page.locator('#caption').inputValue(),'Choose the cover');
  await button('Undo last action').click();
  await button('Use tour steps').click();
  assert((await page.locator('#brief').inputValue()).includes('1. Choose the issue 2. Choose the cover'));
  await page.locator('#brief').fill('A private review app for art & design.');
  await submit('custom');
  await page.locator('#files').setInputFiles([item,{...item,buffer:Buffer.from('bad file')}]);
  await page.getByText('Could not open',{exact:false}).waitFor();
  assert.equal(await page.locator('#steps button').count(),2);
  await button('Restore example').click();
  await button('Undo last action').click();
  assert.equal(await page.locator('#name').inputValue(),label);
  assert.equal(await page.locator('#brief').inputValue(),'A private review app for art & design.');
  for(const kind of ['paste','drop']) {
    await page.evaluate(({kind,encoded})=>{
      const transfer = new DataTransfer();
      transfer.items.add(new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],'local.png',{type:'image/png'}));
      document.dispatchEvent(kind === 'paste' ? new ClipboardEvent(kind,{clipboardData:transfer}) : new DragEvent(kind,{dataTransfer:transfer}));
    }, {kind,encoded:buffer.toString('base64')});
    await button('Edit screen 3').waitFor();
    await button('Remove').click();
    assert.equal(await page.locator('#steps button').count(),2);
  }
  await button('Preview from start').click();
  await visible();
  const pending = page.waitForEvent('download');
  await button('Download HTML').click();
  const download = await pending;
  const output = join(dir,download.suggestedFilename());
  await download.saveAs(output);
  const raw = await fs.readFile(output,'utf8');
  assert(!raw.includes('private-file') && !raw.includes('private review app') && !raw.includes('founden.ai'));
  await page.context().setOffline(true);
  const offline = await page.context().newPage();
  await offline.goto(pathToFileURL(output).href);
  await visible(offline);
  assert.equal(await offline.title(),label);
  assert(!await offline.evaluate(()=>window.injected));
  assert.equal(await offline.locator('.caption').innerText(),'Choose the issue');
  await offline.locator('.target').focus();
  await offline.keyboard.press('Enter');
  assert.equal(await offline.locator('.caption').innerText(),'Choose the cover');
  await offline.keyboard.press('Enter');
  assert.equal(await offline.locator('.caption').innerText(),'Tour complete');
  assert.deepEqual(errors,[]);
  assert.deepEqual(unexpected,[]);
  assert.equal(sent.length,2);
  await page.context().close();
  console.log(`${width}px passed. Two intercepted submissions. Offline playback and file privacy passed.`);
}
(async()=>{
  const dir = await fs.mkdtemp(join(tmpdir(),'tour-tests-'));
  let browser;
  try {
    browser = await chromium.launch({channel:process.env.CHANNEL,headless:true,args:['--mute-audio']});
    for (const width of [320,390,1280]) await check(browser,width,dir);
  } finally {
    await browser?.close();
    await fs.rm(dir,{recursive:true});
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
