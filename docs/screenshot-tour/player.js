// The file download uses this same player with just the tour data.
function play(root, tour, options = {}) {
  const {steps} = tour;
  const {edit, moved, done} = options;
  let index = options.index || 0;
  let finished = false;
  function element(tag, style, text) {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (text) node.textContent = text;
    return node;
  }
  function button(text, style, action) {
    const node = element('button', style, text);
    node.type = 'button';
    node.onclick = action;
    return node;
  }
  const box = element('section', 'player' + (edit ? ' edit' : ''));
  const progress = element('div','progress');
  const frame = element('div','frame');
  const screen = element('div','screen');
  const img = element('img');
  const target = edit ? element('span','target') : button('', 'target', advance);
  const position = element('small');
  const caption = element('p','caption');
  const meta = element('div','meta');
  meta.setAttribute('aria-live', 'polite');
  meta.setAttribute('aria-atomic', 'true');
  meta.append(position, caption);
  const back = button('Back', '', () => {
    if (!finished) index--;
    finished = false;
    paint();
    if (back.disabled) next.focus({preventScroll:true});
  });
  const next = button('', 'primary', advance);
  const controls = element('div','controls');
  controls.append(back, next);
  const bar = element('div','row between');
  bar.append(meta);
  if (!edit) bar.append(controls);
  screen.append(img, target);
  frame.append(screen);
  box.append(progress, frame, bar);
  root.replaceChildren(box);

  function advance() {
    if (finished) {
      index = 0;
      finished = false;
    } else if (index < steps.length - 1) {
      index++;
    } else {
      finished = true;
    }
    const focusTarget = document.activeElement === target;
    paint();
    if (finished) {
      if (focusTarget) next.focus({preventScroll:true});
      done?.();
    }
  }
  function plot(step) {
    target.style.left = step.x + '%';
    target.style.top = step.y + '%';
    if (edit) position.textContent = `Screen ${index+1} of ${steps.length} · Target at ${Math.round(step.x)}% across, ${Math.round(step.y)}% down`;
  }
  function paint() {
    const step = steps[index];
    box.setAttribute('aria-label',tour.title || 'Product tour');
    const instruction = step.caption.trim() || `Screen ${index+1}`;
    progress.style.setProperty('--gap', (50 / steps.length) + '%');
    progress.replaceChildren(...steps.map((_, n) => element('span', n <= index ? 'passed' : '')));
    if (img.getAttribute('src') !== step.src) img.src = step.src;
    img.className = step.sample ? 'sample' : '';
    img.alt = step.alt || `Screenshot ${index+1}`;
    target.hidden = finished;
    target.setAttribute('aria-label',instruction);
    position.textContent = `Screen ${index+1} of ${steps.length}`;
    plot(step);
    caption.textContent = finished ? 'Tour complete' : instruction;
    back.disabled = !finished && !index;
    next.textContent = finished ? 'Replay' : index < steps.length - 1 ? 'Next' : 'Finish';
  }
  if (edit) {
    const step = steps[index];
    const clamp = n => Math.max(0, Math.min(100,n));
    function move(x, y) {
      moved?.();
      step.x = clamp(x);
      step.y = clamp(y);
      plot(step);
    }
    screen.tabIndex = 0;
    screen.setAttribute('role','group');
    screen.setAttribute('aria-label','Position target with arrow keys. Shift moves five points.');
    screen.onclick = event => {
      const area = screen.getBoundingClientRect();
      if (area.width && area.height) move(100*(event.clientX-area.left)/area.width,100*(event.clientY-area.top)/area.height);
    };
    screen.onkeydown = event => {
      const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[event.key];
      if (!delta) return;
      event.preventDefault();
      const by = event.shiftKey ? 5 : 1;
      move(step.x+delta[0]*by,step.y+delta[1]*by);
    };
  }
  paint();
  return paint;
}
