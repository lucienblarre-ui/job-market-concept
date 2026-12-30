// Job Market: official data and employability score.
import data from './jobmarket.json' with { type: 'json' };
import { searchCourses } from './db.js';

export const updated = data.updated;

// Which industry is the closest match for each subject (our own choice).
const SECTOR = {
  'Technology and computing': 'jp9p', 'Business and management': 'jp9s', 'Finance': 'jp9q',
  'Architecture and interior design': 'jp9l', 'Science': 'jp9s', 'Health': 'jp9w',
  'Law and criminal justice': 'jp9u', 'Art, design and media': 'jp9x', 'Teaching and education': 'jp9v',
};
export const sectorFor = (subject) => data.sectors[SECTOR[subject]];

// THE SCORE, out of 100, has three parts. Each part goes from 0 to 100.
// Change the weights here (they must add up to 1).
export const WEIGHTS = { jobs: 0.4, salary: 0.3, career: 0.3 };
// The value that gives 0 points and the value that gives 100 points (our own choice).
export const SCALES = {
  jobs: [0, 4], // vacancies in the industry for each new graduate of the field
  salary: [20000, 40000], // median pay 1 year after graduating (Junior)
  career: [0, 20000], // extra yearly pay between 1 and 10 years after graduating (Junior to Senior)
};
export function points(value, [low, high]) {
  return Math.max(0, Math.min(100, ((value - low) / (high - low)) * 100));
}
export function score(facts) {
  if (!facts || Object.keys(WEIGHTS).some((part) => facts[part] == null)) return null; // never guess
  return Math.round(Object.entries(WEIGHTS).reduce((sum, [part, weight]) => sum + weight * points(facts[part], SCALES[part]), 0));
}
export function scoreFacts(course) {
  const pay = payFor(course);
  if (!pay?.graduates) return null;
  const vacancies = sectorFor(course.subject).months.at(-1)[1] * 1000;
  return { jobs: vacancies / pay.graduates, salary: pay.amounts[0], career: pay.amounts[2] - pay.amounts[0] };
}
// One sentence that explains the score. Each part is good (60 points or more), average, or weak (under 40).
const REASONS = {
  jobs: ['many vacancies per graduate', 'a fair number of vacancies per graduate', 'few vacancies per graduate'],
  salary: ['a high starting salary', 'an average starting salary', 'a low starting salary'],
  career: ['strong pay growth over 10 years', 'moderate pay growth over 10 years', 'little pay growth over 10 years'],
};
const listOf = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0]);
export function reason(facts) {
  if (score(facts) == null) return 'No score: some official figures are missing for this course.';
  const groups = [[], [], []]; // good, average, weak
  for (const part of Object.keys(REASONS)) {
    const value = points(facts[part], SCALES[part]);
    const level = value >= 60 ? 0 : value >= 40 ? 1 : 2;
    groups[level].push(REASONS[part][level]);
  }
  const [good, average, weak] = groups;
  const text = weak.length && good.length + average.length ? `${listOf([...good, ...average])}, but ${listOf(weak)}`
    : good.length && average.length ? `${listOf(good)}, with ${listOf(average)}`
      : listOf([...good, ...average, ...weak]);
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
export const rating = (value) => (value == null ? 'No score' : value >= 80 ? 'Strong' : value >= 65 ? 'Good' : value >= 50 ? 'Moderate' : 'Competitive');

export const withOutcomes = (course) => {
  const outcomes = course.level === 'undergraduate' ? data.courses[course.slug] ?? null : null;
  return { ...course, outcomes, score: score(scoreFacts(course)) };
};
export function searchJobMarket(q = '', subject = '') {
  return searchCourses({ q, subject }).map(withOutcomes).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

export function change(months) {
  const first = months[0][1];
  const last = months.at(-1)[1];
  return { value: last - first, percent: Math.round(((last - first) / first) * 100) };
}

// Pay by experience. The official data covers broad fields, so each course uses the closest one (our own choice).
// The first rule that matches the title wins; otherwise the subject decides.
const FIELD_BY_TITLE = [
  [/economics/i, 'Economics'], [/criminology/i, 'Sociology, social policy and anthropology'],
  [/english literature/i, 'English studies'], [/digital media/i, 'Media, journalism and communications'],
  [/interior design/i, 'Creative arts and design'], [/electronic|robotics/i, 'Engineering'],
  [/^chemistry/i, 'Chemistry'], [/^biomedical|blood|cancer/i, 'Medical sciences'],
  [/food science/i, 'Agriculture, food and related studies'], [/early childhood/i, 'Health and social care'],
];
const FIELD_BY_SUBJECT = {
  'Technology and computing': 'Computing', 'Business and management': 'Business and management', 'Finance': 'Business and management',
  'Architecture and interior design': 'Architecture, building and planning', 'Science': 'Biosciences', 'Health': 'Allied health',
  'Law and criminal justice': 'Law', 'Art, design and media': 'Creative arts and design', 'Teaching and education': 'Education and teaching',
};
// Junior, Experienced and Senior are our labels: the data counts years after graduation, not job titles.
export const STAGES = [['Junior', '1 year'], ['Experienced', '5 years'], ['Senior', '10 years']];
export const payYear = data.pay.taxYear;
export const payUrl = data.pay.url;
const fieldFor = (course) => FIELD_BY_TITLE.find(([rule]) => rule.test(course.title))?.[1] ?? FIELD_BY_SUBJECT[course.subject];
// London Met students of the same field and level: { rate, students, field, started, url }
export function completionFor(course) {
  const field = fieldFor(course);
  const found = course.award === 'GDL' ? null : data.completion.fields[field]?.[course.level];
  return found ? { ...found, field, started: data.completion.started.replace('-', ' to '), url: data.completion.url } : null;
}
export function payFor(course) {
  const field = fieldFor(course);
  const amounts = data.pay.fields[field]?.[course.level];
  // A graduate diploma is neither a first degree nor a master's: no matching figure.
  return course.award !== 'GDL' && amounts?.every(Boolean) ? { field, amounts, graduates: data.pay.fields[field].graduates } : null;
}
