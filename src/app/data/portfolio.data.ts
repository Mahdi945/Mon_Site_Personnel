/**
 * All portfolio content that is NOT language dependent lives here
 * (links, dates, tech stacks, images). Translated texts live in
 * public/assets/i18n/<lang>.json under the key given by `id`.
 */

export const PROFILE = {
  name: 'Mehdi Bey',
  /** Production URL (no trailing slash). Also in src/index.html, public/sitemap.xml, public/robots.txt and the CV script. */
  site: 'https://mahdibey-portfolio.vercel.app',
  email: 'mahdibeyy@gmail.com',
  phone: '+49 177 1696478',
  phoneHref: 'tel:+491771696478',
  location: 'Köthen (Anhalt), Germany',
  github: 'https://github.com/Mahdi945',
  githubUser: 'Mahdi945',
  linkedin: 'https://www.linkedin.com/in/mahdi-bey45/',
  xing: 'https://www.xing.com/profile/Mahdi_Bey',
};

/** FormSubmit endpoint: messages from the contact form are delivered to this address. */
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;

export interface Social {
  label: string;
  icon: string;
  href: string;
}

export const SOCIALS: Social[] = [
  { label: 'GitHub', icon: 'fa-brands fa-github', href: PROFILE.github },
  { label: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', href: PROFILE.linkedin },
  { label: 'Xing', icon: 'fa-brands fa-xing', href: PROFILE.xing },
  { label: 'Email', icon: 'fa-solid fa-envelope', href: `mailto:${PROFILE.email}` },
];

/* ---------------------------------------------------------------- Skills */

export interface Skill {
  name: string;
  /** Devicon class (https://devicon.dev). Leave empty to show a monogram. */
  icon?: string;
}

export interface SkillGroup {
  id: 'FRONTEND' | 'BACKEND' | 'DATA' | 'DB' | 'TOOLS';
  icon: string;
  skills: Skill[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'DATA',
    icon: 'fa-solid fa-brain',
    skills: [
      { name: 'Python', icon: 'devicon-python-plain colored' },
      { name: 'pandas', icon: 'devicon-pandas-plain' },
      { name: 'NumPy', icon: 'devicon-numpy-plain colored' },
      { name: 'scikit-learn', icon: 'devicon-scikitlearn-plain colored' },
      { name: 'XGBoost' },
      { name: 'Plotly', icon: 'devicon-plotly-plain' },
      { name: 'Streamlit', icon: 'devicon-streamlit-plain colored' },
      { name: 'Jupyter', icon: 'devicon-jupyter-plain colored' },
    ],
  },
  {
    id: 'FRONTEND',
    icon: 'fa-solid fa-display',
    skills: [
      { name: 'Angular', icon: 'devicon-angular-plain colored' },
      { name: 'TypeScript', icon: 'devicon-typescript-plain colored' },
      { name: 'JavaScript', icon: 'devicon-javascript-plain colored' },
      { name: 'HTML5', icon: 'devicon-html5-plain colored' },
      { name: 'CSS3', icon: 'devicon-css3-plain colored' },
      { name: 'Bootstrap', icon: 'devicon-bootstrap-plain colored' },
    ],
  },
  {
    id: 'BACKEND',
    icon: 'fa-solid fa-server',
    skills: [
      { name: 'Node.js', icon: 'devicon-nodejs-plain colored' },
      { name: 'NestJS', icon: 'devicon-nestjs-plain colored' },
      { name: 'Express', icon: 'devicon-express-original' },
      { name: 'Symfony', icon: 'devicon-symfony-original' },
      { name: 'PHP', icon: 'devicon-php-plain colored' },
      { name: 'Java', icon: 'devicon-java-plain colored' },
      { name: 'Socket.IO', icon: 'devicon-socketio-original' },
      { name: 'Keycloak' },
    ],
  },
  {
    id: 'DB',
    icon: 'fa-solid fa-database',
    skills: [
      { name: 'PostgreSQL', icon: 'devicon-postgresql-plain colored' },
      { name: 'MySQL', icon: 'devicon-mysql-original colored' },
      { name: 'MongoDB', icon: 'devicon-mongodb-plain colored' },
    ],
  },
  {
    id: 'TOOLS',
    icon: 'fa-solid fa-screwdriver-wrench',
    skills: [
      { name: 'Git', icon: 'devicon-git-plain colored' },
      { name: 'GitHub', icon: 'devicon-github-original' },
      { name: 'Docker', icon: 'devicon-docker-plain colored' },
      { name: 'Anaconda', icon: 'devicon-anaconda-original colored' },
      { name: 'Vercel', icon: 'devicon-vercel-original' },
    ],
  },
];

/* ------------------------------------------------------------ Experience */

export interface TimelineItem {
  /** Translation key under EXPERIENCE.ITEMS */
  id: string;
  org: string;
  place?: string;
  /** yyyy-mm */
  from: string;
  /** yyyy-mm, or undefined = present */
  to?: string;
  icon: string;
  tags?: string[];
  /** number of bullet points in the translation file */
  bullets: number;
}

export const WORK: TimelineItem[] = [
  {
    id: 'TRASENIX',
    org: 'Trasenix GmbH',
    from: '2026-09',
    icon: 'fa-solid fa-brain',
    tags: ['Data platform', 'Data pipelines', 'AI'],
    bullets: 3,
  },
  {
    id: 'MSPRO_DEV',
    org: 'MSPro / Velosi',
    from: '2025-08',
    to: '2026-03',
    icon: 'fa-solid fa-code',
    tags: ['Angular', 'NestJS', 'PostgreSQL', 'Keycloak'],
    bullets: 3,
  },
  {
    id: 'MSPRO_PFE',
    org: 'MSPro',
    from: '2025-01',
    to: '2025-06',
    icon: 'fa-solid fa-gas-pump',
    tags: ['Angular', 'Node.js', 'Express', 'MySQL'],
    bullets: 3,
  },
  {
    id: 'CNC',
    org: 'CNC Service',
    place: 'Tunis',
    from: '2024-01',
    to: '2024-02',
    icon: 'fa-solid fa-gears',
    tags: ['Angular', 'Node.js', 'MongoDB'],
    bullets: 3,
  },
  {
    id: 'SNCFT',
    org: 'SNCFT',
    place: 'Hammam-Lif',
    from: '2023-01',
    to: '2023-02',
    icon: 'fa-solid fa-train',
    tags: ['IT infrastructure', 'Networking'],
    bullets: 2,
  },
];

export const EDUCATION: TimelineItem[] = [
  {
    id: 'MASTER',
    org: 'Hochschule Anhalt',
    place: 'Köthen',
    from: '2026-04',
    icon: 'fa-solid fa-chart-line',
    tags: ['Machine Learning', 'Statistics', 'Python'],
    bullets: 0,
  },
  {
    id: 'BACHELOR',
    org: 'ISET Radès',
    place: 'Radès',
    from: '2022-09',
    to: '2025-06',
    icon: 'fa-solid fa-graduation-cap',
    bullets: 0,
  },
  {
    id: 'BAC',
    org: 'Lycée Bechir Nabheni',
    place: 'Hammam-Lif',
    from: '2020-09',
    to: '2021-06',
    icon: 'fa-solid fa-flask',
    bullets: 0,
  },
];

/* ---------------------------------------------------------- Certificates */

export interface Certificate {
  /** Translation key under CERTS.ITEMS */
  id: string;
  issuer: string;
  /** yyyy-mm */
  date: string;
  icon: string;
  /** Short highlight shown on the card, e.g. the level */
  highlight: string;
  /** PDF in public/certificates (personal data such as birth date and ID numbers is redacted) */
  file: string;
  redacted?: boolean;
}

export const CERTIFICATES: Certificate[] = [
  {
    id: 'DATACAMP',
    issuer: 'DataCamp',
    date: '2026-07',
    icon: 'fa-solid fa-chart-simple',
    highlight: 'Data Science',
    file: 'certificates/DataCamp_Associate_Data_Scientist.pdf',
  },
  {
    id: 'TELC',
    issuer: 'telc gGmbH',
    date: '2025-08',
    icon: 'fa-solid fa-language',
    highlight: 'CEFR B2',
    file: 'certificates/Telc_B2_Zertifikat.pdf',
    redacted: true,
  },
  {
    id: 'BACHELOR',
    issuer: 'ISET Radès',
    date: '2025-07',
    icon: 'fa-solid fa-graduation-cap',
    highlight: 'Bachelor',
    file: 'certificates/BachelorZeugnis.pdf',
    redacted: true,
  },
];

/* -------------------------------------------------------------- Projects */

export type ProjectCategory = 'DATA' | 'WEB' | 'OTHER';

export interface Project {
  /** Translation key under PROJECTS.ITEMS */
  id: string;
  categories: ProjectCategory[];
  image?: string;
  /** Used when there is no screenshot */
  cover?: { icon: string; from: string; to: string };
  tags: string[];
  live?: string;
  code?: string;
  /** Extra repository link, e.g. the backend */
  code2?: string;
  featured?: boolean;
  badge?: 'CURRENT' | 'TEAM' | 'PRIVATE';
  year?: string;
}

export const PROJECTS: Project[] = [
  {
    id: 'TRX',
    categories: ['DATA', 'WEB'],
    image: 'assets/img/projects/trx.svg',
    tags: ['Data platform', 'AI-assisted reports', 'Data pipelines', 'Modular architecture'],
    featured: true,
    badge: 'CURRENT',
    year: '2026',
  },
  {
    // Private repository (Mahdi945/football-data-platform), so only the live link.
    id: 'FOOTBALL',
    categories: ['DATA', 'WEB'],
    image: 'assets/img/projects/football.webp',
    tags: ['Python', 'dbt', 'Dagster', 'PostgreSQL', 'Kafka (Redpanda)', 'FastAPI', 'React', 'scikit-learn', 'Docker'],
    featured: true,
    live: 'https://footlellitmout.vercel.app/',
    year: '2026',
  },
  {
    id: 'SHIPNOLOGY',
    categories: ['WEB'],
    image: 'assets/img/projects/shipnology.webp',
    tags: ['Angular', 'NestJS', 'PostgreSQL', 'Keycloak'],
    featured: true,
    live: 'https://velosi-front.vercel.app/',
    year: '2025',
  },
  {
    id: 'CARBOTRACK',
    categories: ['WEB'],
    image: 'assets/img/projects/carbotrack.webp',
    tags: ['Angular', 'Node.js', 'Express', 'MySQL', 'Socket.IO'],
    featured: true,
    code: 'https://github.com/Mahdi945/PFE_Frontend',
    code2: 'https://github.com/Mahdi945/PFE_Backend',
    year: '2025',
  },
  {
    id: 'PAR',
    categories: ['DATA'],
    image: 'assets/img/projects/par.webp',
    tags: ['Python', 'XGBoost', 'scikit-learn', 'pandas', 'pvlib', 'Streamlit', 'Plotly'],
    featured: true,
    live: 'https://parpredict.streamlit.app/',
    code: 'https://github.com/Mahdi945/PAR_Prediction_Website',
    badge: 'TEAM',
    year: '2026',
  },
  {
    id: 'ZIWENA',
    categories: ['DATA'],
    image: 'assets/img/projects/ziwena.svg',
    tags: ['Python', 'Gemini API', 'RAG', 'ChromaDB', 'sentence-transformers', 'Streamlit', 'Google Calendar API'],
    code: 'https://github.com/Mahdi945/ziwena_agent',
    year: '2026',
  },
  {
    id: 'TRADING',
    categories: ['DATA'],
    cover: { icon: 'fa-solid fa-chart-line', from: '#ff7a50', to: '#8b5cf6' },
    tags: ['Python', 'pandas', 'Jupyter', 'Anaconda'],
  },
  {
    id: 'AWEN',
    categories: ['WEB'],
    image: 'assets/img/projects/3awen.webp',
    tags: ['Angular', 'Node.js', 'Express', 'MongoDB', 'Stripe'],
    live: 'https://3awen.vercel.app/accueil',
    code: 'https://github.com/Mahdi945/Front_3awen',
    code2: 'https://github.com/Mahdi945/back_3awen',
    year: '2024',
  },
  {
    id: 'CNC',
    categories: ['WEB'],
    image: 'assets/img/projects/cnc.webp',
    tags: ['Angular', 'Node.js', 'Express', 'MongoDB'],
    live: 'https://projet-murex-delta.vercel.app/',
    code: 'https://github.com/Mahdi945/CNC_Front',
    code2: 'https://github.com/Mahdi945/CNC_Back',
    year: '2024',
  },
  {
    id: 'MARYOULI',
    categories: ['WEB'],
    image: 'assets/img/projects/maryouli.webp',
    tags: ['Symfony', 'PHP', 'Twig', 'MySQL'],
    code: 'https://github.com/Mahdi945/Maryouli-Symfony-',
    year: '2024',
  },
  {
    id: 'PFE_PHP',
    categories: ['WEB'],
    image: 'assets/img/projects/pfe-iset.webp',
    tags: ['PHP', 'MySQL', 'HTML/CSS'],
    code: 'https://github.com/Mahdi945/Site_Gestion_PFE',
    year: '2024',
  },
  {
    id: 'PARKING',
    categories: ['OTHER'],
    cover: { icon: 'fa-solid fa-square-parking', from: '#f43f8e', to: '#ffb347' },
    tags: ['IoT', 'Sensors', 'Embedded'],
    year: '2023',
  },
];
