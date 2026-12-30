# How the project works

A plain explanation for someone who has never seen the code. To run the site, see [README.md](README.md).

## The idea

Students choose a course, but it is hard to see what happens after it. The Job Market tab brings together public figures that normally sit on separate government websites: what graduates do, what they earn, and how many jobs are open in the field.

## The big picture

```text
Official websites                 This project                              Visitor

Discover Uni  ─┐
ONS           ─┼─> import tool ─> jobmarket.json ─> server.js ─> HTML page ─> browser
Dept Education─┤   (run by hand)  (saved copy)      (builds the page)
OfS           ─┘
```

There are two separate moments:

1. **Collecting the data.** Someone runs the import tool. It reads the official websites and saves the figures in one file.
2. **Showing the data.** When a visitor opens a page, the server reads that saved copy. It does not contact the official websites.

## What happens when someone opens a course

1. The browser asks for an address such as `/job-market/computer-science---bsc-hons/`.
2. `server.js` receives the request and chooses the right page.
3. `db.js` finds the course in the database.
4. `jobmarket.js` adds the official figures, calculates the score and picks the pay figures.
5. `jobmarket-pages.js` puts everything into an HTML page and the server sends it.
6. In the browser, `public/jobmarket-client.js` draws the chart and makes the buttons work.

## Languages and tools, and why

| Tool | What it does here | Why |
|---|---|---|
| **HTML** | The content of the pages | Every website uses it |
| **CSS** | Colours, layout, phone version | Every website uses it |
| **JavaScript** (browser) | Chart, suggestions, buttons | It is the language browsers run |
| **JavaScript** (server, with Node.js) | Receives requests and builds pages | One language for the whole project, so less to learn and maintain |
| **SQL** (SQLite) | Stores and searches the 100 courses | A real database, already built into Node.js, with nothing to install |
| **JSON** | Stores the official figures | A simple text format that people and programs can both read |

**Why no framework such as React?** The site is small. Without one, there is nothing to install and every line can be read and explained. A larger site with many developers would probably benefit from one.

**Why no PHP?** PHP could do the same job as Node.js. It would add a second language, because the browser still needs JavaScript.

**Is there any AI in the site?** No. The score is a fixed formula and the summary shows official figures.

## Where the figures come from

