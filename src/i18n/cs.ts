/** Czech texts. The keys are the keys of `en.ts`: the type `Dictionary` makes sure of that. */
import type { Dictionary } from './index.ts';

export const cs: Dictionary = {
  meta: {
    title: 'Anna Zezulka: full-stack vývojářka a studentka psychologie',
    description:
      'Anna Zezulka a její práce jako mapa: IT, psychologie a výzkum, ekologie, inkluze, komunikace a podnikání. Každá práce, projekt a kurz je zastávka.',
  },

  sign: {
    lead: 'Full-stack vývojářka a studentka psychologie z Ostravy. Propojuji porozumění lidem se softwarem, výzkumem a komunikací.',
    offer: 'Jsem otevřená novým projektům a spolupráci. Napište mi.',
    skip: 'Přeskočit na mapu',
    language: 'Jazyk',
  },

  contact: {
    linkedin: 'Profil na LinkedInu',
  },

  map: {
    title: 'Mapa mojí práce',
    intro: 'Každá linka je jeden obor mojí práce. Vyberte linku a uvidíte jen její zastávky a moje dovednosti v oboru.',
    pick: 'Zobrazit jen tyto linky',
    today: 'Dnes, %date. Aktivní zastávky: %running z %total.',
    since: 'od roku %year',
    lines: 'Linky',
    stops: 'Zastávky',
    skills: 'Dovednosti',
    state: { running: 'aktivní', done: 'ukončeno', planned: 'v plánu' },
    key: {
      title: 'Co značky znamenají',
      running: 'aktivní',
      share: 'aktivní, s daným koncem: tmavá část je čas, který už uplynul',
      done: 'ukončeno',
      shared: 'zastávka na dvou a více linkách je propojuje',
    },
  },

  kinds: {
    work: 'Práce',
    volunteering: 'Dobrovolnictví',
    project: 'Projekt',
    study: 'Studium',
    programme: 'Program',
    award: 'Ocenění',
  },

  lines: {
    inclusion: {
      name: 'Inkluze a diverzita',
      skills: [
        'Mentoring diverzity a inkluze',
        'Vzdělávání o lidských právech',
        'Přístupnost',
        'Podpora zahraničních studentů',
        'Osobní asistence',
      ],
    },
    communication: {
      name: 'Komunikace',
      skills: [
        'PR a komunikační strategie',
        'Sociální sítě',
        'Obsah a grafika (Canva)',
        'Fotografie a krátká videa',
        'Newslettery',
        'Organizace akcí',
        'Meta Business Suite',
        'Google Ads',
      ],
    },
    ecology: {
      name: 'Ekologie',
      skills: ['Klimatické vzdělávání', 'Facilitace Climate Fresk', 'Komunikace o klimatu'],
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
        'SQL a PostgreSQL',
        'Přístupnost (WCAG)',
        'Ochrana soukromí už v návrhu',
        'Automatické testy',
        'Linux',
      ],
    },
    psychology: {
      name: 'Psychologie a výzkum',
      skills: ['Řízení výzkumných dat', 'REDCap', 'R', 'Nábor a koordinace účastníků', 'Výzkumné metody a statistika'],
    },
    business: {
      name: 'Podnikání',
      skills: ['Projektové řízení', 'Produktové řízení', 'Vedení týmu', 'Pitchování', 'Práce na volné noze'],
    },
  },

  stops: {
    digiwell: {
      title: 'Manažerka pro řízení výzkumných dat',
      place: 'DigiWELL, Ostravská univerzita',
      text: 'DigiWELL zkoumá, jak digitální technologie souvisejí s tělesnou, duševní a sociální pohodou. Mám na starosti řízení jeho výzkumných dat. Na stejné katedře pracuji také v týmu návratového grantu OP JAK.',
      skills: ['Řízení výzkumných dat', 'Ochrana osobních údajů', 'REDCap', 'R'],
    },
    fajnovka: {
      title: 'Fajnovka',
      place: 'MSIC LabZero, tříčlenný tým',
      text: 'Návrh věrnostního programu MHD pro Ostravu. Postavila jsem k němu open-source prezentaci a manuál. Tramvaje na prvním slajdu jsou stejně plné jako skutečné vozy v tu minutu.',
      skills: ['Astro', 'TypeScript', 'Cloudflare Workers', 'Automatické testy', 'Pitchování'],
    },
    climateFresk: {
      title: 'Facilitátorka Climate Fresk',
      place: 'Climate Fresk',
      text: 'Vedu workshopy, na kterých lidé pomocí karet podle zpráv IPCC skládají příčiny a dopady změny klimatu.',
      skills: ['Facilitace', 'Klimatické vzdělávání'],
    },
    bizou: {
      title: 'Podnikej s BizOU',
      place: 'Ostravská univerzita',
      text: 'Program pro podnikavé studenty s workshopy a mentoringem ke strategii, vstupu na trh, marketingu, financím a právu.',
      skills: ['Podnikavost'],
    },
    neomentor: {
      title: 'Mentorka diverzity a inkluze',
      place: 'NEOmentor, Univerzita v Bielefeldu, Německo',
      text: 'Program Erasmus+ univerzitní aliance NEOLAiA mě vyškolil jako mentorku diverzity a inkluze. S týmem mé univerzity jsem navrhla One Message Away, pilot peer mentoringu pro studenty s neviditelnými bariérami.',
      skills: ['Mentoring', 'Diverzita a inkluze'],
    },
    impactHub: {
      title: 'Local Marketing Specialist',
      place: 'Impact Hub Ostrava',
      text: 'Propagovala jsem akce a komunitu hubu: příspěvky, grafiku, newsletter a události na webu.',
      skills: ['Obsahová strategie', 'Sociální sítě', 'Newsletter', 'Grafika'],
    },
    youthExchange: {
      title: 'Erasmus+ Youth Exchange IMPACT',
      place: 'Cornus, Francie',
      text: 'Týden mezinárodní výměny mládeže o inkluzi, diverzitě, rovnoprávnosti a aktivním občanství.',
      skills: ['Týmová spolupráce'],
    },
    summaBac: {
      title: 'Ocenění Best Business Idea',
      place: 'SUMMA BAC, Univerzita v Salernu, Itálie',
      text: 'Na letní akademii podnikavosti v programu Erasmus+ jsem vedla mezinárodní tým. Náš koncept pro skutečnou firmu získal cenu za nejlepší podnikatelský nápad a finální pitch jsem prezentovala v angličtině.',
      skills: ['Vedení týmu', 'Pitchování'],
    },
    runshift: {
      title: 'Koordinátorka výzkumné kohorty',
      place: 'RUNSHIFT, Ostravská univerzita a Univerzita Karlova',
      text: 'RUNSHIFT je dlouhodobá studie běžeckých zranění. Nabírám účastníky a koordinuji kohortu. Pro tým také vyvíjím webovou aplikaci na plánování směn laborantů.',
      skills: ['Nábor účastníků', 'Koordinace', 'Behaviorální výzkum', 'Vývoj webu'],
    },
    freelance: {
      title: 'Full-stack vývojářka na volné noze',
      place: 'OSVČ',
      text: 'Pro neziskovky a menší organizace navrhuji, vyvíjím a spravuji weby a webové aplikace, od datového modelu po nasazení. Na prvním místě je soukromí a přístupnost.',
      skills: ['TypeScript', 'React', 'Next.js', 'PostgreSQL', 'Astro', 'Přístupnost (WCAG)'],
    },
    telperion: {
      title: 'Vedoucí PR a vývojářka webu',
      place: 'Telperion, klimatická neziskovka',
      text: 'Vedu PR, marketing a PR tým: strategii, brand kit, příspěvky, grafiku a krátká videa. Postavila jsem také web spolku a spravuji ho. Jsem členkou předsednictva.',
      skills: ['PR strategie', 'Sociální sítě', 'Obsah a grafika', 'Krátká videa', 'Vedení týmu', 'Astro'],
    },
    workSkills: {
      title: 'Přenositelné pracovní kompetence',
      place: 'Fakulta sociálních studií, Ostravská univerzita',
      text: 'Kurz celoživotního vzdělávání v rozsahu 208 hodin: týmová spolupráce, sebeřízení, řešení problémů, projektový management, podnikavost, prezentace a vyjednávání.',
      skills: ['Projektové řízení', 'Týmová spolupráce', 'Vyjednávání'],
    },
    lumi: {
      title: 'Spoluzakladatelka a vývojářka Lumi',
      place: 'Lumi, aplikace ve vývoji',
      text: 'Lumi je česká aplikace pro duševní pohodu studentů. Vedu projekt a aplikaci sama programuji, s důrazem na soukromí a šifrování dat.',
      skills: ['React Native', 'TypeScript', 'Produktové řízení', 'Ochrana soukromí už v návrhu'],
    },
    buddy: {
      title: 'Buddy pro zahraniční studenty',
      place: 'Ostravská univerzita',
      text: 'Pomáhám přijíždějícím studentům s orientací, úřady a studentským životem: v roce 2025/26 čtyřem studentům z Německa a Rakouska, v roce 2026/27 pěti ze Španělska, Estonska a Německa.',
      skills: ['Vrstevnická podpora'],
    },
    psychology: {
      title: 'Bakalářské studium psychologie',
      place: 'Filozofická fakulta, Ostravská univerzita',
      text: 'Tři roky teoretické a aplikované psychologie, s výzkumnými metodami, statistikou a praxemi v sociální a zdravotní péči.',
      skills: ['Výzkumné metody', 'Statistika', 'Psychodiagnostika'],
    },
    assistance: {
      title: 'Osobní asistentka',
      place: 'Sociální služby, Ostrava',
      text: 'Podporovala jsem vysokoškolskou studentku na vozíku: doprava, organizace výuky a prosazování jejích zájmů.',
      skills: ['Osobní asistence', 'Prosazování zájmů'],
    },
    itnetwork: {
      title: 'Rekvalifikační kurz tvorby webových aplikací',
      place: 'ITnetwork',
      text: 'Akreditovaný rekvalifikační kurz vývoje webových aplikací v Reactu.',
      skills: ['React', 'JavaScript'],
    },
    amnesty: {
      title: 'Koordinátorka dobrovolnické skupiny',
      place: 'Amnesty International, Ostrava',
      text: 'Vedu místní dobrovolnickou skupinu: akce a vzdělávání o lidských právech, petice, práci s komunitou a překlady.',
      skills: ['Vzdělávání o lidských právech', 'Organizace akcí', 'Práce s komunitou'],
    },
    schoolMedia: {
      title: 'Správkyně sociálních sítí',
      place: 'Střední škola teleinformatiky, Ostrava',
      text: 'Spravovala jsem školní Instagram a Facebook a tvořila obsah a akce pro studenty a zájemce o studium.',
      skills: ['Instagram', 'Facebook', 'Obsah'],
    },
    oracle: {
      title: 'Database Foundations',
      place: 'Oracle Academy',
      text: 'Certifikát Oracle Academy ze základů databází a SQL.',
      skills: ['SQL'],
    },
    k2: {
      title: 'Kurz a praxe ve vývoji webu',
      place: 'K2',
      text: 'Mimoškolní kurz tvorby webových aplikací a po něm dvoutýdenní praxe, při které jsem pro firmu tvořila webové aplikace.',
      skills: ['Webové aplikace'],
    },
    secondarySchool: {
      title: 'Informační technologie',
      place: 'Střední škola teleinformatiky, Ostrava',
      text: 'Čtyři roky informačních technologií zakončené maturitou.',
      skills: [],
    },
  },

  foot: {
    business: '%name, IČO %id, sídlo %office. Zapsaná v živnostenském rejstříku (%register).',
    privacy: 'Web nenastavuje cookies a nenačítá nic z cizích webů.',
    source: 'Zdrojový kód',
  },

  missing: {
    title: 'Tahle zastávka na mapě není',
    text: 'Na této adrese žádná stránka není.',
    back: 'Zpět na mapu',
  },
};
