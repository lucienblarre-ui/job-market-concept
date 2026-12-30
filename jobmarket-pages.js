// HTML templates of the Job Market tab.
import { layout, banner, crumbs, esc } from './pages.js';
import { searchCourses, subjects } from './db.js';
import { searchJobMarket, withOutcomes, sectorFor, rating, reason, scoreFacts, payFor, completionFor, payYear, payUrl, STAGES, updated } from './jobmarket.js';

const pounds = (n) => `£${n.toLocaleString('en-GB')}`;
const link = (c) => `/job-market/${c.slug}/`;
const badge = (value) => `<span class="score ${rating(value).toLowerCase().replace(' ', '-')}"><b>${value ?? '–'}</b><small>${rating(value)}</small></span>`;
const sources = `<div class="wrap flush"><p class="source">Graduate results: <a href="https://discoveruni.gov.uk/">Discover Uni</a>, HESA, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Vacancies: Office for National Statistics; pay by experience: Department for Education; degree completion: Office for Students, <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>. Data collected on ${updated}. The score is calculated by this concept and is not an official rating.</p></div>`;
// Names used by public/jobmarket-search.js to make suggestions. "<" is escaped so the data cannot close the script tag.
const suggestData = JSON.stringify({
  subjects: subjects.map((s) => ({ name: s.name, detail: `${s.total} courses`, url: `/job-market/?subject=${encodeURIComponent(s.name)}` })),
  courses: searchCourses().map((c) => ({ name: c.title, detail: `${c.award} · ${c.type}`, url: link(c) })),
}).replaceAll('<', '\\u003c');

export function jobMarket({ q = '', subject = '' }) {
  const search = q.trim();
  const list = search || subject ? searchJobMarket(search, subject) : []; // nothing is listed before a search
  const results = `<p role="status">${list.length} course${list.length === 1 ? '' : 's'} found${subject ? ` in ${esc(subject)}` : ''}</p>
    ${list.length ? `<ul class="market-list">${list.map((c) => `<li><a href="${link(c)}">${badge(c.score)}<span class="name"><strong>${esc(c.title)}</strong> ${esc(c.award)}<small>${c.type} · ${c.subject}</small></span></a></li>`).join('')}</ul>` : '<p>No course matches. Try a shorter word.</p>'}`;
  return layout('Job Market', `${banner('Job Market', 'Search a course and see where its graduates end up.', 'finance')}${crumbs(['Job Market'])}
  <section class="wrap flush"><form class="market-search" role="search">
    <div class="suggest"><input type="search" name="q" value="${esc(q || subject)}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggestions" aria-label="Search available courses" placeholder="Search a course, e.g. computing, criminology, fashion">
      <div id="suggestions" role="listbox" aria-label="Suggestions" hidden></div></div><button class="button">Search</button></form>
    ${search || subject ? results : ''}</section>${list.some((c) => c.score != null) ? sources : ''}
  <script type="application/json" id="suggest-data">${suggestData}</script>`, '<script type="module" src="/jobmarket-search.js"></script>');
}

const bars = (rows, max, format) => `<div class="bars">${rows.map(([label, value, detail]) => `<div class="bar-row" title="${esc(label)}: ${format(value)}"><span>${esc(label)}${detail ? `<small>${esc(detail)}</small>` : ''}</span><span class="track"><i style="width:${(value / max) * 100}%"></i></span><b>${format(value)}</b></div>`).join('')}</div>`;
const none = '<p class="empty">Not enough published data.</p>';

