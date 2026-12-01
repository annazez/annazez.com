/**
 * English texts. `cs.ts` has the same keys.
 * A text has ordinary spaces only: `src/lib/typeset.ts` adds the non-breaking spaces.
 * `%name` in a text is a place for a value that the page or its script puts in.
 */
import type { LineId } from '../data/lines.ts';
import type { Kind, StopId } from '../data/stops.ts';

interface LineText {
  name: string;
  /** What the owner can do in this field. */
  skills: readonly string[];
}

interface StopText {
  /** The role, or the name of the thing. */
  title: string;
  /** Where: the organisation, the project or the town. */
  place: string;
  /** Two or three sentences for a reader who opens the stop. */
  text: string;
  skills: readonly string[];
}

export const en = {
  meta: {
    title: 'Anna Zezulka: full-stack developer and psychology student',
    description:
      'Anna Zezulka and her work as a map: IT, psychology and research, ecology, inclusion, communication and entrepreneurship. Each job, project and course is a stop.',
  },

  sign: {
    lead: 'Full-stack developer and psychology student from Ostrava. I connect an understanding of people with software, research and communication.',
    offer: 'I am open to new projects and collaboration. Write to me.',
    skip: 'Skip to the map',
    language: 'Language',
  },

  contact: {
    linkedin: 'LinkedIn profile',
  },

  map: {
    title: 'The map of my work',
    intro: 'Each line is one field of my work. Select a line to see only its stops and my skills in that field.',
    pick: 'Show only these lines',
    today: 'Today, %date. Active stops: %running of %total.',
    since: 'since %year',
    lines: 'Lines',
    stops: 'Stops',
    skills: 'Skills',
    state: { running: 'active', done: 'finished', planned: 'planned' },
    key: {
      title: 'What the marks mean',
      running: 'active',
      share: 'active, with an end: the dark part is the time that has passed',
      done: 'finished',
      shared: 'a stop on two or more lines connects them',
    },
  },

  kinds: {
    work: 'Work',
    volunteering: 'Volunteering',
    project: 'Project',
    study: 'Study',
    programme: 'Programme',
    award: 'Award',
  } satisfies Record<Kind, string>,

  lines: {
    inclusion: {
      name: 'Inclusion and diversity',
      skills: [
        'Diversity and inclusion mentoring',
        'Human rights education',
        'Accessibility',
        'Support of international students',
        'Personal assistance',
      ],
    },
    communication: {
      name: 'Communication',
      skills: [
        'PR and communication strategy',
        'Social media',
        'Content and graphics (Canva)',
        'Photography and short video',
        'Newsletters',
        'Event organisation',
        'Meta Business Suite',
        'Google Ads',
      ],
    },
    ecology: {
      name: 'Ecology',
      skills: ['Climate education', 'Climate Fresk facilitation', 'Climate communication'],
    },
    it: {
      name: 'IT',
      skills: [
        'TypeScript',
        'JavaScript',
        'React',
        'Next.js',
        'Astro',
        'React Native',
        'SQL and PostgreSQL',
        'Accessibility (WCAG)',
        'Privacy by design',
        'Automated tests',
        'Linux',
      ],
    },
    psychology: {
      name: 'Psychology and research',
      skills: [
        'Research data management',
        'REDCap',
        'R',
        'Recruitment and coordination of participants',
        'Research methods and statistics',
      ],
    },
    business: {
      name: 'Entrepreneurship',
      skills: ['Project management', 'Product management', 'Team leadership', 'Pitching', 'Self-employment'],
    },
  } satisfies Record<LineId, LineText>,

  stops: {
    digiwell: {
      title: 'Research data manager',
      place: 'DigiWELL, University of Ostrava',
      text: 'DigiWELL studies how digital technologies relate to physical, mental and social well-being. I am responsible for the management of its research data. I also work on a return grant (OP JAK) at the same department.',
      skills: ['Research data management', 'Data privacy', 'REDCap', 'R'],
    },
    fajnovka: {
      title: 'Fajnovka',
      place: 'MSIC LabZero, a team of three',
      text: 'A proposal of a loyalty programme for public transport in Ostrava. I built its open-source pitch deck and manual. The trams on the first slide are as full as the real vehicles at that minute.',
      skills: ['Astro', 'TypeScript', 'Cloudflare Workers', 'Automated tests', 'Pitching'],
    },
    climateFresk: {
      title: 'Climate Fresk facilitator',
      place: 'Climate Fresk',
      text: 'I lead workshops where people map the causes and the effects of climate change with cards based on the IPCC reports.',
      skills: ['Facilitation', 'Climate education'],
    },
    bizou: {
      title: 'Podnikej s BizOU',
      place: 'University of Ostrava',
      text: 'A programme for student entrepreneurs, with workshops and mentoring on strategy, market entry, marketing, finance and law.',
      skills: ['Entrepreneurship'],
    },
    neomentor: {
      title: 'Diversity and inclusion mentor',
      place: 'NEOmentor, Bielefeld University, Germany',
      text: 'An Erasmus+ programme of the NEOLAiA university alliance trained me as a mentor for diversity and inclusion. With the team of my university I designed One Message Away, a pilot of peer mentoring for students with invisible barriers.',
      skills: ['Mentoring', 'Diversity and inclusion'],
    },
    impactHub: {
      title: 'Local marketing specialist',
      place: 'Impact Hub Ostrava',
      text: 'I promoted the events and the community of the hub: posts, graphics, the newsletter and the events on the website.',
      skills: ['Content strategy', 'Social media', 'Newsletter', 'Graphics'],
    },
    youthExchange: {
      title: 'Erasmus+ Youth Exchange IMPACT',
      place: 'Cornus, France',
      text: 'One week of an international youth exchange on inclusion, diversity, equal rights and active citizenship.',
      skills: ['Teamwork'],
    },
    summaBac: {
      title: 'Best Business Idea award',
      place: 'SUMMA BAC, University of Salerno, Italy',
      text: 'I led an international team at the Summer Academy of Entrepreneurship, an Erasmus+ programme. Our concept for a real company won the award for the best business idea, and I gave the final pitch in English.',
      skills: ['Team leadership', 'Pitching'],
    },
    runshift: {
      title: 'Research cohort coordinator',
      place: 'RUNSHIFT, University of Ostrava and Charles University',
      text: 'RUNSHIFT is a long-term study of running injuries. I recruit the participants and coordinate the cohort. I also build the web app that plans the shifts of the lab technicians.',
      skills: ['Participant recruitment', 'Coordination', 'Behavioural research', 'Web development'],
    },
    freelance: {
      title: 'Freelance full-stack developer',
      place: 'Self-employed',
      text: 'I design, build and run websites and web apps for non-profits and small organisations, from the data model to deployment. Privacy and accessibility come first.',
      skills: ['TypeScript', 'React', 'Next.js', 'PostgreSQL', 'Astro', 'Accessibility (WCAG)'],
    },
    telperion: {
      title: 'Head of PR and web developer',
      place: 'Telperion, a climate NGO',
      text: 'I lead the PR, the marketing and the PR team: strategy, brand kit, posts, graphics and short videos. I also built the website and I run it. I sit on the board of the NGO.',
      skills: ['PR strategy', 'Social media', 'Content and graphics', 'Short video', 'Team leadership', 'Astro'],
    },
    workSkills: {
      title: 'Transferable work skills',
      place: 'Faculty of Social Studies, University of Ostrava',
      text: 'A lifelong learning course of 208 hours: teamwork, self-management, problem solving, project management, entrepreneurship, presentation and negotiation.',
      skills: ['Project management', 'Teamwork', 'Negotiation'],
    },
    lumi: {
      title: 'Co-founder and developer of Lumi',
      place: 'Lumi, an app in development',
      text: 'Lumi is a Czech app for the mental well-being of students. I lead the project and build the app myself, with a focus on privacy and encrypted data.',
      skills: ['React Native', 'TypeScript', 'Product management', 'Privacy by design'],
    },
    buddy: {
      title: 'Buddy for international students',
      place: 'University of Ostrava',
      text: 'I help incoming students with orientation, offices and student life: four students from Germany and Austria in 2025/26, and five from Spain, Estonia and Germany in 2026/27.',
      skills: ['Peer support'],
    },
    psychology: {
      title: 'Bachelor’s degree in psychology',
      place: 'Faculty of Arts, University of Ostrava',
      text: 'Three years of theoretical and applied psychology, with research methods, statistics and placements in social and health care.',
      skills: ['Research methods', 'Statistics', 'Psychodiagnostics'],
    },
    assistance: {
      title: 'Personal assistant',
      place: 'Social services, Ostrava',
      text: 'I supported a university student who uses a wheelchair: transport, the organisation of classes and advocacy.',
      skills: ['Personal assistance', 'Advocacy'],
    },
    itnetwork: {
      title: 'Requalification course in web applications',
      place: 'ITnetwork',
      text: 'An accredited requalification course on the development of web applications with React.',
      skills: ['React', 'JavaScript'],
    },
    amnesty: {
      title: 'Group coordinator',
      place: 'Amnesty International, Ostrava',
      text: 'I lead the local volunteer group: events and training on human rights, petitions, community outreach and translations.',
      skills: ['Human rights education', 'Event organisation', 'Community outreach'],
    },
    schoolMedia: {
      title: 'Social media manager',
      place: 'Secondary School of Teleinformatics, Ostrava',
      text: 'I ran the Instagram and the Facebook of the school, and I made content and events for students and applicants.',
      skills: ['Instagram', 'Facebook', 'Content'],
    },
    oracle: {
      title: 'Database Foundations',
      place: 'Oracle Academy',
      text: 'A certificate of Oracle Academy on the foundations of databases and SQL.',
      skills: ['SQL'],
    },
    k2: {
      title: 'Web development course and placement',
      place: 'K2',
      text: 'An after-school course on web applications, and then a placement of two weeks in which I built web applications for the company.',
      skills: ['Web applications'],
    },
    secondarySchool: {
      title: 'Information technology',
      place: 'Secondary School of Teleinformatics, Ostrava',
      text: 'Four years of information technology, with the maturita exam at the end.',
      skills: [],
    },
  } satisfies Record<StopId, StopText>,

  foot: {
    business:
      '%name, business ID (IČO) %id, registered office %office, Czech Republic. Entered in the Trade Licensing Register (%register).',
    privacy: 'The site sets no cookies and loads nothing from other sites.',
    source: 'Source code',
  },

  missing: {
    title: 'This stop is not on the map',
    text: 'The address has no page.',
    back: 'Back to the map',
  },
} as const;
