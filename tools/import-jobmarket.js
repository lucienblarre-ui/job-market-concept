// Updates jobmarket.json from public data. Run: node tools/import-jobmarket.js
// Add --vacancies to skip the London Met results and update only the rest (a few seconds).
// - Discover Uni (HESA, CC BY 4.0): results of London Met graduates, undergraduate courses only
// - ONS (Open Government Licence v3.0): UK vacancies by industry, three-month averages
// - Department for Education, LEO (Open Government Licence v3.0): pay by subject 1, 5 and 10 years after graduation
// - Office for Students (Open Government Licence v3.0): London Met students who completed their degree
import { readFile, writeFile } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';
import { searchCourses } from '../db.js';

const ONS = { jp9l: 'Construction', jp9p: 'Information and communication', jp9q: 'Finance and insurance', jp9s: 'Professional, scientific and technical', jp9u: 'Public administration', jp9v: 'Education', jp9w: 'Health and social work', jp9x: 'Arts, entertainment and recreation' };

async function get(url, isComplete, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (res.status === 404) return null;
      const text = await res.text();
      if (res.ok && isComplete(text)) return text;
      throw new Error(`incomplete answer (${res.status})`);
    } catch (error) {
      if (i === tries) throw new Error(`${url}: ${error.message}`);
      await new Promise((ok) => setTimeout(ok, 1000 * i));
    }
  }
}
const isPage = (t) => t.includes('</html>');
const toText = (html) => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n')
  .replace(/&pound;/g, '£').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s*\n\s*/g, '\n');
const number = (match) => (match ? Number(match[1].replaceAll(',', '')) : null);

export function parseCourse(html) {
  const text = toText(html);
  const afterEarnings = text.slice(text.lastIndexOf('What you need to know about earnings data'));
  const split = afterEarnings.indexOf('What you need to know about employment data');
  if (!text.includes('What you need to know about earnings data') || split < 0) return null;
  const earnings = afterEarnings.slice(0, split);
  const employment = afterEarnings.slice(split);
  const [own, national = ''] = earnings.split('View for all');
  const first = (part) => { // only the "After 15 months" block
    const from = part.indexOf('After 15 months');
    return from < 0 ? '' : part.slice(from, part.indexOf('After 3 years', from) > 0 ? part.indexOf('After 3 years', from) : undefined);
  };
  const values = Object.fromEntries([...html.matchAll(/data-value="(\d+)"\s*data-label="employment-after-course-([\w-]+)"/g)].map(([, v, k]) => [k, Number(v)]));
  const jobs = employment.slice(employment.indexOf('Occupation types'));
  const occupations = jobs.slice(0, jobs.indexOf('Chart labels explained'));
  const opinions = employment.slice(employment.indexOf('Perception of work after graduating'));
  const range = first(own).match(/Typical range:\s*£([\d,]+)\s*-\s*£([\d,]+)/);
  return {
    work: number(employment.match(/(\d+)%\s*of the students go on to work/)),
    workSample: number(employment.match(/Data from\s*([\d,]+)\s*(?:students|people)/)),
    workYears: employment.match(/graduating (\d{4}-\d{2})/)?.[1] ?? null,
    skilled: number(occupations.match(/(\d+)%\s*In highly skilled work/)),
    skilledSample: number(occupations.match(/Data from\s*([\d,]+)\s*(?:students|people)/)),
    useful: number(opinions.match(/(\d+)%\s*Usefulness/)), // use what they learnt in their current work
    usefulSample: number(opinions.match(/Data from\s*([\d,]+)\s*(?:students|people)/)),
    salary: number(first(own).match(/£([\d,]+)/)),
    salaryRange: range && [range[1], range[2]].map((v) => Number(v.replaceAll(',', ''))),
    salarySample: number(first(own).match(/Data from\s*([\d,]+)\s*(?:students|people)/)),
    salaryYears: first(own).match(/graduating (\d{4}-\d{2})/)?.[1] ?? null,
    ukSalary: number(first(national).match(/£([\d,]+)/)),
    subject: own.match(/Median earnings for all full-time (.+?) courses/)?.[1] ?? null,
    subjectLevel: /on this and other courses in/.test(employment),
    activities: Object.keys(values).length ? {
      'Working': values.now_working ?? 0, 'Working and studying': values.study_and_working ?? 0,
      'Studying': values.doing_further_study ?? 0,
      'Unemployed': (values['unemployed-prev'] ?? 0) + (values['unemployed-never'] ?? 0), 'Other': values.other ?? 0,
    } : null,
  };
}

