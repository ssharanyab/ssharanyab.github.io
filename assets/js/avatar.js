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
    const tilt = layer.classList.contains('head') && !calm ? ` rotate(${x * 2}deg)` : '';
    layer.style.transformOrigin = '512px 900px';
    layer.style.transform = `translate(${x * depth}px, ${y * depth * 0.6}px)${tilt}`;
  }
  for (const iris of irises) iris.setAttribute('transform', `translate(${x * 9} ${y * 5})`);
  botEyes.setAttribute('transform', `translate(${x * 9} ${y * 6})`);
}

function aim(event) {
  const box = avatar.getBoundingClientRect();
  const face = avatar.querySelector('.iris').getBoundingClientRect();
  const reach = Math.max(240, box.height * 0.5);
  let x = (event.clientX - (face.left + face.width / 2)) / reach;
  let y = (event.clientY - (face.top + face.height / 2)) / reach;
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

// a click on the portrait swaps between the cartoon and the real photo
let flipping = false;
let hideBubble;
function swap() {
  if (flipping) return;
  flipping = true;
  avatar.classList.add('turn'); // edge-on: change sides while nothing shows
  setTimeout(() => {
    const real = avatar.classList.toggle('real');
    avatar.classList.remove('turn');
    bubble.textContent = real ? 'Ta-da! Human, no filters.' : 'Phew. Back to being drawn.';
    document.getElementById('hello').textContent = real ? 'too real! bring back cartoon me 🎨' : 'press to meet the human 👀';
    bubble.classList.add('show');
    clearTimeout(hideBubble);
    hideBubble = setTimeout(() => bubble.classList.remove('show'), 1000);
    flipping = false;
  }, calm ? 0 : 250);
}
avatar.addEventListener('click', swap);
avatar.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    swap();
  }
});
document.getElementById('hello').addEventListener('click', swap);

// Make the white around the illustration transparent, so it sits on the blueprint.
function cutOut(id, file) {
  const source = new Image();
  source.onload = () => {
  const canvas = document.createElement('canvas');
  const w = (canvas.width = source.width);
  const h = (canvas.height = source.height);
  const context = canvas.getContext('2d');
  context.drawImage(source, 0, 0);
  const image = context.getImageData(0, 0, w, h);
  const data = image.data;
  const seen = new Uint8Array(w * h);
  const queue = [];
  for (let x = 0; x < w; x++) queue.push(x);
  for (let y = 0; y < h; y++) queue.push(y * w, y * w + w - 1);
  while (queue.length) {
    const i = queue.pop();
    if (seen[i] || Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 232) continue;
    seen[i] = 1;
    data[i * 4 + 3] = 0;
    if (i % w) queue.push(i - 1);
    if (i % w < w - 1) queue.push(i + 1);
    if (i >= w) queue.push(i - w);
    if (i < w * (h - 1)) queue.push(i + w);
  }
  // white trapped between strands of hair never touches the border, so clear it by position
  if (id === 'real') {
    for (let i = 0; i < w * Math.round(h * 0.55); i++) {
      const x = i % w;
      if (x > w * 0.32 && x < w * 0.68 && i > w * w * 0.18) continue; // face and specs: keep the glare
      if (Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) > 215) data[i * 4 + 3] = 0;
    }
  }
  for (let pass = 0; pass < 3; pass++) {
    const fringe = [];
    for (let i = w; i < w * (h - 1); i++) {
      if (!data[i * 4 + 3] || (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 < 140) continue;
      if (!data[(i - 1) * 4 + 3] || !data[(i + 1) * 4 + 3] || !data[(i - w) * 4 + 3] || !data[(i + w) * 4 + 3]) fringe.push(i);
    }
    for (const i of fringe) data[i * 4 + 3] = 0;
  }
  context.putImageData(image, 0, 0);
  document.getElementById(id).setAttribute('href', canvas.toDataURL());
};
  source.src = file;
}
cutOut('portrait', 'assets/images/avatar.webp');
cutOut('real', 'assets/images/me.png');
