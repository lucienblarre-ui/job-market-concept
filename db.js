// Course catalogue in SQLite (built into Node, nothing to install).
// Course names were read from londonmet.ac.uk in December 2026. This is a selection.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:'); // rebuilt at each start
db.exec(`CREATE TABLE courses (
  id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL,
  award TEXT NOT NULL, level TEXT NOT NULL, type TEXT NOT NULL, subject TEXT NOT NULL
)`);

// "Title|Award" adds a course. "+f" also adds its version with a foundation year.
const UNDERGRADUATE = {
  'Technology and computing': ['Artificial Intelligence|BSc (Hons)', 'Business Computer Systems (Top Up)|BSc (Hons)', 'Computer Networking and Cloud Security|BEng (Hons)+f', 'Computer Networking and Cyber Security|BSc (Hons)+f', 'Computer Science|BSc (Hons)+f', 'Computer Systems Engineering and Robotics|BEng (Hons)+f', 'Computing|BSc (Hons)+f', 'Cyber Security and Forensic Computing (Top-up)|BSc (Hons)', 'Data Science|BSc (Hons)+f', 'Digital Forensics and Cyber Security|BSc (Hons)+f', 'Electronic Engineering and Internet of Things|BEng (Hons)+f'],
  'Business and management': ['Airline, Airport and Aviation Management|BSc (Hons)+f', 'Business Management|BA (Hons)+f', 'Business Management (Top-up)|BA (Hons)', 'Business Management and Marketing|BA (Hons)+f', 'Business Management with Law|BA (Hons)+f'],
  'Finance': ['Accounting and Finance|BA (Hons)+f', 'Banking and Finance|BSc (Hons)+f', 'Economics|BSc (Hons)+f'],
  'Architecture and interior design': ['Architecture|BA (Hons)+f', 'Architectural Technology|BSc (Hons)+f', 'Building Surveying|BSc (Hons)+f', 'Construction Management|BSc (Hons)+f'],
  'Science': ['Biochemistry|BSc (Hons)', 'Biological Science|BSc (Hons)', 'Biomedical Science|BSc (Hons)+f', 'Chemistry|BSc (Hons)'],
  'Health': ['Dietetics|BSc (Hons)', 'Dietetics and Nutrition|BSc (Hons)'],
  'Law and criminal justice': ['Criminology|BSc (Hons)+f', 'Criminology and Law|BA (Hons)', 'Criminology and Policing|BSc (Hons)', 'Criminology and Psychology|BSc (Hons)'],
  'Art, design and media': ['Digital Media|BA (Hons)+f', 'Fashion|BA (Hons)+f', 'Fashion (Top-Up)|BA (Hons)', 'Fashion Photography|BA (Hons)+f', 'Creative Writing and English Literature|BA (Hons)'],
  'Teaching and education': ['Early Childhood Studies|BA (Hons)+f', 'Education|BA (Hons)+f'],
};
const POSTGRADUATE = {
  'Technology and computing': ['Applied Cyber Security and Cloud Technology|MSc', 'Artificial Intelligence|MSc', 'Computer Networking and Cyber Security|MSc', 'Cryptography|MSc', 'Cyber Security|MSc', 'Data Analytics|MSc'],
  'Business and management': ['Airline and Airport Corporate Management|MSc', 'Global Human Resource Management|MA', 'International Business Management|MSc', 'Logistics and Supply Chain Management|MSc'],
  'Finance': ['Economics and Data Analytics|MSc', 'International Accounting and Finance|MSc', 'International Banking and Finance|MSc'],
  'Architecture and interior design': ['Architecture RIBA 2|MArch', 'Building Surveying|MSc', 'Construction Project Management|MSc', 'Interior Design|MA'],
  'Science': ['Biomedical Science|MSc', 'Blood Science|MSc', 'Cancer Immunotherapy|MSc', 'Food Science|MSc'],
  'Health': ['Addiction and Mental Health|MSc', 'Counselling and Psychotherapy|MSc', 'Dietetics and Nutrition|MSc', 'Human Nutrition|MSc'],
  'Law and criminal justice': ['Criminology|MSc', 'Graduate Diploma in Law|GDL', 'Human Rights and International Conflict|MA'],
  'Art, design and media': ['Digital Media|MA', 'Documentary Film Production|MA', 'Filmmaking|MA', 'Furniture Design|MA'],
  'Teaching and education': ['Education|MA', 'English Language Teaching|MA'],
};

const clean = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replace(/ +/g, '-');
const insert = db.prepare('INSERT INTO courses (slug,title,award,level,type,subject) VALUES (?,?,?,?,?,?)');
function add(title, award, level, type, subject) {
  insert.run(`${clean(title.replace('-', ' '))}---${clean(award)}`, title, award, level, type, subject);
}
for (const [level, catalogue] of [['undergraduate', UNDERGRADUATE], ['postgraduate', POSTGRADUATE]]) {
  for (const [subject, list] of Object.entries(catalogue)) {
    for (const entry of list) {
      const [title, rest] = entry.split('|');
      const [award, foundation] = rest.split('+');
      add(title, award, level, /top.up/i.test(title) ? 'Top-up' : level === 'postgraduate' ? 'Postgraduate' : 'Undergraduate', subject);
      if (foundation) add(`${title} (including foundation year)`, award, level, 'Foundation year', subject);
    }
  }
}

export const subjects = db.prepare('SELECT subject AS name, COUNT(*) AS total FROM courses GROUP BY subject ORDER BY subject').all();
export const types = ['Undergraduate', 'Foundation year', 'Top-up', 'Postgraduate'];

// "?" placeholders keep visitor input out of the SQL text (no SQL injection).
export function searchCourses({ q = '', subject = '', type = '', level = '' } = {}) {
  return db.prepare(`SELECT * FROM courses
    WHERE instr(lower(title || ' ' || award || ' ' || subject), lower(?)) > 0
      AND (? = '' OR subject = ?) AND (? = '' OR type = ?) AND (? = '' OR level = ?)
    ORDER BY title, level DESC`).all(q.trim(), subject, subject, type, type, level, level);
}
export const getCourse = (level, slug) =>
  db.prepare('SELECT * FROM courses WHERE level = ? AND slug = ?').get(level, slug);
export const getCourseBySlug = (slug) => db.prepare('SELECT * FROM courses WHERE slug = ?').get(slug);
export const relatedCourses = (c) =>
  db.prepare('SELECT * FROM courses WHERE subject = ? AND level = ? AND id <> ? ORDER BY id LIMIT 3').all(c.subject, c.level, c.id);