async function importCourse(course) {
  const page = await get(`https://www.londonmet.ac.uk/courses/undergraduate/${course.slug}/`, isPage);
  const code = page?.match(/widget\/10004048\/([^/"]+)\/FullTime/)?.[1];
  if (!code) return null;
  const url = `https://discoveruni.gov.uk/course-details/10004048/${code}/FullTime/`;
  const html = await get(url, isPage);
  const data = html && parseCourse(html);
  return data && { ...data, url };
}
async function importSector(id) {
  const url = `https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/timeseries/${id}/unem`;
  const text = await get(`${url}/data`, (t) => { try { JSON.parse(t); return true; } catch { return false; } });
  const { months, description } = JSON.parse(text);
  return { title: description.title, url, months: months.slice(-61).map((m) => [m.date, Number(m.value)]) };
}
function parseCsv(csv) { // gives one object per line: { column: value }
  const [head, ...rows] = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/)
    .map((line) => [...line.matchAll(/(?:^|,)(?:"([^"]*)"|([^,]*))/g)].map((m) => m[1] ?? m[2]));
  return rows.map((row) => Object.fromEntries(head.map((name, i) => [name, row[i]])));
}
// Pay and graduates by subject: { "Computing": { undergraduate: [1 year, 5 years, 10 years], postgraduate: [...], graduates } }
// "graduates" is one year of new graduates, all levels together, because they look for jobs in the same field.
async function importPay() {
  const url = 'https://explore-education-statistics.service.gov.uk/data-catalogue/data-set/fc451c21-513a-441a-bffc-21cc552a3917';
  const csv = await get(`${url}/csv`, (t) => t.includes('earnings_median') && t.endsWith('\n'));
  const all = parseCsv(csv);
  const latest = all.map((r) => r.time_period).sort().at(-1); // one tax year only, so the amounts can be compared
  const levels = { 'First-degree': 'undergraduate', 'Level 7': 'postgraduate' };
  const fields = {};
  for (const r of all) {
    const step = ['1 YAG', '5 YAG', '10 YAG'].indexOf(r.YAG);
    const level = levels[r.qualification_level];
    if (r.time_period !== latest || step < 0 || !level) continue;
    fields[r.subject_name] ??= {};
    fields[r.subject_name][level] ??= [null, null, null];
    fields[r.subject_name][level][step] = Number(r.earnings_median) || null; // hidden figures are letters
    if (step === 0) fields[r.subject_name].graduates = (fields[r.subject_name].graduates ?? 0) + (Number(r.grads) || 0);
  }
  return { url, taxYear: `${latest.slice(0, 4)}-${latest.slice(4)}`, fields };
}
// London Met students who completed their degree, by subject (Office for Students).
// The address changes with each yearly release: copy the new "CSV files for each provider" link from OFS_PAGE.
const OFS_PAGE = 'https://www.officeforstudents.org.uk/data-and-analysis/student-outcomes-data-dashboard/get-the-data/';
const OFS_ZIP = 'https://blobofsproduks.blob.core.windows.net/files/StudentOutcomesDashboard/2026/student_outcomes_2026_2.zip';
const OFS_SUBJECT = { // official subject codes for the fields used in jobmarket.js
  'CAH02-05': 'Medical sciences', 'CAH02-06': 'Allied health', 'CAH03-01': 'Biosciences', 'CAH06-01': 'Agriculture, food and related studies',
  'CAH07-02': 'Chemistry', 'CAH10-01': 'Engineering', 'CAH11-01': 'Computing', 'CAH13-01': 'Architecture, building and planning',
  'CAH15-01': 'Sociology, social policy and anthropology', 'CAH15-02': 'Economics', 'CAH15-04': 'Health and social care', 'CAH16-01': 'Law',
  'CAH17-01': 'Business and management', 'CAH19-01': 'English studies', 'CAH22-01': 'Education and teaching',
  'CAH24-01': 'Media, journalism and communications', 'CAH25-01': 'Creative arts and design',
};
async function bytes(from, to) { // reads a small part of the 30 MB archive
  const res = await fetch(OFS_ZIP, { headers: { Range: `bytes=${from}-${to}` }, signal: AbortSignal.timeout(20000) });
  if (res.status !== 206) throw new Error(`partial download refused (${res.status})`);
  return Buffer.from(await res.arrayBuffer());
}
async function readFromZip(namePart) {
  const head = await fetch(OFS_ZIP, { method: 'HEAD', signal: AbortSignal.timeout(20000) });
  const size = Number(head.headers.get('content-length'));
  if (!head.ok || !size) throw new Error(`archive not found (${head.status})`);
  const tail = await bytes(Math.max(0, size - 65557), size - 1);
  const end = tail.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  if (end < 0) throw new Error('archive list not found');
  const start = tail.readUInt32LE(end + 16);
  const list = await bytes(start, start + tail.readUInt32LE(end + 12) - 1);
  for (let p = 0; p + 46 <= list.length;) {
    const [nameSize, extra, comment] = [28, 30, 32].map((o) => list.readUInt16LE(p + o));
    if (list.toString('utf8', p + 46, p + 46 + nameSize).includes(namePart)) {
      const at = list.readUInt32LE(p + 42);
      const local = await bytes(at, at + 29);
      const from = at + 30 + local.readUInt16LE(26) + local.readUInt16LE(28);
      return inflateRawSync(await bytes(from, from + list.readUInt32LE(p + 20) - 1)).toString('utf8');
    }
    p += 46 + nameSize + extra + comment;
  }
  throw new Error(`${namePart} is not in the archive`);
}
async function importCompletion() {
  const levels = { FirstDegree: 'undergraduate', PostgraduateTaughtMasters: 'postgraduate' };
  const fields = {};
  let started;
  for (const r of parseCsv(await readFromZip('10004048'))) {
    const field = OFS_SUBJECT[r.SPLIT_IND];
    const level = levels[r.LEVEL];
    if (r.INDICATOR_NAME !== 'Completion' || r.MODE !== 'Full-time' || !r.POPULATION_TYPE.startsWith('TaughtOrRegistered') || !field || !level) continue;
    if (!r.INDICATOR_VALUE) continue; // hidden because the group is too small
    started = r.YEAR;
    fields[field] ??= {};
    fields[field][level] = { rate: Math.round(Number(r.INDICATOR_VALUE)), students: Number(r.DENOMINATOR.replaceAll(',', '')) };
  }
  if (!started) throw new Error('no completion figures found');
  return { url: OFS_PAGE, started, fields };
}
// Runs few requests at a time, to be gentle with the public websites.
async function pool(items, size, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await work(queue.shift()); }));
}

if (import.meta.main) {
  const file = new URL('../jobmarket.json', import.meta.url);
  const onlyVacancies = process.argv.includes('--vacancies');
  const courses = onlyVacancies ? JSON.parse(await readFile(file, 'utf8')).courses : {};
  const sectors = {};
  let pay;
  let completion;
  const problems = [];
  const report = (name, error) => problems.push(`${name}: ${error.message}`);
  await Promise.all([
    importPay().then((p) => { pay = p; }, (e) => report('pay', e)),
    importCompletion().then((c) => { completion = c; }, (e) => report('completion', e)),
    pool(onlyVacancies ? [] : searchCourses({ level: 'undergraduate' }), 5, async (c) => {
      try { const data = await importCourse(c); if (data) courses[c.slug] = data; else problems.push(`${c.slug}: no Discover Uni data`); } catch (e) { report(c.slug, e); }
    }),
    pool(Object.keys(ONS), 2, async (id) => {
      try { sectors[id] = { name: ONS[id], ...await importSector(id) }; } catch (e) { report(id, e); }
    }),
  ]);
  console.log(`${Object.keys(courses).length} courses, ${Object.keys(sectors).length} sectors`);
  if (problems.length) console.log(problems.join('\n'));
  if (!pay || !completion || Object.keys(sectors).length < Object.keys(ONS).length || Object.keys(courses).length < 20) {
    console.error('Too much is missing: jobmarket.json was not changed.');
    process.exitCode = 1;
  } else {
    const sorted = Object.fromEntries(Object.entries(courses).sort(([a], [b]) => a.localeCompare(b)));
    await writeFile(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), courses: sorted, sectors, pay, completion }, null, 1));
  }
}
