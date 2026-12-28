// Every fact on the site lives in this file. Edit here, nowhere else.
export const profile = {
  name: 'Dinavahi Lohith Sai',
  alias: 'King Grey',
  role: 'Backend developer. Go, Rust, TypeScript.',
  intro:
    'I build backends in Go, Rust and TypeScript: APIs, data pipelines and developer tools. 16 months of internship experience at Hashira.io.',
  status: 'Looking for SDE-1 backend roles in Go, Rust or TypeScript',
  photo: '', // import a picture and set it here to replace the initials
  email: 'lohitsaidev@gmail.com',
  github: 'https://github.com/lohit-dev',
  linkedin: 'https://www.linkedin.com/in/dinavahi-lohit-sai-192a382b1',
  leetcode: 'https://leetcode.com/u/LohitSaidev/',
  anilist: 'https://anilist.co/user/Kinggrey/',
};

export const job = {
  title: 'Software Development Intern',
  company: 'Hashira.io',
  place: 'Hyderabad',
  dates: 'Dec 2024 – Apr 2026',
  summary: 'Backend services and tooling for Garden.Finance, a trading protocol.',
  work: [
    ['Services and pipelines', 'Production Go and Rust services that watch and process trade data in real time.'],
    ['Merry', 'Overhauled the Go CLI that starts the test environment with Docker, and added a JSON-RPC server.'],
    ['Garden Analyzer', 'An MCP analytics bot that answers volume and user-growth questions without manual SQL.'],
    [
      'Bots and alerts',
      'A TypeScript arbitrage detector, a Twitter alert for trades over $10K and a Strava-to-Discord notifier.',
    ],
    ['Operations', 'Kept deployment scripts running on self-hosted Gitea.'],
  ],
};

export const education: { title: string; text: string; date: string; win?: boolean }[] = [
  {
    title: '$1,000, 3rd place, Polkadot Cloud Hackathon',
    text: 'For TravelID 2.0. I led the Rust backend.',
    date: '',
    win: true,
  },
  { title: 'B.Tech, Computer Science & Data Science', text: 'NRI Institute of Technology, Agiripalli', date: '2026' },
  { title: 'Hackathon winner', text: 'INR 10,000, for a project called DawgCoin.', date: '' },
  { title: '1st place, college coding contest', text: 'Built a SQL-based mobile app in a team of four.', date: '' },
];

export type ProjectId = 'travelid' | 'gopher' | 'daichi';
export const projects: {
  id: ProjectId;
  name: string;
  line: string;
  detail: string[];
  tags: string[];
  links: [string, string][];
  prize?: [string, string];
}[] = [
  {
    id: 'travelid',
    name: 'TravelID 2.0',
    line: 'Verifies a document is real without ever seeing it.',
    prize: ['$1,000', '3rd place, Polkadot Cloud Hackathon'],
    detail: [
      'The document is hashed with SHA-256 on your own device. Only that hash is published, to a public ledger, so anyone can check authenticity and nobody sees the document.',
      'I led the Rust backend. It is my proudest project and my first win.',
    ],
    tags: ['Rust', 'Axum', 'PostgreSQL', 'Subxt'],
    links: [
      ['Code', 'https://github.com/lohit-dev/polkadot-hackathon'],
      ['Live site', 'https://travel-proof.vercel.app/'],
      ['Devpost', 'https://devpost.com/software/travelid-2-0-secure-travel-document-verification'],
    ],
  },
  {
    id: 'gopher',
    name: 'Gopher Social',
    line: 'A social network backend in Go, still being built. The API and Postgres work today.',
    detail: [
      'Working today: the Postgres schema for users and posts, migrations that run on startup, a health check and graceful shutdown.',
      'Next: follows, likes and live updates, Redis timelines and rate limits, a job queue with workers, two API servers behind a load balancer, and Prometheus with Grafana.',
    ],
    tags: ['Go', 'chi', 'PostgreSQL', 'goose', 'Docker Compose'],
    links: [['Code', 'https://github.com/lohit-dev/gopher-social']],
  },
  {
    id: 'daichi',
    name: 'Daichi',
    line: 'A free, open-source anime app that switches to Kitsu when AniList is down.',
    detail: ['AniList is the main source. If it goes down, the app falls back to Kitsu so you can keep watching.'],
    tags: ['TypeScript', 'React Native', 'Expo'],
    links: [['Code', 'https://github.com/lohit-dev/Daichi']],
  },
];

// Merged status checked against the repository's main branch on 25 Dec 2026. Add the next PR here.
export const pulls: { id: number; issue: number; title: string; status: 'Merged' | 'In review' }[] = [
  { id: 2784, issue: 2764, title: 'Opt-in setting: a sidebar bookmark click can reuse an open tab', status: 'Merged' },
  { id: 2762, issue: 2702, title: 'Bookmarks scroll together with tabs when the sidebar overflows', status: 'Merged' },
  { id: 2435, issue: 2367, title: '⌘-click opens a bookmark in a new tab and keeps the menu open', status: 'Merged' },
];
export const mergedCount = pulls.filter((p) => p.status === 'Merged').length;
export const pullUrl = (id: number) => 'https://github.com/driceroland/Search/pull/' + id;
export const issueUrl = (id: number) => 'https://github.com/driceroland/Search/issues/' + id;

// The stack, row by row, as it stands on a wide screen. Phones let the rows wrap by themselves.
export const stackRows = [
  ['Go', 'Rust', 'TypeScript', 'JavaScript', 'PostgreSQL'],
  ['Docker', 'Docker Compose', 'REST APIs', 'Redis'],
  ['SQL', 'MCP', 'Swagger', 'Node.js', 'Express'],
  ['WebSockets', 'MySQL', 'MongoDB', 'Make'],
  ['AWS', 'Gitea', 'React', 'Next.js'],
  ['Tailwind', 'React Native', 'Expo'],
];

// These are filled in from the start. The rest light up when tapped.
export const mainStack = [
  'Go',
  'Rust',
  'TypeScript',
  'JavaScript',
  'PostgreSQL',
  'Docker',
  'Docker Compose',
  'REST APIs',
  'Redis',
];

export const playStore = (id: string) => 'https://play.google.com/store/apps/details?id=' + id;

// Issues filed elsewhere that have no pull request yet. The title and state are refreshed from GitHub when the page loads.
export const issues: { repo: string; name: string; id: number; title: string }[] = [
  {
    repo: 'zed-industries/zed',
    name: 'Zed',
    id: 68558,
    title:
      'Support per-component border tokens in theme_overrides (e.g., panel.border, pane.border, title_bar.border, status_bar.border)',
  },
];
