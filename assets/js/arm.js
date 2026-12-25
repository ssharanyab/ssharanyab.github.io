// The arm reaches for whichever project you are looking at.
(() => {
  const svg = document.getElementById('arm');
  const list = document.getElementById('repos');
  const part = (id) => svg.querySelector(`#${id}`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let card = null, tip = null, running = false;

  const place = (id, p) => {
    part(id).setAttribute('cx', p.x);
    part(id).setAttribute('cy', p.y);
  };

  function frame() {
    running = false;
    const box = svg.getBoundingClientRect();
    if (!card || !box.width) return; // nothing to reach for, or hidden on phones
    const target = card.getBoundingClientRect();
    const base = { x: box.width - 60, y: box.height - 16 };
    const goal = { x: target.right - box.left + 4, y: target.top - box.top + target.height / 2 };
    tip ??= { x: base.x - 40, y: base.y - 120 };
    const ease = calm ? 1 : 0.12;
    tip.x += (goal.x - tip.x) * ease;
    tip.y += (goal.y - tip.y) * ease;

    // two equal links, long enough for the farthest card
    const farthest = Math.max(...[...list.querySelectorAll('.entry')].map((entry) => {
      const r = entry.getBoundingClientRect();
      return Math.hypot(r.right - box.left + 4 - base.x, r.top - box.top + r.height / 2 - base.y);
    }));
    const length = farthest * 0.53;
    const dx = tip.x - base.x, dy = base.y - tip.y;
    const d = Math.min(2 * length - 0.5, Math.max(1, Math.hypot(dx, dy)));
    const half = Math.acos(d / (2 * length));
    const heading = Math.atan2(dy, dx);
    // the elbow bends out to the right, away from the cards
    const elbow = { x: base.x + length * Math.cos(heading - half), y: base.y - length * Math.sin(heading - half) };

    part('rail').setAttribute('d', `M${base.x - 34} ${box.height}h68M${base.x - 18} ${box.height}v-16h36v16`);
    part('limbs').setAttribute('d', `M${base.x} ${base.y}L${elbow.x} ${elbow.y}L${tip.x} ${tip.y}`);
    place('shoulder', base);
    place('joint', elbow);
    place('hand', tip);
    part('claw').setAttribute('d', `M${tip.x - 8} ${tip.y - 16}H${tip.x + 2}V${tip.y + 16}H${tip.x - 8}`);
    part('scan').setAttribute('x', box.width);
    part('scan').setAttribute('y', 12);
    part('scan').textContent = `inspecting: ${card.querySelector('h3').textContent}`;

    if (Math.hypot(goal.x - tip.x, goal.y - tip.y) > 0.5) wake();
  }
  function wake() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  function inspect(next) {
    card?.classList.remove('held');
    card = next;
    card.classList.add('held');
    wake();
  }
  for (const type of ['pointerover', 'focusin']) {
    list.addEventListener(type, (event) => {
      const next = event.target.closest('.entry');
      if (next && next !== card) inspect(next);
    });
  }
  // start on the first project once the list has loaded
  new MutationObserver(() => {
    const first = list.querySelector('.entry');
    if (first) inspect(first);
  }).observe(list, { childList: true });
  new ResizeObserver(wake).observe(svg.parentElement);
})();
