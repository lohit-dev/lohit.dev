import { profile, projects } from '../../data';

export const places = [
  ['home', 'Home'],
  ['work', 'Work'],
  ['projects', 'Projects'],
  ['apps', 'Apps'],
  ['contact', 'Contact'],
];

// What the search box in the dock can do. "resume:" and "copy:" are actions rather than links.
export const commands: { label: string; href: string }[] = [
  { label: 'View résumé', href: 'resume:' },
  { label: 'Copy email address', href: 'copy:' },
  { label: 'Email me', href: 'mailto:' + profile.email },
  ...places.map(([id, label]) => ({ label, href: '#' + id })),
  { label: 'Open source', href: '#open-source' },
  { label: 'Education and awards', href: '#education' },
  { label: 'Off the keyboard', href: '#about' },
  ...projects.map((p) => ({ label: p.name + ' code', href: p.links[0][1] })),
  { label: 'GitHub', href: profile.github },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'LeetCode', href: profile.leetcode },
];
