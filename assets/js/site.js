// Paste your Web3Forms access key here (free at https://web3forms.com).
// The key is meant to be public. If it is emptied, the form opens the visitor's email app instead.
const FORM_KEY = 'e78b2e5b-8954-4eb4-bd46-f4bdb38b086a';
const EMAIL = 'ssharanyab@gmail.com';

const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};

function link(url, className) {
  const node = el('a', '', className);
  if (url.startsWith('https://')) node.href = url;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  return node;
}
const month = (date) => new Date(date).toLocaleDateString('en', { month: 'short', year: 'numeric' });

// Both files are refreshed by .github/workflows/feeds.yml
async function fill(id, file, render, fallback, empty) {
  const box = document.getElementById(id);
  try {
    const items = await (await fetch(file, { cache: 'no-cache' })).json();
    if (!items.length) throw new Error('empty');
    box.replaceChildren(...items.map(render));
  } catch {
    box.replaceChildren(el(empty, fallback));
  }
}

const repo = (r) => {
  const node = link(r.url, 'entry');
  node.append(el('h3', r.name), el('p', r.description), el('small', `${r.language} →`));
  return node;
};
const post = (p) => {
  const row = el('li');
  const node = link(p.url);
  node.append(el('span', p.title), el('time', month(p.date)));
  row.append(node);
  return row;
};

// ---------- contact ----------
const form = document.getElementById('form');
const status = document.getElementById('status');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (data.botcheck) return;
  if (!FORM_KEY) {
    const body = `${data.message}\n\n${data.name} (${data.email})`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${encodeURIComponent(body)}`;
    status.textContent = `Opening your email app. If nothing happens, write to ${EMAIL}.`;
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: FORM_KEY, subject: 'Portfolio message', ...data }),
    });
    if (!(await response.json()).success) throw new Error('rejected');
    form.reset();
    status.textContent = 'Sent. Thank you, I will reply soon!';
  } catch {
    status.textContent = `That did not send. Please email ${EMAIL}.`;
  } finally {
    button.disabled = false;
  }
});

fill('repos', 'data/github.json', repo, 'See GitHub below.', 'p');
fill('posts', 'data/medium.json', post, 'See Medium below.', 'li');

// ---------- footer email: copy the address ----------
const emailLink = document.getElementById('email');
emailLink.addEventListener('click', async (event) => {
  event.preventDefault();
  try {
    await navigator.clipboard.writeText(EMAIL);
    emailLink.textContent = 'Email copied ✓';
    setTimeout(() => { emailLink.textContent = 'Email'; }, 2500);
  } catch {
    emailLink.textContent = EMAIL; // copying blocked: show it so it can be selected
  }
});
