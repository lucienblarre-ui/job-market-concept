// HTML templates: each function returns one page.
import { searchCourses, relatedCourses, subjects, types } from './db.js';
import { PHOTOS, SUBJECTS, topicsFor } from './content.js';

const OFFICIAL = 'https://www.londonmet.ac.uk';
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const url = (c) => `/courses/${c.level}/${c.slug}/`;
const out = (path, text, cls = '') => `<a class="${cls}" href="${OFFICIAL}${path}" target="_blank" rel="noopener">${text}<span class="sr"> (official site, new tab)</span></a>`;

export function layout(title, body, head = '') {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${esc(title)} | London Met concept (unofficial)</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="/style.css">
  <script src="/app.js" defer></script>${head}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <p class="notice"><strong>DISCLAIMER:</strong> Unofficial student concept. Not affiliated with London Metropolitan University. <a href="${OFFICIAL}">Visit the official site</a></p>
  <header>
    <div class="topbar">
      <a href="/prospectus/">My Prospectus (<span data-count>0</span>)</a>
      ${out('/staff-zone/', 'Staff')}<a href="https://student.londonmet.ac.uk/" target="_blank" rel="noopener">Students<span class="sr"> (official site, new tab)</span></a>
      <form action="/courses/" role="search"><input type="search" name="q" aria-label="Search courses" placeholder="Search courses"><button aria-label="Search">
        <svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 7 7"/></svg></button></form>
    </div>
    <div class="mainbar">
      <a class="wordmark" href="/">London<br>Metropolitan<br>University</a>
      <nav aria-label="Main"><a href="/courses/">Courses</a><a href="/job-market/">Job Market</a><a href="/about/">About</a><a href="/contact-us/">Contact</a>
        <button id="more" aria-expanded="false" aria-controls="menu">+ More</button></nav>
    </div>
    <div id="menu" class="menu" hidden>
      <div><h2>Study</h2><a href="/courses/undergraduate/">Undergraduate courses</a><a href="/courses/postgraduate/">Postgraduate courses</a><a href="/courses/?type=Top-up">Top-up degrees</a><a href="/courses/?type=Foundation+year">Degrees with a foundation year</a></div>
      <div><h2>Join us</h2><a href="/applying/">How to apply</a><a href="/open-days/">Open days</a><a href="/funding/">Funding your studies</a><a href="/accommodation/">Accommodation</a><a href="/prospectus/">My Prospectus</a></div>
      <div><h2>University</h2><a href="/about/">About</a><a href="/news/">News</a><a href="/contact-us/">Contact us</a></div>
    </div>
  </header>
  <main id="main">${body}</main>
  <footer><div class="wrap">
    <div><strong>London Metropolitan University</strong><p>Unofficial concept, made for a portfolio. Names and trademarks belong to the University.</p></div>
    <nav aria-label="Footer"><a href="/contact-us/">Contact us</a><a href="/credits/">Photo credits</a>${out('/about/jobs-at-london-met/', 'Jobs')}${out('/site-information/privacy-policy/', 'Privacy statement')}${out('/site-information/accessibility-statement/', 'Accessibility statement')}</nav>
  </div></footer>
</body>
</html>`;
}

const fileUrl = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}`;
// Decorative background photos have an empty alt; the others are described.
const photo = (key, { width = 960, alt = PHOTOS[key][3], eager = false } = {}) =>
  `<img src="${esc(fileUrl(PHOTOS[key][0]))}?width=${width}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'}>`;
const background = (key) => photo(key, { width: 1920, alt: '', eager: true });
export const banner = (title, text = '', key = 'tower') => `<section class="banner">${background(key)}<div class="wrap"><h1>${title}</h1>${text && `<p>${text}</p>`}</div></section>`;
const split = (key, title, html) => `<section class="wrap split"><div>${photo(key)}</div><div><h2>${title}</h2>${html}</div></section>`;
export const crumbs = (...items) => `<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="/">Home</a>${items.map(([t, h]) => ` / ${h ? `<a href="${h}">${esc(t)}</a>` : esc(t)}`).join('')}</nav>`;
const tile = (href, title, text) => `<a class="tile" href="${href}"><h3>${title}</h3><p>${text}</p></a>`;
const photoTile = (href, key, title, text) => `<a class="photo-tile" href="${href}">${photo(key, { width: 640, alt: '' })}<h3>${title}</h3><p>${text}</p></a>`;
const subjectUrl = (name) => `/subjects/${SUBJECTS[name].slug}/`;
const subjectGrid = () => `<div class="grid">${subjects.map((s) => photoTile(subjectUrl(s.name), SUBJECTS[s.name].photo, s.name, `${s.total} courses`)).join('')}</div>`;
const reasons = `<section class="wrap"><h2>Reasons to join us</h2><div class="grid">
  <div class="tile dark"><h3>14th in the UK</h3><p>For student satisfaction.</p></div>
  <div class="tile dark"><h3>Top 3 in the UK</h3><p>For the progress students make.</p></div>
  <div class="tile dark"><h3>150 nationalities</h3><p>One community in the heart of London.</p></div>
  </div><p class="source">Figures as stated on ${out('/courses/', 'londonmet.ac.uk')}, December 2026.</p></section>`;

const NEWS = [
  ['Research', 'Abuse studies unit wins a national prize', 'The Child and Woman Abuse Studies Unit has been recognised for the impact of its research.'],
  ['Students', 'Dissertation takes first place', 'A student has won a research competition with work on online masculinity.'],
  ['Campus', 'Premier League trophy visits campus', 'Students and staff had the chance to see the trophy up close.'],
  ['Graduation', 'Winter graduates celebrate at the Barbican', 'Students marked the end of their studies at the winter ceremonies.'],
  ['Campus', 'Rocket bar prepares to reopen', 'The well-known bar is returning for Arsenal home games.'],
];
const newsCard = ([tag, title, text]) => `<article class="card"><span class="tag">${tag}</span><h3>${title}</h3><p>${text}</p>${out('/news/', 'Read the official news')}</article>`;

export function home() {
  const slides = [
    ['Find the course that moves you forward', 'Undergraduate, postgraduate and top-up degrees in London.', '/courses/', 'Browse our courses', 'tower'],
    ['See the campus for yourself', 'Meet the tutors, tour the facilities and ask your questions.', '/open-days/', 'Visit us', 'glass'],
    ['Research that changes lives', 'Discover the people working on real social problems.', '/news/', 'Read the news', 'skyline'],
  ];
  return layout('Home', `
  <section class="carousel" aria-label="Highlights">
    <div class="slides" data-slides tabindex="0">${slides.map(([h, p, href, cta, key], i) => `<div class="slide">${background(key)}<div class="wrap"><${i ? 'h2' : 'h1'}>${h}</${i ? 'h2' : 'h1'}><p>${p}</p><a class="button" href="${href}">${cta}</a></div></div>`).join('')}</div>
    <div class="arrows"><button data-move="-1" aria-label="Previous slide">←</button><button data-move="1" aria-label="Next slide">→</button></div>
  </section>
  <section class="quick">
    <a href="/applying/"><strong>Ready to start?</strong><span>See how to apply</span></a>
    <a href="/courses/#subjects"><strong>Unsure what to study?</strong><span>Browse by subject</span></a>
    <a href="/open-days/"><strong>Want to visit?</strong><span>Open days</span></a>
  </section>
  ${split('rocket', 'Welcome to London Met', `<p class="lead">A university in the heart of the capital, focused on student progress, social inclusion and careers.</p>
    <p>Its roots in education go back to 1848. Today, people of every age and background come here to start a career, change direction or finish a degree they began elsewhere.</p>
    <p>You will find practical courses, tutors who know their fields, and a city full of employers on your doorstep.</p><a href="/about/">More about the University</a>`)}
  <section class="wrap flush"><h2>Study with us</h2><div class="grid">
    ${tile('/courses/undergraduate/', 'Undergraduate courses', 'Start your university career.')}
    ${tile('/courses/postgraduate/', 'Postgraduate courses', 'Specialise or change direction.')}
    ${tile('/courses/?type=Top-up', 'Top-up degrees', 'Turn an existing qualification into a full degree.')}
    ${tile('/open-days/', 'Open days', 'Explore the campus and meet the team.')}
    ${tile('/applying/', 'How to apply', 'Follow the steps for your situation.')}
    ${tile('/contact-us/', 'Get in touch', 'Talk to the University.')}
  </div></section>
  <section class="wrap flush"><h2>Explore by subject</h2>${subjectGrid()}</section>
  ${reasons}
  <section class="wrap"><div class="row"><h2>Latest news</h2><a href="/news/">View all</a></div><div class="scroller" tabindex="0" aria-label="Latest news">${NEWS.map(newsCard).join('')}</div></section>`);
}

const courseItem = (c) => `<li><a href="${url(c)}"><strong>${esc(c.title)}</strong><span>${esc(c.award)}</span></a><span class="meta">${c.type} · ${c.subject}</span><button class="save" data-save="${url(c)}" data-title="${esc(`${c.title} - ${c.award}`)}">Add to my prospectus</button></li>`;

export function courses({ q = '', subject = '', type = '', level = '' }) {
  const list = searchCourses({ q, subject, type, level });
  const name = level ? `${level[0].toUpperCase()}${level.slice(1)} courses` : 'Courses';
  const options = (values, current) => values.map((v) => `<option${v === current ? ' selected' : ''}>${v}</option>`).join('');
  const shownTypes = level === 'postgraduate' ? ['Postgraduate'] : level ? types.slice(0, 3) : types;
  return layout(name, `${banner(name, 'Search by title, subject or type of study.', level === 'postgraduate' ? 'graduate' : 'glass')}${crumbs(...(level ? [['Courses', '/courses/'], [name]] : [[name]]))}
  <section class="wrap flush">
    <form class="filters">
      <label>Keyword<input type="search" name="q" value="${esc(q)}" placeholder="e.g. cyber"></label>
      <label>Subject<select name="subject"><option value="">All subjects</option>${options(subjects.map((s) => s.name), subject)}</select></label>
      <label>Type<select name="type"><option value="">All types</option>${options(shownTypes, type)}</select></label>
      <button class="button">Search</button>
    </form>
    <p role="status">${list.length} course${list.length === 1 ? '' : 's'} found</p>
    ${list.length ? `<ul class="results">${list.map(courseItem).join('')}</ul>` : '<p>No course matches. Try a shorter keyword or another subject.</p>'}
  </section>
  ${level ? '' : `<section class="wrap" id="subjects"><h2>Browse by subject</h2>${subjectGrid()}</section>`}`);
}

export function course(c) {
  const official = `/courses/${c.level}/${c.slug}/`;
  const info = SUBJECTS[c.subject];
  const route = {
    'Foundation year': 'This version adds a preparatory year, so it normally takes four years full time. It suits people without the usual qualifications, or who are returning to study. After that first year, you join the same course as other students.',
    'Top-up': 'This is the final year of a degree (Level 6). It is for people who already hold a foundation degree, a Higher National Diploma or an equivalent qualification, and want a full honours degree.',
    Undergraduate: 'This is a full first degree. You start with the foundations of the subject, then take on more independent and specialised work each year.',
    Postgraduate: 'This is an advanced course for people who want to specialise, move up or change direction. Expect more independent work and closer links with professional practice.',
  }[c.type];
  const related = relatedCourses(c);
  return layout(`${c.title} ${c.award}`, `<section class="banner course">${background(info.photo)}<div class="wrap"><h1>${esc(c.title)}</h1><p>${esc(c.award)}</p></div></section>
  ${crumbs(['Courses', '/courses/'], [c.title])}
  <div class="wrap flush columns"><div>
    <h2>Why study this subject?</h2><p class="lead">${info.intro}</p><p>${info.learn}</p>
    <h2>How this route works</h2><p>${route}</p>
    <h2>What this field covers</h2><ul class="topics">${topicsFor(c.title).map((t) => `<li>${t}</li>`).join('')}</ul>
    <p class="source">Typical topics in this field, not the official module list. ${out(official, 'See the official modules')}.</p>
    <h2>Where it can take you</h2><p>${info.careers}</p>
    <h2>At London Met</h2><p>${info.fact}</p>
    <p><a href="/job-market/${c.slug}/">See this course in the Job Market</a></p>
    <h2>Fees and entry requirements</h2><p>These change with the start date and your situation, so this concept doesn't copy them. ${out(official, 'Check them on the official course page')}.</p>
    <h2>How to apply</h2><p>Compare your options, visit the campus, then apply through the University. <a href="/applying/">See the steps</a>.</p>
  </div><aside class="facts"><h2>Key information</h2><dl><div><dt>Course type</dt><dd>${c.type}</dd></div><div><dt>Award</dt><dd>${esc(c.award)}</dd></div><div><dt>Subject</dt><dd><a href="${subjectUrl(c.subject)}">${c.subject}</a></dd></div></dl>
    ${out(official, 'Apply on the official site', 'button')}
    <button class="save" data-save="${url(c)}" data-title="${esc(`${c.title} - ${c.award}`)}">Add to my prospectus</button></aside></div>
  ${related.length ? `<section class="wrap"><h2>You may also like</h2><div class="grid">${related.map((r) => tile(url(r), esc(r.title), esc(r.award))).join('')}</div></section>` : ''}`);
}

export function subject(name) {
  const info = SUBJECTS[name];
  const list = searchCourses({ subject: name });
  return layout(name, `${banner(name, info.intro, info.photo)}${crumbs(['Courses', '/courses/'], [name])}
  <section class="wrap flush columns"><div><h2>What you will learn</h2><p>${info.learn}</p><h2>Where it can take you</h2><p>${info.careers}</p></div>
    <aside class="facts"><h2>At London Met</h2><p>${info.fact}</p><a class="button" href="/open-days/">Come and visit</a></aside></section>
  <section class="wrap flush"><h2>Courses</h2><ul class="results">${list.map(courseItem).join('')}</ul></section>`);
}
export const about = () => layout('About', `${banner('About', 'A London university built around its students.', 'graduate')}${crumbs(['About'])}
  ${split('tower', 'Who we are', `<p class="lead">London Met brings together students of many ages, backgrounds and nationalities.</p><p>Its history in education goes back to 1848. Its teaching now covers technology, business, science, law, design, education and more, and its buildings on Holloway Road mix brick, glass and steel.</p>`)}
  ${split('rocket', 'Open to the community', `<p>The University is also part of its neighbourhood. Its sports facilities and libraries serve more than students, public talks are held through the year, and spaces can be hired for events.</p><p>Companies can meet students, support projects and recruit.</p>${out('/about/', 'More on the official site')}`)}
  ${reasons}<section class="wrap"><h2>Explore our subjects</h2>${subjectGrid()}</section>`);
export const news = () => layout('News', `${banner('News', 'Stories from students, staff and campus.', 'rocket')}${crumbs(['News'])}<section class="wrap flush"><div class="grid">${NEWS.map(newsCard).join('')}</div><p class="source">Short summaries written for this concept, based on headlines from the official site.</p></section>`);
export const openDays = () => layout('Open days', `${banner('Open days', 'Get a feel for the University before you decide.', 'glass')}${crumbs(['Open days'])}
  ${split('graduate', 'Come and see for yourself', `<p class="lead">A website can only tell you so much.</p><p>An open day lets you walk through the buildings, talk to current students and ask the questions that matter to you. There are events for undergraduates and postgraduates, and campus tours led by student ambassadors.</p><p>Live abroad? The University also meets future students at events in other countries.</p>`)}
  <section class="wrap flush"><h2>What to expect</h2><div class="grid"><div class="tile dark"><h3>Meet the tutors</h3><p>Ask about modules, projects and assessment.</p></div><div class="tile dark"><h3>Tour the campus</h3><p>See the labs, studios and study spaces.</p></div><div class="tile dark"><h3>Get advice</h3><p>Talk through applications and funding.</p></div></div><p>${out('/events/', 'See dates and book', 'button')}</p></section>`);
export const applying = () => layout('How to apply', `${banner('How to apply', 'Four steps to your place.', 'glass')}${crumbs(['How to apply'])}
  <section class="wrap flush"><ol class="steps"><li><h2>Choose</h2><p>Find a course and add it to <a href="/prospectus/">your prospectus</a>.</p></li><li><h2>Check</h2><p>Read its fees and entry requirements on the official course page.</p></li><li><h2>Visit</h2><p>Come to an <a href="/open-days/">open day</a> or ask the team your questions.</p></li><li><h2>Apply</h2><p>The right route depends on your course and where you live.</p></li></ol>
  <h2>Your situation</h2><div class="grid">
    <div class="card"><h3>Mature students</h3><p>If you are 21 or over, your work and life experience are part of your application.</p></div>
    <div class="card"><h3>Transferring</h3><p>Already at another university? You may be able to continue your studies here.</p></div>
    <div class="card"><h3>From outside the UK</h3><p>Check the visa, language and qualification rules early, as they take time.</p></div>
    <div class="card"><h3>Previous learning</h3><p>Past courses or relevant experience can sometimes count towards your degree.</p></div>
    <div class="card"><h3>Art and design</h3><p>Prepare a portfolio. Some courses also hold an interview.</p></div>
    <div class="card"><h3>Paying for it</h3><p>Fees, loans and bursaries depend on your status. <a href="/funding/">Read about funding</a>.</p></div>
  </div><p>${out('/applying/', 'Apply on the official site', 'button')}</p></section>`);
export const contact = () => layout('Contact us', `${banner('Contact us', 'Choose the way that suits you.', 'rocket')}${crumbs(['Contact us'])}
  <section class="wrap flush"><div class="grid"><div class="tile dark"><h3>Switchboard</h3><p><a href="tel:+442074230000">+44 (0)20 7423 0000</a><br>Monday to Friday, 9am to 5pm</p></div><div class="tile dark"><h3>Course enquiries</h3><p>${out('/contact-us/', 'Email, live chat or call back')}</p></div></div><p class="source">This concept has no contact form, so it never collects personal data.</p></section>`);
export const funding = () => layout('Funding your studies', `${banner('Funding your studies', 'Know the cost, then find the help.', 'finance')}${crumbs(['Funding your studies'])}
  <section class="wrap flush columns"><div><h2>What you pay</h2><p class="lead">Your fee depends on where you are from and whether you study full time or part time.</p><p>Each official course page shows the current fee for its start dates. Check your fee status with the University, because nationality is not the only thing that counts.</p>
    <h2>What can help</h2><p>Loans, grants, bursaries, scholarships and fee reductions exist for different situations. Some must be requested well before the course starts.</p>
    <h2>Plan the rest</h2><p>Add rent, transport, food and equipment to your budget. In London, these can cost more than you expect.</p></div>
    <aside class="facts"><h2>Talk to an adviser</h2><p>You can ask the University's advisers for help with funding, even before you apply.</p>${out('/applying/funding-your-studies/', 'Official funding advice', 'button')}</aside></section>`);
export const accommodation = () => layout('Accommodation', `${banner('Accommodation', 'Finding somewhere to live in London.', 'skyline')}${crumbs(['Accommodation'])}
  <section class="wrap flush columns"><div><h2>Your options</h2><p class="lead">The University does not own halls of residence, so you book directly with a provider.</p><p>Most students choose a private hall, a shared flat or a room with a host family. A hall is simpler for a first year, while sharing is often cheaper.</p>
    <h2>Before you sign</h2><p>Visit if you can, read the contract, and check which bills are included. Never send money for a room before you have verified that it and the landlord are real.</p></div>
    <aside class="facts"><h2>Get advice</h2><p>The accommodation team can guide you. For 2026-27, the University also works with the booking platform Amber Student.</p>${out('/services-and-facilities/accommodation/', 'Official housing advice', 'button')}</aside></section>`);
export const credits = () => layout('Photo credits', `${banner('Photo credits', 'Free-licence photos from Wikimedia Commons.', 'skyline')}${crumbs(['Photo credits'])}
  <section class="wrap flush"><p>Photos are resized, cropped by the layout and darkened behind text. Except for the campus photos, they do not show the University.</p><ul class="results">${Object.values(PHOTOS).map(([file, author, [licence, link], text]) => `<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}">${esc(text)}</a><span class="meta">${esc(author)} · <a href="${link}">${licence}</a></span></li>`).join('')}</ul></section>`);
export const prospectus = () => layout('My Prospectus', `${banner('My Prospectus', 'The courses you have saved, kept in this browser only.', 'skyline')}${crumbs(['My Prospectus'])}<section class="wrap flush"><ul class="results" data-prospectus></ul><p data-empty>You haven't saved any courses yet. <a href="/courses/">Browse courses</a></p></section>`);
export const notFound = () => layout('Page not found', `${banner('Page not found', 'This page does not exist in the concept.')}<section class="wrap"><a class="button" href="/">Back to home</a></section>`);
