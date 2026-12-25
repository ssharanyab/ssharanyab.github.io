const avatar = document.getElementById('avatar');
const bubble = document.getElementById('bubble');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (selector) => [...avatar.querySelectorAll(selector)];
const layers = all('.layer');
const irises = all('.iris');
const botEyes = avatar.querySelector('.botEyes');

// x and y run from -1 to 1, pointing from the face towards the cursor.
// Deeper layers shift further, which gives the flat drawing its 2.5D turn.
let lastMove = 0;
function look(x, y) {
  for (const layer of layers) {
    const depth = Number(layer.dataset.depth) * (calm ? 0 : 0.7);
    const tilt = layer.classList.contains('head') && !calm ? ` rotate(${x * 3}deg)` : '';
    layer.style.transformOrigin = '265px 220px';
    layer.style.transform = `translate(${x * depth}px, ${y * depth * 0.6}px)${tilt}`;
  }
  for (const iris of irises) iris.setAttribute('transform', `translate(${x * 4.5} ${y * 2.5})`);
  botEyes.setAttribute('transform', `translate(${x * 9} ${y * 6})`);
}

function aim(event) {
  const box = avatar.getBoundingClientRect();
  const face = avatar.querySelector('.smile').getBoundingClientRect();
  const reach = Math.max(240, box.height * 0.5);
  let x = (event.clientX - (face.left + face.width / 2)) / reach;
  let y = (event.clientY - (face.top - face.height * 2)) / reach;
  const length = Math.max(1, Math.hypot(x, y));
  lastMove = Date.now();
  look(x / length, y / length);
}
addEventListener('pointermove', aim);
addEventListener('pointerdown', aim);

// Glance around out of curiosity when the cursor rests.
setInterval(() => {
  if (!calm && Date.now() - lastMove > 3500) look(Math.random() * 1.4 - 0.7, Math.random() * 0.6 - 0.3);
}, 1800);

function flash(name, ms) {
  avatar.classList.add(name);
  setTimeout(() => avatar.classList.remove(name), ms);
}
(function blink() {
  setTimeout(() => { flash('blink', 130); blink(); }, 2000 + Math.random() * 3000);
})();

avatar.addEventListener('pointerenter', () => avatar.classList.add('curious'));
avatar.addEventListener('pointerleave', () => avatar.classList.remove('curious'));

const quips = [
  'Yay, a visitor! What shall we build?!',
  'I teach machines to see. They still miss my coffee mug.',
  'My robot friend says hi. Beep.',
  'Hover a project and watch my robot arm.',
  'Okay, that tickles.',
];
let clicks = 0, calmDown;
function poke() {
  bubble.textContent = quips[clicks++ % quips.length];
  bubble.classList.add('show');
  avatar.classList.add('happy');
  flash('wink', 450);
  clearTimeout(calmDown);
  calmDown = setTimeout(() => avatar.classList.remove('happy'), 2300);
}
avatar.addEventListener('click', poke);
document.getElementById('hello').addEventListener('click', poke);
