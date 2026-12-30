// ---------- "+ More" menu ----------
const more = document.querySelector('#more');
const menu = document.querySelector('#menu');
function toggleMenu(open) {
  menu.hidden = !open;
  more.setAttribute('aria-expanded', open);
  more.textContent = open ? '– Close' : '+ More';
}
more.addEventListener('click', () => toggleMenu(menu.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggleMenu(false); more.focus(); } });

// ---------- Home carousel ----------
const slides = document.querySelector('[data-slides]');
document.querySelectorAll('[data-move]').forEach((button) => button.addEventListener('click', () => {
  const total = slides.children.length;
  const current = Math.round(slides.scrollLeft / slides.clientWidth);
  slides.scrollTo({ left: ((current + Number(button.dataset.move) + total) % total) * slides.clientWidth });
}));

// ---------- My Prospectus: saved in this browser only ----------
let saved = [];
try {
  const stored = JSON.parse(localStorage.getItem('prospectus'));
  if (Array.isArray(stored)) saved = stored.filter((c) => typeof c?.title === 'string' && /^\/courses\//.test(c.url));
} catch { /* storage unavailable: start empty */ }
const isSaved = (url) => saved.some((c) => c.url === url);
function toggle(url, title) {
  saved = isSaved(url) ? saved.filter((c) => c.url !== url) : [...saved, { url, title }];
  try { localStorage.setItem('prospectus', JSON.stringify(saved)); } catch { /* not kept after this page */ }
  refresh();
}
function refresh() {
  document.querySelector('[data-count]').textContent = saved.length;
  document.querySelectorAll('[data-save]').forEach((b) => {
    b.textContent = isSaved(b.dataset.save) ? '✓ Saved (remove)' : 'Add to my prospectus';
  });
  const list = document.querySelector('[data-prospectus]');
  if (!list) return;
  document.querySelector('[data-empty]').hidden = saved.length > 0;
  list.replaceChildren(...saved.map(({ url, title }) => {
    const item = document.createElement('li');
    const link = Object.assign(document.createElement('a'), { href: url, textContent: title });
    const remove = Object.assign(document.createElement('button'), { className: 'save', textContent: 'Remove' });
    remove.addEventListener('click', () => toggle(url, title));
    item.append(link, remove);
    return item;
  }));
}
document.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.save, b.dataset.title)));
refresh();
