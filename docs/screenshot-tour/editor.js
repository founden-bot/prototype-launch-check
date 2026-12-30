'use strict';
const byId = id => document.getElementById(id);
const idea = byId('idea');
const brief = byId('brief');
const notice = byId('notice');
const channel = new URLSearchParams(location.search).get('via');
const channels = new Set(['bluesky','github','stackblitz','codesandbox','smashing','jsfiddle','review','newsletter']);
const source = channels.has(channel) ? channel :
  location.hostname.endsWith('.webcontainer-api.io') || location.hostname.endsWith('.stackblitz.io') ? 'stackblitz' :
  location.hostname.endsWith('.csb.app') ? 'codesandbox' :
  location.hostname === 'founden-bot.github.io' ? 'github-pages' : 'tour-copy';
idea.elements.utm_source.value = source;
const initial = sampleTour();
const exampleIdea = initial.steps.map(s => s.caption).join('\n');
let tour = sampleTour();
let example = true;
let index = 0;
let edit = false;
let undo;
let repaint;
let editedBrief = false;

function suggestion() {
  if (example && tour.title === initial.title && tour.steps.map(s => s.caption).join('\n') === exampleIdea) {
    return 'Build a design approval app for small studios. Let a designer send a private review link with two cover options. The client picks a cover, approves it or asks for changes. Show a receipt and save the selected version, feedback and date for the designer.';
  }
  const lines = tour.steps.map(step => step.caption.trim()).filter(Boolean);
  return [`Build a working app for this task: ${tour.title.trim() || 'my product tour'}.`,
    ...lines.map((text,n) => `${n+1}. ${text}`),
    'Let a customer complete the task and see the saved result.'].join(' ');
}
function syncBrief() {
  idea.elements.utm_content.value = example ? 'example-submit' : 'custom-submit';
  if (!editedBrief) brief.value = example ? suggestion() : '';
}
brief.oninput = () => {
  editedBrief = true;
};
byId('fill').onclick = () => {
  brief.value = suggestion();
  brief.oninput();
  brief.focus();
};
idea.onsubmit = event => {
  brief.value = brief.value.trim().replaceAll(/\r?\n/g, ' ');
  if (!brief.value) {
    event.preventDefault();
    brief.reportValidity();
  }
};

function remember() {
  undo = {tour:{title:tour.title,steps:tour.steps.map(step => ({...step}))},
    index, edit, example, editedBrief, text:brief.value};
  byId('recovery').hidden = false;
}
function draw() {
  const step = tour.steps[index];
  byId('editing').hidden = !edit;
  byId('edit').textContent = edit ? 'Preview from start' : example ? 'Edit example' : 'Edit tour';
  byId('tour-heading').textContent = tour.title.trim() || 'Untitled tour';
  byId('tour-heading').hidden = edit;
  byId('name').value = tour.title;
  byId('caption').value = step.caption;
  byId('label').textContent = `Instruction for screen ${index+1}`;
  byId('steps').replaceChildren(...tour.steps.map((_, n) => {
    const btn = document.createElement('button');
    btn.textContent = n + 1;
    btn.setAttribute('aria-label', `Edit screen ${n+1}`);
    if (n === index) btn.setAttribute('aria-current','step');
    btn.onclick = () => {
      index = n;
      draw();
      byId('caption').focus({preventScroll:true});
    };
    return btn;
  }));
  byId('left').disabled = index === 0;
  byId('right').disabled = index === tour.steps.length-1;
  byId('remove').disabled = tour.steps.length === 1;
  byId('restore').hidden = example && !undo && !edit;
  syncBrief();
  repaint = play(byId('deck'),tour,{index:edit ? index : 0, edit, moved:remember, done() {
    byId('handoff').open = true;
  }});
}
byId('edit').onclick = () => {
  edit = !edit;
  draw();
};
byId('name').oninput = event => {
  tour.title = event.target.value;
  syncBrief();
  repaint();
};
byId('caption').oninput = event => {
  tour.steps[index].caption = event.target.value;
  syncBrief();
  repaint();
};
function reorder(by) {
  remember();
  const [step] = tour.steps.splice(index,1);
  index += by;
  tour.steps.splice(index,0,step);
  draw();
}
byId('left').onclick = () => reorder(-1);
byId('right').onclick = () => reorder(1);
byId('remove').onclick = () => {
  remember();
  tour.steps.splice(index,1);
  index = Math.min(index,tour.steps.length-1);
  draw();
};
byId('restore').onclick = () => {
  remember();
  tour = sampleTour();
  example = true;
  edit = editedBrief = false;
  index = 0;
  notice.textContent = 'Example restored. Undo brings back your previous tour.';
  draw();
};
byId('undo').onclick = () => {
  if (!undo) return;
  ({tour,index,edit,example,editedBrief} = undo);
  brief.value = undo.text;
  undo = undefined;
  byId('recovery').hidden = true;
  notice.textContent = 'Restored your previous tour.';
  draw();
};

