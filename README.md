# London Met concept: Job Market

> **Unofficial student project.** Not affiliated with or endorsed by London Metropolitan University.

A university website concept with one added idea: a **Job Market** tab. Search a course and see what its graduates do next, using official public data.

[![Demo: searching a course, its score, vacancies chart, graduate outcomes and summary](docs/demo.gif)](docs/demo.mp4)

[Watch the video in better quality](docs/demo.mp4)

## Features

**Job Market**
- Search bar that suggests subjects and courses from the first letter.
- Employability score out of 100, based on jobs per graduate, salary and career progression, with a sentence that explains it.
- "Quick summary" button with the key figures: degree completion, work or study, highly skilled work, median salary.
- Interactive chart of UK job vacancies in the field over 1, 3 and 5 years, always on the same scale.
- Graduate outcomes: what graduates do after 15 months, and pay at Junior, Experienced and Senior level.

**Rest of the site**
- 100 real course titles, with search and filters.
- My Prospectus: save courses in your browser, with no account and no tracking.
- Designed for computers and phones, and for keyboard use.

## Run it

You need [Node.js](https://nodejs.org) 24 or later. There is nothing else to install.

```bash
PORT=3001 node --watch server.js
```

Then open http://localhost:3001. Photos need an internet connection.

Run the tests:

```bash
node --test
```

## Update the data

The figures are a saved copy, collected on 29 December 2026. They do not change on their own. To collect the latest ones (one to two minutes):

```bash
node tools/import-jobmarket.js
```

Everything except the Discover Uni results (a few seconds):

```bash
node tools/import-jobmarket.js --vacancies
```

Then restart the site, unless it was started with `--watch`.

## How it is built

HTML, CSS and JavaScript, with Node.js and SQLite. No framework and no dependencies.

| File | Role |
|---|---|
| `server.js` | Receives requests and picks the page |
| `pages.js`, `jobmarket-pages.js` | HTML templates |
| `db.js` | Course catalogue and search |
| `jobmarket.js` | Employability score and pay by experience |
| `jobmarket.json` | Saved official data |
| `tools/import-jobmarket.js` | Collects that data |
| `content.js` | Texts and photo credits |
| `public/style.css` | Colours and layout |
| `public/app.js` | Menu, home carousel, My Prospectus |
| `public/jobmarket-search.js` | Suggestions while typing |
| `public/jobmarket-client.js` | Chart, summary button and tabs |
| `site.test.js` | Automated tests |

[HOW-IT-WORKS.md](HOW-IT-WORKS.md) explains the project step by step. [GUIDE.md](GUIDE.md) has notes in French.

## Employability score

`score = 40% × jobs per graduate + 30% × salary + 30% × career progression`

Each part is first turned into points from 0 to 100. The weights and scales are choices made for this project, **not an official rating**. [HOW-IT-WORKS.md](HOW-IT-WORKS.md) shows a full example.

## Data and limits

| Source | Used for | Licence |
|---|---|---|
| [Discover Uni](https://discoveruni.gov.uk/) (HESA) | Graduate outcomes, and pay after 15 months | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Office for National Statistics](https://www.ons.gov.uk/) | Vacancies by industry | [OGL v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |
| [Department for Education, LEO](https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-outcomes-leo) | Pay 1, 5 and 10 years after graduation, number of graduates | [OGL v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |
| [Office for Students](https://www.officeforstudents.org.uk/data-and-analysis/student-outcomes-data/) | London Met degree completion | [OGL v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |
| [Wikimedia Commons](https://commons.wikimedia.org/) | Photos | See the `/credits/` page |

- 99 of the 100 courses have a score; the Graduate Diploma in Law has no matching pay data. Discover Uni does not cover postgraduate courses.
- The score describes a field nationally, not London Met itself. Courses in the same field and at the same level share a score.
- Similar courses often share the same official figures, and some samples are small.
- Junior, Experienced and Senior mean 1, 5 and 10 years after graduation. They are this project's labels, for all graduates of a broad field in England, not only London Met.
- Degree completion counts students who got a qualification or were still studying about 4 years after starting.
- Vacancies cover the whole UK industry and all experience levels, not only junior jobs.

The university's name and trademarks belong to London Metropolitan University. Its logo, photos and articles are not used. This repository shares the code for a portfolio. The site itself should not be put online without the university's permission.