export function jobMarketCourse(found) {
  const c = withOutcomes(found);
  const o = c.outcomes;
  const sector = sectorFor(c.subject);
  const pay = payFor(c);
  const { 'Working and studying': both, Studying: study, ...rest } = o?.activities ?? {};
  const done = completionFor(c);
  const activities = [ // the survey's own categories: it does not ask whether a job is in the field studied
    ['Working', rest.Working, 'In any job, in or outside the field'],
    ['Studying', both + study, 'In further study, with or without a job'],
    ['Unemployed', rest.Unemployed, 'Without a job'],
    ['Other', rest.Other, 'Travelling, caring for someone, retired or doing something else'],
  ];
  const tabs = [
    ['Employment', o?.activities && o.work != null ? `${bars(activities, 100, (v) => `${v}%`)}<p>What graduates were doing 15 months after the course.</p>${o.useful != null ? `<p><strong>${o.useful}%</strong> said they use what they learned in their current work${o.usefulSample ? ` (${o.usefulSample} graduates answered)` : ''}.</p>` : ''}` : none],
    ['Salary', pay ? `${bars(STAGES.map(([name, years], n) => [`${name} (${years})`, pay.amounts[n]]), Math.max(...pay.amounts), pounds)}
      <p>Median yearly pay 1, 5 and 10 years after graduating in ${pay.field.toLowerCase()}, tax year ${payYear}.${pay.amounts[2] < pay.amounts[1] ? ' Each stage is a different group of graduates, which is why the last figure can be lower.' : ''}</p>
      <p class="source">All ${c.level === 'postgraduate' ? "master’s-level" : 'first-degree'} graduates from universities in England, in any job, full or part time. Not specific to London Met. “Junior”, “Experienced” and “Senior” are this site’s labels for the years since graduation, not job titles. <a href="${payUrl}">Official pay data</a></p>` : none],
  ];
  const sample = (n, years) => (n ? `${n} graduates${years ? `, ${years}` : ''}` : '');
  const result = (title, value, detail) => `<div class="result"><h3>${title}</h3><p><b>${value ?? '–'}</b></p><small>${value == null ? 'Not published' : detail}</small></div>`;
  const gap = o?.salary && o.ukSalary ? Math.round(((o.salary - o.ukSalary) / o.ukSalary) * 1000) / 10 : null;
  return layout(`${c.title} job market`, `${crumbs(['Job Market', '/job-market/'], [c.title])}
  <div class="wrap market"><div class="market-head"><div><h1>${esc(c.title)}</h1><p>${esc(c.award)} · ${c.type} · <a href="/courses/${c.level}/${c.slug}/">See the course</a></p></div>${badge(c.score)}</div>
  <p class="reason"><strong>Why this score?</strong> ${reason(scoreFacts(c))}</p>
  <div class="summary"><button class="button" data-summary aria-expanded="true" aria-controls="summary">✦ Quick summary</button>
    <div id="summary" class="panel"><div class="results">
      ${result('Complete the degree', done ? `${done.rate}%` : null, done && `Got a qualification, or still studying, about 4 years after starting. ${done.students.toLocaleString('en-GB')} London Met students in ${done.field.toLowerCase()} who started from ${done.started}. <a href="${done.url}">Source</a>`)}
      ${result('In work or study', o?.work != null ? `${o.work}%` : null, sample(o?.workSample, o?.workYears))}
      ${result('In highly skilled work', o?.skilled != null ? `${o.skilled}%` : null, `Of those employed. ${sample(o?.skilledSample, null)}`)}
      ${result('Median salary after 15 months', o?.salary ? pounds(o.salary) : null, `${gap == null ? '' : gap === 0 ? 'Same as the UK median for this subject. ' : `${Math.abs(gap)}% ${gap > 0 ? 'above' : 'below'} the UK median for this subject. `}${sample(o?.salarySample, o?.salaryYears)}`)}
      </div>${o?.subjectLevel ? `<p class="source">Some of these figures cover this and other London Met courses in a similar field.</p>` : ''}${o ? `<p class="source"><a href="${o.url}">Official data for this course</a></p>` : ''}</div></div>
  <section class="panel" data-chart='${esc(JSON.stringify(sector.months))}'>
    <h2>Number of job vacancies in ${sector.name.toLowerCase()}, UK</h2>
    <div class="chart-top"><div><p class="count" data-count-now></p><p class="delta" data-delta></p></div>
      <div class="ranges" role="group" aria-label="Time range"><button data-range="12" aria-pressed="true">1Y</button><button data-range="36" aria-pressed="false">3Y</button><button data-range="60" aria-pressed="false">5Y</button></div></div>
    <div class="plot" data-plot></div>
    <p class="source">Vacancies open at the same time, three-month average centred on each month. The whole industry and all experience levels, not only junior jobs. The closest match for ${c.subject.toLowerCase()}. <a href="${sector.url}">ONS series</a></p>
    <details><summary>View as a table</summary><div class="table"><table><thead><tr><th>Month</th><th>Vacancies</th></tr></thead><tbody>${[...sector.months].reverse().map(([m, v]) => `<tr><td>${m[5]}${m.slice(6).toLowerCase()} ${m.slice(0, 4)}</td><td>${v},000</td></tr>`).join('')}</tbody></table></div></details>
  </section>
    <section class="panel" data-tabs><h2>Graduate outcomes</h2><div class="tabs" role="tablist">${tabs.map(([t], i) => `<button role="tab" id="tab${i}" aria-controls="tabpanel${i}" aria-selected="${!i}">${t}</button>`).join('')}</div>
      ${tabs.map(([t, html], i) => `<div role="tabpanel" id="tabpanel${i}" aria-labelledby="tab${i}"><h3 class="sr">${t}</h3>${html}</div>`).join('')}</section></div>${sources}`, '<script src="/jobmarket-client.js" defer></script>');
}