async function readScreen(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error();
  const img = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const context = canvas.getContext('2d');
    context.drawImage(img, 0, 0);
    const src = canvas.toDataURL(file.type,0.95);
    canvas.width = canvas.height = 0;
    if (!src.startsWith('data:image/')) throw new Error();
    return {src, caption:'', x:50, y:50};
  } finally {
    img.close();
  }
}
let loading = false;
async function add(files) {
  if (!files.length) return;
  if (loading) {
    notice.textContent = 'Still reading your previous selection. Add more when it finishes.';
    return;
  }
  loading = true;
  byId('files').disabled = true;
  byId('editing').inert = byId('deck').inert = idea.inert = true;
  for (const id of ['edit','restore','undo','save']) byId(id).disabled = true;
  notice.textContent = 'Reading your screens in this tab…';
  try {
    const steps = [];
    for (const file of files) steps.push(await readScreen(file));
    remember();
    if (example) {
      tour = {title:'My product tour',steps:[]};
      example = editedBrief = false;
    }
    index = tour.steps.length;
    tour.steps.push(...steps);
    edit = true;
    draw();
    notice.textContent = `Added ${steps.length} ${steps.length === 1 ? 'screen' : 'screens'}. Give each one an instruction.`;
  } catch {
    notice.textContent = 'Could not open the selection. Try smaller PNG, JPG or WebP images. Your tour is unchanged.';
  } finally {
    loading = false;
    byId('files').disabled = false;
    byId('editing').inert = byId('deck').inert = idea.inert = false;
    for (const id of ['edit','restore','undo','save']) byId(id).disabled = false;
  }
}
byId('files').onchange = e => {
  const files = Array.from(e.target.files);
  e.target.value = '';
  add(files);
};
document.addEventListener('dragover', e => {
  if (e.dataTransfer.types.includes('Files')) {
    e.preventDefault();
    byId('pick').classList.add('drop');
  }
});
document.addEventListener('dragleave', () => byId('pick').classList.remove('drop'));
document.addEventListener('drop', e => {
  e.preventDefault();
  byId('pick').classList.remove('drop');
  add(Array.from(e.dataTransfer.files));
});
document.addEventListener('paste', e => {
  if (!e.clipboardData.files.length) return;
  e.preventDefault();
  add(Array.from(e.clipboardData.files));
});

function standalone() {
  // Keep the entire data payload in a non-executable JSON element. No imported HTML.
  const data = JSON.stringify(tour).replaceAll('<','\\u003c');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>Product tour</title><link rel="icon" href="data:,">
<style>${byId('player-style').textContent}</style></head>
<body><main><h1></h1><div id="tour"></div><noscript>Enable JavaScript to play this tour.</noscript></main>
<script type="application/json" id="data">${data}</script>
<script>
const data = JSON.parse(document.getElementById('data').textContent);
document.title = document.querySelector('h1').textContent = data.title || 'Product tour';
(${play.toString()})(document.getElementById('tour'),data);
</script></body></html>`;
}
byId('save').onclick = () => {
  const file = new Blob([standalone()], {type:'text/html;charset=utf-8'});
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.download = 'product-tour.html';
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  notice.textContent = 'Open product-tour.html in a browser to play it offline. It includes every screen and instruction.';
};
draw();
