import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { getCourse, getCourseBySlug } from './db.js';
import * as pages from './pages.js';
import { SUBJECTS } from './content.js';
import { jobMarket, jobMarketCourse } from './jobmarket-pages.js';

const FILES = { '/style.css': 'text/css', '/app.js': 'text/javascript', '/jobmarket-client.js': 'text/javascript', '/jobmarket-search.js': 'text/javascript' };
const ROUTES = {
  '/': pages.home, '/about/': pages.about, '/news/': pages.news, '/open-days/': pages.openDays,
  '/applying/': pages.applying, '/contact-us/': pages.contact, '/prospectus/': pages.prospectus,
  '/funding/': pages.funding, '/accommodation/': pages.accommodation, '/credits/': pages.credits,
};

for (const [name, { slug }] of Object.entries(SUBJECTS)) ROUTES[`/subjects/${slug}/`] = () => pages.subject(name);

function render(path, query) {
  if (ROUTES[path]) return ROUTES[path]();
  if (path === '/job-market/') return jobMarket(query);
  const market = path.match(/^\/job-market\/([a-z0-9-]+)\/$/);
  if (market) {
    const found = getCourseBySlug(market[1]);
    return found && jobMarketCourse(found);
  }
  const [, level, slug] = path.match(/^\/courses\/(?:(undergraduate|postgraduate)\/(?:([a-z0-9-]+)\/)?)?$/) ?? [null];
  if (slug) {
    const found = getCourse(level, slug);
    return found && pages.course(found);
  }
  if (path.startsWith('/courses/') && (path === '/courses/' || level)) return pages.courses({ ...query, level });
}

export const server = createServer(async (req, res) => {
  const send = (status, type, body, headers = {}) => {
    res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, ...headers });
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  try {
    if (!['GET', 'HEAD'].includes(req.method)) return send(405, 'text/plain', 'Method not allowed');
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    if (FILES[pathname]) return send(200, FILES[pathname], await readFile(new URL(`./public${pathname}`, import.meta.url)));
    const html = render(pathname, Object.fromEntries(searchParams));
    return html ? send(200, 'text/html', html) : send(404, 'text/html', pages.notFound());
  } catch (error) {
    console.error(error);
    send(500, 'text/plain', 'Server error');
  }
});

if (import.meta.main) {
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '127.0.0.1', () => console.log(`Site: http://localhost:${port}`));
}
