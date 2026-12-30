// Job Market search: suggests subjects and courses while the visitor types.
const words = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// Every typed word must be the start of a word in the name.
// Names that begin with the typed text come first.
export function suggest(items, typed, limit) {
  const wanted = words(typed);
  if (!wanted.length) return [];
  const start = wanted.join(' ');
  const first = (item) => (words(item.name).join(' ').startsWith(start) ? 0 : 1);
  return items
    .filter(({ name }) => wanted.every((w) => words(name).some((n) => n.startsWith(w))))
    .sort((a, b) => first(a) - first(b))
    .slice(0, limit);
}

function start() {
  const { subjects, courses } = JSON.parse(document.querySelector('#suggest-data').textContent);
  const input = document.querySelector('.market-search input');
  const box = document.querySelector('#suggestions');
  let active = -1;
  const options = () => [...box.querySelectorAll('[role=option]')];

  function select(index) {
    active = index;
    options().forEach((option, i) => option.setAttribute('aria-selected', i === index));
    if (index < 0) return input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-activedescendant', options()[index].id);
    options()[index].scrollIntoView({ block: 'nearest' });
  }
  function close() {
    box.hidden = true;
    input.setAttribute('aria-expanded', false);
    select(-1);
  }
  function group(title, items) {
    if (!items.length) return [];
    const element = document.createElement('div');
    element.setAttribute('role', 'group');
    element.setAttribute('aria-label', title);
    const heading = Object.assign(document.createElement('p'), { textContent: title });
    heading.setAttribute('aria-hidden', true);
    element.append(heading, ...items.map(({ name, detail, url }) => {
      const link = Object.assign(document.createElement('a'), { href: url, tabIndex: -1 });
      link.setAttribute('role', 'option');
      link.append(Object.assign(document.createElement('span'), { textContent: name }), ' ',
        Object.assign(document.createElement('small'), { textContent: detail }));
      return link;
    }));
    return [element];
  }
  function open() {
    box.replaceChildren(...group('Subjects', suggest(subjects, input.value, 3)), ...group('Courses', suggest(courses, input.value, 6)));
    options().forEach((option, i) => { option.id = `suggestion-${i}`; });
    if (!options().length) return close();
    box.hidden = false;
    input.setAttribute('aria-expanded', true);
    select(-1);
  }

  input.addEventListener('input', open);
  input.addEventListener('blur', close);
  box.addEventListener('mousedown', (e) => e.preventDefault()); // keep the focus in the search bar
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (box.hidden) open();
      const total = options().length;
      if (total) select(e.key === 'ArrowDown' ? (active + 1) % total : (active <= 0 ? total : active) - 1);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      options()[active].click();
    } else if (e.key === 'Escape' && !box.hidden) {
      e.preventDefault(); // close the list but keep the typed text
      close();
    }
  });
}
if (globalThis.document) start();
