// Rename these options to try a different pair of designs.
const options = ['Dunes','Coast'];
const review = document.querySelector('#review');
const notes = review.querySelector('#notes');
const receipt = document.querySelector('#receipt');

// These two original illustrations come from the Screenshot Tour example.
const art = typeof coverArt === 'function' ? coverArt() : [];
options.forEach((name,i) => {
  const card = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'version';
  radio.value = name;
  radio.required = true;
  const title = document.createElement('span');
  title.append(radio,' ',name);
  if (art[i]) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 258 304');
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML = art[i];
    card.append(svg);
  }
  card.append(title);
  review.querySelector('#options').append(card);
});
notes.oninput = () => notes.setCustomValidity('');
review.querySelectorAll('button').forEach(button => {
  button.onclick = () => notes.setCustomValidity('');
});
review.onsubmit = event => {
  event.preventDefault();
  const version = new FormData(review).get('version');
  const changes = event.submitter?.value === 'Revise';
  if (changes && !notes.value.trim()) {
    notes.setCustomValidity('Describe one change to request.');
    notes.reportValidity();
    return;
  }
  receipt.querySelector('h2').textContent = version + (changes ? ' · Revision requested' : ' · Approved');
  receipt.querySelector('#feedback').textContent = notes.value.trim();
  review.hidden = true;
  receipt.hidden = false;
  receipt.focus();
};
document.querySelector('#restart').onclick = () => {
  receipt.hidden = true;
  review.hidden = false;
  review.reset();
  review.querySelector('input').focus();
};
