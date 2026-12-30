import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { server } from './server.js';
import { searchCourses } from './db.js';
import { score, reason, WEIGHTS, searchJobMarket, change, sectorFor, payFor, completionFor } from './jobmarket.js';
import { suggest } from './public/jobmarket-search.js';
import { topicsFor, SUBJECTS } from './content.js';

let base;
before(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.closeAllConnections(); server.close(); });

test('every internal link works', async () => {
  const seen = new Set(['/']);
  for (const path of seen) { // the Set grows while we visit it
    const res = await fetch(base + path);
    assert.equal(res.status, 200, path);
    for (const [, href] of (await res.text()).matchAll(/href="(\/[^"#]*)/g)) seen.add(href.replaceAll('&#38;', '&'));
  }
  assert.ok(seen.size > 100);
});
test('search finds and filters', () => {
  assert.ok(searchCourses({ q: 'CYBER' }).length >= 5);
  assert.ok(searchCourses({ type: 'Top-up' }).every((c) => /top.up/i.test(c.title)));
  assert.equal(searchCourses({ q: "' OR 1=1 --" }).length, 0);
});
test('visitor input is escaped', async () => {
  const html = await (await fetch(`${base}/courses/?q=${encodeURIComponent('"><script>alert(1)</script>')}`)).text();
  assert.ok(!html.includes('<script>alert'));
});
test('unknown page returns 404', async () => {
  for (const p of ['/nope', '/courses/undergraduate/nope/', '/../db.js']) assert.equal((await fetch(base + p)).status, 404);
});
test('every course has its texts', () => {
  for (const c of searchCourses()) {
    assert.ok(topicsFor(c.title)?.length >= 3, c.title);
    assert.ok(SUBJECTS[c.subject], c.subject);
  }
});
test('employability score', () => {
  assert.equal(score({ jobs: 2, salary: 30000, career: 10000 }), 50); // the middle of each scale
  assert.equal(score({ jobs: 9, salary: 90000, career: 90000 }), 100); // never above 100
  assert.equal(score({ jobs: 0, salary: 15000, career: -500 }), 0); // never below 0
  assert.equal(score({ jobs: 2, salary: null, career: 10000 }), null); // missing data is never guessed
  assert.equal(score(null), null);
  assert.ok(Math.abs(Object.values(WEIGHTS).reduce((a, b) => a + b) - 1) < 1e-9);
  assert.deepEqual(change([['a', 50], ['b', 40]]), { value: -10, percent: -20 });
});
test('job market search', () => {
  const list = searchJobMarket();
  const scores = list.map((c) => c.score ?? -1);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.equal(list.length, searchCourses().length);
  assert.ok(searchJobMarket('computer science').some((c) => c.score != null));
  assert.deepEqual(list.filter((c) => c.score == null).map((c) => c.award), ['GDL']);
  const scoreOf = (title) => list.find((c) => c.title === title && c.level === 'undergraduate').score;
  assert.ok(scoreOf('Computer Science') > scoreOf('Creative Writing and English Literature'));
});
test('job market shows only the search bar until a search', async () => {
  const empty = await (await fetch(`${base}/job-market/`)).text();
  assert.ok(empty.includes('class="market-search"') && !empty.includes('market-list'));
  const found = await (await fetch(`${base}/job-market/?q=dietetics`)).text();
  assert.ok(found.includes('market-list'));
  for (const c of searchCourses()) {
    const res = await fetch(`${base}/job-market/${c.slug}/`);
    assert.equal(res.status, 200, c.slug);
    assert.doesNotMatch(await res.text(), /undefined|null|NaN/, c.slug);
  }
});
test('vacancies cover five full years', () => {
  for (const { subject } of searchCourses()) assert.equal(sectorFor(subject).months.length, 61);
});
test('suggestions match the start of words', async () => {
  const html = await (await fetch(`${base}/job-market/`)).text();
  const data = JSON.parse(html.match(/id="suggest-data">(.*?)<\/script>/s)[1]);
  assert.equal(data.courses.length, searchCourses().length);
  const names = (list, q) => suggest(list, q, 6).map((s) => s.name);
  assert.ok(names(data.courses, 'Cri')[0].startsWith('Criminology'));
  assert.deepEqual(names(data.subjects, 'comp'), ['Technology and computing']);
  assert.ok(names(data.courses, 'net cyb').includes('Computer Networking and Cyber Security'));
  assert.deepEqual(names(data.courses, 'omputer'), []); // middle of a word
  assert.deepEqual(names(data.courses, '  '), []);
  for (const { url, detail } of data.subjects) {
    const page = await (await fetch(base + url)).text();
    assert.ok(page.includes(`${detail} found in`), url);
  }
});
test('every course has pay by experience', () => {
  for (const c of searchCourses()) {
    const pay = payFor(c);
    if (c.award === 'GDL') { assert.equal(pay, null); continue; }
    assert.ok(pay, c.title);
    assert.ok(pay.amounts[0] < pay.amounts[1] && pay.amounts[0] < pay.amounts[2], `${c.title}: ${pay.amounts}`);
  }
});
test('degree completion', () => {
  const found = searchCourses().map(completionFor).filter(Boolean);
  assert.ok(found.length > 80);
  for (const { rate, students } of found) assert.ok(rate > 0 && rate <= 100 && students > 0);
});
test('the reason matches the score', () => {
  assert.equal(reason({ jobs: 4, salary: 20000, career: 0 }), 'Many vacancies per graduate, but a low starting salary and little pay growth over 10 years.');
  assert.equal(reason({ jobs: 0, salary: 40000, career: 10000 }), 'A high starting salary and moderate pay growth over 10 years, but few vacancies per graduate.');
  assert.equal(reason({ jobs: 2, salary: 30000, career: 20000 }), 'Strong pay growth over 10 years, with a fair number of vacancies per graduate and an average starting salary.');
  assert.match(reason(null), /^No score/);
});