| Source | What it gives | Covers |
|---|---|---|
| [Discover Uni](https://discoveruni.gov.uk/) | Work, study and salary 15 months after the course | London Met graduates, undergraduate courses |
| [Office for National Statistics (ONS)](https://www.ons.gov.uk/) | Number of job vacancies each month | The whole UK, by industry |
| [Department for Education (LEO)](https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-outcomes-leo) | Pay 1, 5 and 10 years after graduation, and number of graduates | Graduates of universities in England, by broad subject |
| [Office for Students](https://www.officeforstudents.org.uk/data-and-analysis/student-outcomes-data/) | Share of students who complete their degree | London Met students, by broad subject |
| [London Met website](https://www.londonmet.ac.uk/) | Course names, and each course's Discover Uni code | This selection of 100 courses |
| [Wikimedia Commons](https://commons.wikimedia.org/) | Photos | Free licences, listed on `/credits/` |

## How the sources are connected to the site

The tool is `tools/import-jobmarket.js`. Each source gives its data in a different format:

- **Discover Uni:** the tool opens the course page on the London Met website, finds its Discover Uni code, then opens the matching Discover Uni page and picks out the figures from the text. This is called *web scraping*. If Discover Uni changes its page design, this part must be updated.
- **ONS:** each industry has an address that returns its figures as JSON, so the tool reads them directly.
- **Department for Education:** the figures are published as a CSV file, which is a simple table. The tool reads it and keeps the latest tax year.
- **Office for Students:** the figures are in a large archive with one file per university. The tool reads only London Met's file. The archive's address changes with each yearly release, so it must be updated in the tool.

The tool tries again when a page arrives incomplete. If too much is missing, it stops and keeps the previous file.

**Linking a course to an industry and a pay category** is a choice made for this project. For example, Computer Science is linked to "Information and communication" for vacancies and "Computing" for pay. These links are written in `jobmarket.js`.

## What the graduate figures mean

The survey asks graduates what they are doing 15 months after the course:

| Label | Official meaning |
|---|---|
| Working | In any job, in or outside the field studied |
| Studying | In further study, with or without a job |
| Unemployed | Without a job |
| Other | Travelling, caring for someone, retired or doing something else |

The survey does not count how many graduates work in the field they studied. The closest official figure is the share who say they use what they learned in their current work, shown under the bars.

"Complete the degree" counts students who got a qualification, or were still studying, about 4 years after starting. It is therefore slightly higher than the share who already have the degree.

## The employability score

`score = 40% × jobs + 30% × salary + 30% × career`

Each part is turned into points from 0 to 100, on a fixed scale:

| Part | How it is measured | 0 points | 100 points |
|---|---|---|---|
| **Jobs** | Vacancies in the industry ÷ new graduates of the field in one year | 0 per graduate | 4 or more |
| **Salary** | Median pay 1 year after graduating (Junior) | £20,000 or less | £40,000 or more |
| **Career** | Extra yearly pay between Junior and Senior (10 years) | £0 | £20,000 or more |

Example with two bachelor's degrees:

| | Computer Science | Creative Writing and English Literature |
|---|---|---|
| Jobs | 38,000 ÷ 19,035 = 2.0, so 50 points | 14,000 ÷ 11,195 = 1.25, so 31 points |
| Salary | £29,300, so 47 points | £22,300, so 12 points |
| Career | +£17,500, so 88 points | +£12,800, so 64 points |
| **Score** | **60** | **35** |

80 or more is "Strong", 65 to 79 "Good", 50 to 64 "Moderate" and under 50 "Competitive".

The weights, scales and labels were chosen for this project. They are not official. They can be changed in `jobmarket.js` (`WEIGHTS` and `SCALES`). When a figure is missing, no score is shown, because guessing would be misleading. This is the case for one course, the Graduate Diploma in Law.

Each course page also explains its score in one sentence, for example "Many vacancies per graduate, but a low starting salary". It is written by simple rules: a part with 60 points or more is good, under 40 is weak, and in between is average.

**What to keep in mind about this score**

- It describes a field nationally, not the results of London Met. Those are in the Quick summary.
- Courses in the same field and at the same level share a score.
- Vacancies are for everyone, not only graduates, and graduates of other fields apply for them too. This especially helps small fields such as Chemistry, which is compared with a large industry.
- Graduates also work outside the industry linked to their course. Writers, for example, work in publishing, marketing and teaching.
- Graduate numbers are UK students who finished in 2021/22 at universities in England. Vacancies are for the whole UK, in the latest month available.

## Is the website dynamic?

**The pages are dynamic.** The server builds each page when it is requested. Search results, suggestions, the chart and the tabs react to the visitor.

**The figures are not live.** They are a copy saved on 29 December 2026, and they stay the same until someone runs the import tool again. The 1Y, 3Y and 5Y buttons show different parts of the saved history.

The sources are not live either. The ONS publishes vacancies monthly. The Department for Education figures are by tax year, and the graduate results come from yearly surveys. Updating once a month would be enough.

**Why a saved copy?** Pages open faster, the site still works if an official website is down, and those websites are not contacted on every visit.

## Quality and safety

- `site.test.js` contains 13 automated tests. They check every internal link, the search, the score calculation and that every course page opens without missing values.
- What visitors type is treated as text, never as code. This protects the site against two common attacks, SQL injection and cross-site scripting (XSS).
- The site has no accounts and no forms that collect personal data. Saved courses stay in the visitor's browser.

## Limits to know

- The graduate results sometimes come from small groups, for example 25 people for Computer Science.
- Similar courses often share the same official figures.
- Vacancies cover every job in an industry, at every level, not only jobs for new graduates.
- "Junior", "Experienced" and "Senior" mean 1, 5 and 10 years after graduation. They are not job titles.
- This is an unofficial concept. The university's permission is needed before putting it online.
