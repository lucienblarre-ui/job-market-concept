// Photos and texts. Texts are original, written from facts read on londonmet.ac.uk (December 2026).

// Free-licence photos from Wikimedia Commons: [file, author, licence, description]
const BY_SA_4 = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'];
const BY_SA_3 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'];
const BY_SA_2 = ['CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'];
const BY_2 = ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'];
const CC0 = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'];
export const PHOTOS = {
  tower: ['London Metropolitan University, Holloway Road.jpg', 'Jwslubbock', BY_SA_4, 'University tower and Graduate Centre on Holloway Road'],
  rocket: ['London Metropolitan University, Rocket Complex, Holloway Road.jpg', 'Jwslubbock', BY_SA_4, 'Brick building with a clock tower on Holloway Road'],
  glass: ['London Met Holloway Road Jan 2020.jpg', 'Philafrenzy', BY_SA_4, 'Glass-fronted University building'],
  graduate: ['London Metropolitan University on Holloway Road - geograph.org.uk - 6280191.jpg', 'David Howard', BY_SA_2, 'Angular metal Graduate Centre'],
  skyline: ['20110607 London 132.JPG', 'Mark Ahsmann', BY_SA_3, 'View over London'],
  technology: ['CERN Computer Center 02.jpg', 'SimonWaldherr', BY_SA_4, 'Rows of servers in a data centre'],
  business: ['Business people discussing in the cafe (44876336845).jpg', 'Rawpixel Ltd', BY_2, 'Two people taking notes in a meeting'],
  finance: ['Canary Wharf Isle of Dogs from River Thames London England 02.jpg', 'Acabashi', BY_SA_4, 'Towers of Canary Wharf'],
  architecture: ['Architectural Model (4240901895).jpg', 'THOR', BY_2, 'Architectural model of a building'],
  science: ['A laboratory.jpg', 'Murat Kizaibek', BY_SA_4, 'Laboratory bench with glassware'],
  health: ['A woven basket filled with an assortment of colorful vegetables.jpg', 'Shixart1985', BY_2, 'Basket of peppers'],
  law: ['Royal Courts of Justice FotoThalerTamas.jpg', 'Thaler Tamas', BY_SA_4, 'Royal Courts of Justice in London'],
  art: ['A sewing studio at CBCC and CIHE.jpg', 'Peachyeung316', BY_SA_4, 'Sewing studio'],
  education: ['20230709 English classroom in school.jpg', 'Orgio89', CC0, 'Empty classroom'],
};

// facts: true of the University. learn / careers: general to the subject.
export const SUBJECTS = {
  'Technology and computing': { slug: 'technology-and-computing', photo: 'technology',
    intro: 'London runs on technology, and its employers need people who can build, connect and protect it.',
    learn: 'You will write code, design networks, work with data and learn how attackers think. Projects matter as much as theory, because employers want to see what you can do.',
    careers: 'Graduates in this field move into software, networks, support, data and cyber security, and later into management.',
    fact: 'The University has its own Cyber Security Research Centre, whose members include Cisco and Oracle. Many computing courses are professionally accredited.' },
  'Business and management': { slug: 'business-and-management', photo: 'business',
    intro: 'Learn how organisations work, and how to make them work better.',
    learn: 'You will study people, money, marketing and strategy, then apply them to real situations. Teamwork and clear communication run through every topic.',
    careers: 'Typical paths include management, marketing, human resources, logistics, aviation and running your own company.',
    fact: 'Management degrees here are accredited by the Chartered Management Institute.' },
  'Finance': { slug: 'finance', photo: 'finance',
    intro: 'Study a short journey away from one of the major financial centres of the world.',
    learn: 'You will read accounts, analyse markets and understand risk. You will also learn to explain numbers to people who are not specialists.',
    careers: 'Graduates in this field work in accountancy, banking, audit, insurance, analysis and public finance.',
    fact: 'Several courses line up with professional bodies and can exempt you from some of their exams.' },
  'Architecture and interior design': { slug: 'architecture-and-interior-design', photo: 'architecture',
    intro: 'Shape the places where people live, work and meet.',
    learn: 'You will draw, model and test ideas, from a single room to a whole neighbourhood. Materials, structure, cost and sustainability all influence the final design.',
    careers: 'Paths include architecture, interiors, building surveying, construction management and furniture design.',
    fact: 'The undergraduate Architecture degree gives exemption from RIBA Part 1, the first step towards becoming an architect.' },
  'Science': { slug: 'science', photo: 'science',
    intro: 'Ask careful questions, then find the answers at the bench.',
    learn: 'You will plan experiments, handle samples and interpret results. Practical work builds the accuracy and patience that laboratories expect.',
    careers: 'Graduates in this field work in hospitals, pharmaceuticals, food, research and public health.',
    fact: 'Teaching takes place in a £30 million Science Centre with a 280-workstation laboratory.' },
  'Health': { slug: 'health', photo: 'health',
    intro: 'Help people and communities to live healthier lives.',
    learn: 'You will combine science with human skills: assessing needs, listening, and turning evidence into advice that people can follow.',
    careers: 'Paths include dietetics, nutrition, counselling, public health, charities and research. Some roles require professional registration.',
    fact: 'Health courses cover individual care as well as the wellbeing of whole communities.' },
  'Law and criminal justice': { slug: 'law-and-criminal-justice', photo: 'law',
    intro: 'Understand rules, rights and what happens when they are broken.',
    learn: 'You will analyse cases, weigh evidence and build arguments. You will also look at the causes of crime and its effect on victims and society.',
    careers: 'Graduates in this field work in law, policing, probation, government, charities and international organisations.',
    fact: 'Students can practise in a mock courtroom with a dock, a witness box and a public gallery. Mayor Sadiq Khan is a Law graduate of the University.' },
  'Art, design and media': { slug: 'art-design-and-media', photo: 'art',
    intro: 'Turn ideas into work that people can see, wear, watch or use.',
    learn: 'You will experiment, make, review and start again. Along the way you will build a portfolio and learn to present your work with confidence.',
    careers: 'Paths include fashion, photography, film, publishing, digital media, furniture and freelance practice.',
    fact: 'Facilities include wood, metal and ceramics workshops, textile studios and letterpress printing.' },
  'Teaching and education': { slug: 'teaching-and-education', photo: 'education',
    intro: 'Give children and adults the chance to learn well.',
    learn: 'You will explore how people develop, why schools work the way they do, and how to support learners with different needs.',
    careers: 'Paths include nurseries, schools, family support, language teaching and education policy. Teaching in many schools requires further training.',
    fact: 'Graduates can move on to PGCE courses that lead to Qualified Teacher Status.' },
};

