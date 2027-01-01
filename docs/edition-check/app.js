'use strict';
// Both releases are public samples. The test models a decision a real shop makes
// on its server, using the purchase associated with the signed-in buyer.
const el = id => document.getElementById(id);
const samples = palettes.map(item => new File([Uint8Array.from(atob(item.zip), c=>c.charCodeAt(0))], item.name, {type:'application/zip'}));
let editions = samples;
let screen = 'listing';
let order = 'new';
let payment = 'none';
let lastDownload = null;
let revision = 0;
const included = () => el('rule').value === 'both';
const eligible = id => id === 'old' ? (included() ? [0,1] : [0]) : payment === 'paid' ? [1] : [];
const product = i => editions === samples ? palettes[i].edition : ['Earlier edition','New edition'][i];
const formatBytes = f => f.size.toLocaleString('en-US') + ' bytes';
const sizeOf = i => editions[i].name + ' · ' + formatBytes(editions[i]);
const heading = () => ({old:'Receipt 101',new:'Receipt 102'}[order]);
const price = i => i ? '$12' : '$6';

function node(tag, text, cls) {
  const part = document.createElement(tag);
  if (text) part.textContent = text;
  if (cls) part.className = cls;
  return part;
}
function action(text, fn, cls) {
  const button = node('button', text, cls);
  button.type = 'button';
  button.onclick = fn;
  return button;
}
function saveFile(file, name) {
  const url = URL.createObjectURL(file);
  const a = node('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

// A 240 x 52 pixel test scene drawn exclusively in colors in the selected file.
// The older palette has fewer steps in the sky and its reflection.
function scene(i) {
  const canvas = el('sky');
  canvas.hidden = editions !== samples;
  if (canvas.hidden) return;
  const ctx = canvas.getContext('2d');
  const colors = palettes[i].colors;
  const box = (x,y,w,h,n) => {
    ctx.fillStyle = '#' + colors[n];
    ctx.fillRect(x,y,w,h);
  };
  const dusk = i ? [0,8,1,9,10,11,12,13,6,5] : [0,1,2,7,6,5];
  for (let y=0;y<35;y++) {
    const rank = y*dusk.length/35;
    for (let x=0;x<240;x++) {
      const k = Math.floor(rank + ((x+y)%2 ? 0.19 : 0));
      box(x,y,1,1,dusk[Math.min(k,dusk.length-1)]);
    }
  }
  for (const [x,y] of [[15,9],[39,6],[66,14],[110,7],[120,11],[150,5],[200,9],[208,15],[225,6]]) {
    box(x,y,1,1,4);
    if (x===39 || x===200) {box(x-1,y,3,1,4);box(x,y-1,1,3,i?15:5)}
  }
  for (let y=-9;y<=9;y++) {
    const r = Math.round(Math.sqrt(84-y*y));
    box(155-r,23+y,r*2+1,1,i?(y<1?15:14):5);
  }
  for (const [x,y,w] of [[0,17,29],[12,16,11],[23,20,23],[119,25,32],[130,24,9],[162,18,23],[174,17,6],[200,22,18]]) box(x,y,w,1,i?13:6);
  for (let x=0;x<240;x++) {
    const peak = Math.round(32-9*Math.pow(Math.sin((x+44)/30),2)-3*Math.sin(x/5)-Math.cos(x/2));
    if (x<121 || x>179) box(x,peak,1,35-peak,i?9:2);
    const hill = Math.round(33-8*Math.pow(Math.cos((x-25)/35),2)-Math.sin(x/4)*1.5);
    if (x<105||x>186) box(x,hill,1,35-hill,1);
  }
  box(0,34,240,18,2);
  for (let y=35;y<52;y++) {
    for(let j=0;j<20;j++) box((j*79+y*37)%240,y,(j*y)%8+1,1,(j+y)%3===0?3:1);
    const shift = (y*3)%11-5;
    const r = 3+(y*7)%12;
    box(155+shift-r,y,r*2,1,y%3===0?6:i?13:5);
    if(y%2===0) box(153+shift,y,6,1,i?15:4);
  }
  for(let x=0;x<105;x++) {
    const cliff = Math.round(30+(x-64)*(x-64)/200 + Math.sin(x/3));
    box(x,cliff,1,Math.max(0,52-cliff),0);
  }
  for(let j=0;j<15;j++) {
    box(66-Math.floor(j/6),16+j,5+2*Math.floor(j/6),1,0);
    box(69,16+j,2+Math.floor(j/6),1,(j===5||j===6)?7:i?14:4);
  }
  box(64,15,9,2,0);box(65,11,7,4,0);box(67,12,4,3,i?15:5);
  box(64,10,9,1,0);box(66,9,5,1,0);box(68,6,1,3,0);
  box(53,26,10,6,0);box(55,24,6,2,0);box(58,27,2,2,5);
  for(const [x,y] of [[91,15],[101,12],[95,19]]) {
    box(x,y,2,1,0);box(x+2,y+1,1,1,0);box(x+3,y,2,1,0);
  }
  for(let j=0;j<7;j++) box(103+j,50+Math.floor(j/2),1,3,0);
}
function show(next, id = order) {
  order = id;
  screen = next;
  render(true);
}
function clearCheck() {
  revision++;
  el('received').value = '';
  el('comparison').hidden = true;
  el('comparison').textContent = '';
}
function resetTest() {
  payment = 'none';
  lastDownload = null;
  clearCheck();
  show('listing','new');
}
function openCheck() {
  el('files').scrollIntoView({block:'start'});
  el('files').querySelector('h2').focus({preventScroll:true});
}
function render(move = false) {
  offer();
  const view = el('view');
  view.replaceChildren();
  const i = order==='old' ? 0 : 1;
  scene(i);
  const label = node('div',null,'details');
  const title = node('h2');
  title.tabIndex = -1;
  label.append(title);
  view.append(label);
  const paragraph = text => view.append(node('p',text));
  const controls = node('div',null,'row');
  const other = node('div',null,'links');
  const old = action('Open earlier receipt #101',()=>show('receipt','old'),'link');
  const latest = action('Open receipt #102',()=>show('receipt','new'),'link');
  const back = action('Back to product',()=>show('listing','new'),'link');
  if (screen==='listing' || screen==='checkout') {
    const sample = editions === samples;
    title.textContent = screen==='listing' ? product(1) : 'Test checkout';
    label.append(node('span',price(1),'price'));
    if (screen==='listing' && sample) {
      paragraph('A pixel art palette with 16 colors. The ZIP includes HEX and GIMP palette files.');
      const strip = node('div',null,'swatch');
      strip.setAttribute('aria-hidden','true');
      for(const hex of palettes[1].colors) {
        const swatch = node('span');
        swatch.style.backgroundColor = '#' + hex;
        strip.append(swatch);
      }
      view.append(strip);
    } else {
      paragraph(product(1) + ' · ' + sizeOf(1));
    }
    if (screen==='listing') {
      if (payment==='paid' || payment==='refunded') {
        controls.append(latest);
        if(payment==='refunded') controls.append(action('Start a new test',resetTest,'weak'));
      } else {
        controls.append(action('Try checkout',()=>show('checkout')));
      }
      controls.append(old);
    } else {
      paragraph('One copy for player@example.com. A pending payment has no download.');
      controls.append(action('Simulate payment',()=>{payment='paid';show('email')}), action('Try a decline',()=>{payment='declined';show('decline')},'weak'));
      other.append(back, old);
    }
  } else if (screen==='decline') {
    title.textContent = 'Payment declined';
    paragraph('No order confirmation or download was issued. Your earlier purchase is still available.');
    controls.append(action('Retry checkout',()=>show('checkout')),old);
  } else if (screen==='email') {
    title.textContent = 'Test payment confirmed';
    const mail = node('div',null,'stack mail');
    mail.append(node('span','Sample email to player@example.com','note'),node('h3',heading()+' · '+price(1)),
      node('p','Thanks for buying '+product(1)+'. Keep this receipt to download your edition again.'),
      action('View my download',()=>show('receipt'),'link'));
    view.append(mail);
    other.append(old,back);
  } else {
    title.textContent = heading() + ' · ' + product(i);
    const available = eligible(order);
    if (!available.length) {
      paragraph('Refunded. This receipt no longer gives access to a download. Previously saved files stay on the buyer’s device.');
      controls.append(old,action('Start a new test',resetTest,'weak'));
    } else {
      label.append(node('span',price(i),'price'));
      paragraph(i ? 'Paid in the test checkout. This receipt opens the new edition.' :
        included() ? 'Earlier purchase. This update is included, so the buyer can download either edition.' :
        'Earlier purchase. The new edition is sold separately. This receipt still opens the original.');
      for (const index of available) {
        const file = editions[index];
        const row = node('div',null,'stack');
        row.append(node('strong',sizeOf(index)), action('Download '+product(index),()=>{
          if (!eligible(order).includes(index) || editions[index]!==file) return;
          saveFile(file,file.name);
          lastDownload = index;
          clearCheck();
          el('compareNow').hidden = false;
          el('compareNow').focus({preventScroll:true});
        },available.length>1 && index===1?'weak':''));
        view.append(row);
      }
      const compare = action('Check the saved file',openCheck,'link');
      compare.id='compareNow';
      compare.hidden = !available.includes(lastDownload);
      controls.append(compare);
      if (i) {
        controls.append(old);
        other.append(action('Reopen sample email',()=>show('email'),'link'),action('Simulate refund',()=>{payment='refunded';show('receipt')},'link'));
      } else if (payment==='paid'||payment==='refunded') {
        controls.append(latest);
      } else {
        controls.append(action('Try the new checkout',()=>show('checkout','new'),'link'));
      }
    }
    other.append(back);
  }
  if(controls.childElementCount) view.append(controls);
  if(other.childElementCount) view.append(other);
  el('sources').textContent = 'Earlier file: '+sizeOf(0)+'. New file: '+sizeOf(1)+'.';
  if(move) {
    title.focus({preventScroll:true});
    const area = el('stage').getBoundingClientRect();
    if (area.top<0 || area.bottom>document.documentElement.clientHeight) el('stage').scrollIntoView({block:'start'});
  }
}

// Compare bytes in bounded slices so large packs need no second full copy in memory.
// A subsequent choice supersedes any partially read file.
async function sameFile(a,b,stamp) {
  if(a.size!==b.size) return false;
  const block = 1024*1024;
  for(let n=0;n<a.size;n+=block) {
    if(stamp!==revision) return null;
    const [left,right] = await Promise.all([a,b].map(file=>file.slice(n,n+block).arrayBuffer()));
    const av = new Uint8Array(left), bv = new Uint8Array(right);
    if(av.length!==bv.length) return false;
    for(let k=0;k<av.length;k++) if(av[k]!==bv[k]) return false;
  }
  return true;
}
async function checkFile() {
  const file = el('received').files[0];
  const stamp = ++revision;
  const result = el('comparison');
  result.hidden = !file;
  if (!file) return;
  result.textContent = 'Comparing files on this device…';
  if(!file.size) {result.textContent='The download is empty. Choose another file.';return}
  try {
    const matches = [];
    for (const [i,source] of editions.entries()) {
      if(await sameFile(source,file,stamp)) matches.push(i);
      if(stamp!==revision) return;
    }
    const match = matches[0];
    const verdict = !matches.length ? 'Neither edition matches.' : matches.length===2 ?
      'Both editions match. The originals are identical.' : (match===0?'Earlier edition':'New edition')+' matches byte for byte.';
    let hint = '';
    if (lastDownload!==null && matches.length<2) {
      hint = matches.includes(lastDownload) ? ' This matches the last download you requested.' : ' This differs from the last download you requested ('+product(lastDownload)+').';
    }
    result.replaceChildren(node('strong',verdict), node('div',file.name+' · '+formatBytes(file)+'.'+hint));
  } catch {
    if(stamp===revision) result.textContent='A file could not be read. Choose the files again and retry.';
  }
}
function useEditions(files) {
  editions = files;
  el('fileStatus').textContent = files===samples ? 'Sample palettes restored.' : 'Your two files are now in the buyer preview. The test orders have been reset.';
  resetTest();
}
el('apply').onclick = () => {
  const files = ['one','two'].map(key=>el(key).files[0]);
  if(files.some(file=>!file || !file.size)) {
    el('fileStatus').textContent = 'Choose a nonempty file for each edition.';
    return;
  }
  useEditions(files);
};
el('examples').onclick = () => {
  el('one').value = el('two').value = '';
  useEditions(samples);
};
for(const id of ['one','two']) el(id).onchange = ()=>{
  el('fileStatus').textContent = 'Press “Use these files” to replace the current pair.';
};
el('received').onchange = checkFile;
el('reset').onclick = resetTest;

const sources = new Map([
  ['itch',['itchio','tool']],['itch-file',['itchio','download']],
  ['github',['github','readme']],['bluesky',['bluesky','social']],
  ['commune',['commune','community']],['payhip',['payhip','download']],
  ['founden',['founden','example']],['qa',['qa','test']]
]);
const channel = document.body.dataset.via || new URLSearchParams(location.search).get('via');
const [source, medium] = sources.get(channel) || (location.protocol==='file:' ?
  ['edition_check','offline'] : ['github_pages','tool']);
const draft = el('idea');
let edited = false;
function ideaText() {
  const name = el('name').value.trim() || 'my digital download';
  const amount = el('price').value.trim();
  return 'I already sell '+name+'. Build a storefront on my own site for the next edition'+(amount?' at '+amount:'')+'. Show what changed and let a buyer check out before signing in. Release the private file only after verified payment. Email a receipt that lets the buyer return for the right edition. '+
    (included() ? 'Give verified earlier buyers the original and the new edition at no extra charge.' : 'Keep earlier buyers on their original edition. Sell the new one separately.')+
    ' Ask how to verify previous orders. Block new downloads after a refund. Test both receipts and a failed payment before going live.';
}
function offer() {
  const idea = draft.value.trim();
  const url = new URL('https://founden.ai/founden/start');
  url.search = new URLSearchParams({vibe:idea,utm_source:source,utm_medium:medium,
    utm_campaign:source==='qa'?'edition_check_qa':'edition_check_27',
    utm_content: editions!==samples ? 'local_pair' : (payment==='paid'||payment==='refunded') ? 'sample_order' : 'sample'});
  el('start').hidden = !idea;
  el('save').disabled = !idea;
  if(idea) el('start').href=url.href;
  else el('start').removeAttribute('href');
}
function updateIdea() {
  if(!edited) draft.value = ideaText();
  el('refresh').hidden = !edited || draft.value===ideaText();
  offer();
}
el('save').onclick = ()=>saveFile(new Blob([draft.value.trim()+'\n'],{type:'text/plain'}),'My-edition-plan.txt');
el('refresh').onclick = ()=>{edited=false;updateIdea();draft.focus()};
draft.oninput = ()=>{edited=draft.value!==ideaText();updateIdea()};
for(const id of ['name','price']) el(id).oninput = updateIdea;
el('rule').onchange = ()=>{updateIdea();render()};
el('review').onclick = ()=>show('receipt','old');
el('start').addEventListener('click',offer);
el('start').addEventListener('focus',offer);
window.addEventListener('pageshow',()=>{
  if (draft.value.trim()) edited = draft.value!==ideaText();
  if (!el('received').files.length) clearCheck();
  updateIdea();
});
render();
updateIdea();
