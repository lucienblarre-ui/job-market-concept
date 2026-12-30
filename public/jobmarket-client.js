// ---------- Vacancies chart ----------
const box = document.querySelector('[data-chart]');
const all = JSON.parse(box.dataset.chart); // [["2026 OCT", 38], ...]
const plot = document.querySelector('[data-plot]');
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attributes, text) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, v);
  if (text != null) node.textContent = text;
  return node;
};
const label = (m) => `${m[5]}${m.slice(6).toLowerCase()} ${m.slice(0, 4)}`; // "2026 OCT" -> "Oct 2026"
let range = 12;

function draw() {
  const data = all.slice(-(range + 1));
  const width = plot.clientWidth;
  const height = 320;
  const left = 38; const right = 14; const top = 14; const bottom = 32;
  const highest = Math.max(...all.map((d) => d[1])); // all 5 years, so 1Y, 3Y and 5Y share the same scale
  const step = [1, 2, 5, 10, 20, 50, 100].find((s) => highest / s <= 5) ?? 100;
  const max = Math.ceil(highest / step) * step;
  const x = (i) => left + (i / (data.length - 1)) * (width - left - right);
  const y = (v) => top + (1 - v / max) * (height - top - bottom); // the axis starts at zero
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d[1])}`).join('');

  const change = data.at(-1)[1] - data[0][1];
  const percent = ((change / data[0][1]) * 100).toFixed(1);
  const delta = document.querySelector('[data-delta]');
  const sign = change > 0 ? '+' : change < 0 ? '−' : '';
  const period = range === 12 ? 'over 1 year' : `over ${range / 12} years`;
  delta.textContent = `${change > 0 ? '▲' : change < 0 ? '▼' : '='} ${sign}${Math.abs(change)}${change ? ',000' : ''} (${sign}${Math.abs(percent)}%) ${period}`;
  document.querySelector('[data-count-now]').textContent = `${data.at(-1)[1]},000 vacancies in ${label(data.at(-1)[0])}`;
  delta.className = `delta ${change < 0 ? 'down' : 'up'}`;

  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, width, height, tabindex: 0, role: 'img',
    'aria-label': `Vacancies from ${data[0][1]} thousand in ${label(data[0][0])} to ${data.at(-1)[1]} thousand in ${label(data.at(-1)[0])}. Use the arrow keys to read each month.` });
  const gradient = svgEl('linearGradient', { id: 'fade', x1: 0, x2: 0, y1: 0, y2: 1 });
  gradient.append(svgEl('stop', { offset: 0, 'stop-color': '#2a8a6e', 'stop-opacity': 0.25 }), svgEl('stop', { offset: 1, 'stop-color': '#2a8a6e', 'stop-opacity': 0.02 }));
  svg.append(gradient);
  for (let v = 0; v <= max; v += step) {
    svg.append(svgEl('line', { x1: left, x2: width - right, y1: y(v), y2: y(v), class: 'gridline' }), svgEl('text', { x: left - 8, y: y(v) + 4, 'text-anchor': 'end' }, v ? `${v}k` : 0));
  }
  const every = Math.ceil(data.length / Math.max(2, Math.floor(width / 95)));
  data.forEach((d, i) => { // counted from the latest month, so the last label is always shown
    if ((data.length - 1 - i) % every === 0 && x(i) > left + 20) svg.append(svgEl('text', { x: Math.min(x(i), width - 32), y: height - 8, 'text-anchor': 'middle' }, label(d[0])));
  });
  svg.append(svgEl('path', { d: `${line}L${x(data.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`, fill: 'url(#fade)' }), svgEl('path', { d: line, class: 'line' }));
  const cross = svgEl('line', { y1: top, y2: y(0), class: 'cross', visibility: 'hidden' });
  const dot = svgEl('circle', { r: 5, class: 'dot', visibility: 'hidden' });
  svg.append(cross, dot);
  const tip = Object.assign(document.createElement('div'), { className: 'tip', hidden: true });
  tip.setAttribute('role', 'status');

  let current = data.length - 1;
  function show(i) {
    current = Math.max(0, Math.min(data.length - 1, i));
    const [month, value] = data[current];
    for (const [k, v] of [['x1', x(current)], ['x2', x(current)], ['visibility', 'visible']]) cross.setAttribute(k, v);
    for (const [k, v] of [['cx', x(current)], ['cy', y(value)], ['visibility', 'visible']]) dot.setAttribute(k, v);
    tip.textContent = `${label(month)}: ${value},000 vacancies`;
    tip.hidden = false;
    tip.style.left = `${Math.max(95, Math.min(width - 95, x(current)))}px`;
    tip.style.top = `${Math.max(0, y(value) - 48)}px`;
  }
  function hide() { tip.hidden = true; for (const n of [cross, dot]) n.setAttribute('visibility', 'hidden'); }
  svg.addEventListener('pointermove', (e) => show(Math.round(((e.clientX - svg.getBoundingClientRect().left - left) / (width - left - right)) * (data.length - 1))));
  svg.addEventListener('pointerleave', hide);
  svg.addEventListener('focus', () => show(current));
  svg.addEventListener('blur', hide);
  svg.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (move) { e.preventDefault(); show(current + move); }
  });
  plot.replaceChildren(svg, tip);
}
const rangeButtons = document.querySelectorAll('[data-range]');
rangeButtons.forEach((button) => button.addEventListener('click', () => {
  range = Number(button.dataset.range);
  rangeButtons.forEach((b) => b.setAttribute('aria-pressed', b === button));
  draw();
}));
let lastWidth = 0;
new ResizeObserver(() => { if (plot.clientWidth !== lastWidth) { lastWidth = plot.clientWidth; draw(); } }).observe(plot);

// ---------- Quick summary: closed until the visitor clicks ----------
const summaryButton = document.querySelector('[data-summary]');
const summaryBox = document.querySelector('#summary');
function toggleSummary(open) {
  summaryBox.hidden = !open;
  summaryButton.setAttribute('aria-expanded', open);
}
summaryButton.addEventListener('click', () => toggleSummary(summaryBox.hidden));
toggleSummary(false);

// ---------- Tabs ----------
const tabs = [...document.querySelectorAll('[role=tab]')];
function select(tab) {
  tabs.forEach((t) => {
    t.setAttribute('aria-selected', t === tab);
    t.tabIndex = t === tab ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!move) return;
    const next = tabs[(i + move + tabs.length) % tabs.length];
    select(next); next.focus();
  });
});
select(tabs[0]);