// Typical topics in each field. These are NOT the official module lists.
export const TOPICS = Object.fromEntries(`
Artificial Intelligence: machine learning, programming, data preparation, AI ethics
Business Computer Systems: databases, business analysis, web systems, IT projects
Computer Networking and Cloud Security: routing and switching, cloud platforms, firewalls, system administration
Computer Networking and Cyber Security: routing and switching, servers, network defence, incident response
Computer Science: algorithms, software development, databases, operating systems
Computer Systems Engineering and Robotics: electronics, embedded programming, sensors, control systems
Computing: programming, web development, databases, project work
Cyber Security and Forensic Computing: ethical hacking, evidence recovery, network security, cyber law
Data Science: statistics, Python programming, visualisation, machine learning
Digital Forensics and Cyber Security: evidence recovery, malware analysis, network defence, reporting
Electronic Engineering and Internet of Things: circuits, sensors, wireless networks, embedded systems
Airline, Airport and Aviation Management: airport operations, airline economics, safety, customer service
Business Management: marketing, finance, strategy, managing people
Business Management and Marketing: consumer behaviour, branding, digital campaigns, strategy
Business Management with Law: contracts, company law, strategy, employment rules
Accounting and Finance: financial reporting, tax, audit, management accounting
Banking and Finance: financial markets, investment, risk, banking regulation
Economics: macroeconomics, behavioural economics, statistics, public policy
Architecture: design studio, drawing, building technology, history of cities
Architectural Technology: building materials, digital modelling, regulations, energy performance
Building Surveying: building defects, conservation, contracts, inspections
Construction Management: site planning, costs, health and safety, contracts
Biochemistry: proteins, metabolism, molecular biology, laboratory methods
Biological Science: genetics, cells, microbiology, ecology
Biomedical Science: disease, immunology, blood science, laboratory diagnosis
Chemistry: organic chemistry, analysis, materials, laboratory safety
Dietetics: clinical nutrition, physiology, patient communication, public health
Dietetics and Nutrition: clinical nutrition, food science, physiology, patient communication
Criminology: causes of crime, policing, prisons, victims
Criminology and Law: criminal law, evidence, justice policy, human rights
Criminology and Policing: investigation, community policing, ethics, crime prevention
Criminology and Psychology: offender behaviour, research methods, mental health, rehabilitation
Digital Media: video, web design, storytelling, social platforms
Fashion: pattern cutting, garment construction, textiles, collections
Fashion Photography: lighting, styling, editing, building a portfolio
Creative Writing and English Literature: fiction, poetry, criticism, editing
Early Childhood Studies: child development, play, safeguarding, working with families
Education: how people learn, inclusion, policy, sociology of schools
Applied Cyber Security and Cloud Technology: cloud platforms, threat detection, access control, automation
Cryptography: encryption, number theory, secure protocols, security analysis
Cyber Security: risk management, penetration testing, network defence, governance
Data Analytics: statistics, databases, visualisation, predictive models
Airline and Airport Corporate Management: aviation strategy, finance, regulation, leadership
Global Human Resource Management: recruitment, employment relations, culture, leadership
International Business Management: global strategy, trade, cross-cultural teams, finance
Logistics and Supply Chain Management: transport, warehousing, purchasing, sustainability
Economics and Data Analytics: econometrics, forecasting, data tools, policy
International Accounting and Finance: international standards, corporate finance, audit, governance
International Banking and Finance: global markets, investment, risk, regulation
Architecture RIBA 2: advanced design studio, theory, technology, professional practice
Construction Project Management: planning, procurement, risk, leadership
Interior Design: space planning, materials, lighting, client projects
Blood Science: haematology, transfusion, immunology, diagnostic methods
Cancer Immunotherapy: tumour biology, immune response, treatment design, clinical trials
Food Science: food chemistry, safety, processing, product development
Addiction and Mental Health: dependence, assessment, treatment approaches, social policy
Counselling and Psychotherapy: therapeutic relationships, theory, ethics, supervised practice
Human Nutrition: metabolism, diet assessment, public health, research methods
Graduate Diploma in Law: contract law, criminal law, land law, legal research
Human Rights and International Conflict: international law, humanitarian action, peacebuilding, advocacy
Documentary Film Production: research, interviewing, camera work, editing
Filmmaking: scriptwriting, directing, sound, editing
Furniture Design: materials, workshop skills, prototyping, production
English Language Teaching: lesson planning, linguistics, assessment, classroom practice
`.trim().split('\n').map((line) => {
  const at = line.indexOf(': ');
  return [line.slice(0, at), line.slice(at + 2).split(', ')];
}));
export const topicsFor = (title) => TOPICS[title.replace(/ \((top.up|including foundation year)\)$/i, '')];
