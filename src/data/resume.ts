// The facts behind the Experience, Skills and Education sections. The sections render
// from here, and so do the terminal commands and the one-page CV.
import type { PageKey, Txt } from '../i18n/types';

export interface Job {
  readonly when: PageKey;
  readonly role: Txt;
  readonly company: string;
  readonly desc: PageKey;
  readonly chips: readonly Txt[];
}

export const jobs: readonly Job[] = [
  { when: 'j1w', role: { k: 'j1r' }, company: 'BESTCOMP GROUP · “Digital Bridge”, AZCON Holding', desc: 'j1d', chips: ['T-SQL', 'Qlik Sense', 'QlikView', { k: 'sStat' }] },
  { when: 'j2w', role: { k: 'j2r' }, company: 'Data Science Academy', desc: 'j2d', chips: ['Python', 'OOP', { k: 'sMent' }] },
  { when: 'j3w', role: { k: 'j3r' }, company: 'QSS Analytics', desc: 'j3d', chips: ['Python', 'EDA', 'Tableau'] },
  { when: 'j4w', role: 'Frontend Developer', company: 'SinapsMed', desc: 'j4d', chips: ['React.js', 'Next.js', 'SSR', 'REST API'] },
  { when: 'j5w', role: 'Frontend Developer', company: 'MS MMC', desc: 'j5d', chips: ['TypeScript', 'Tailwind CSS', 'SignalR', 'Agile'] },
];

export interface SkillGroup {
  /** inner markup of the 48×48 animated icon */
  readonly icon: string;
  readonly title: Txt;
  readonly chips: readonly Txt[];
  readonly delay?: string;
}

export const skillGroups: readonly SkillGroup[] = [
  {
    icon: '<ellipse cx="24" cy="11" rx="15" ry="5"/><path d="M9 11v26c0 2.8 6.7 5 15 5s15-2.2 15-5V11"/><path class="db" d="M9 20c0 2.8 6.7 5 15 5s15-2.2 15-5"/><path class="db" d="M9 29c0 2.8 6.7 5 15 5s15-2.2 15-5"/>',
    title: { k: 's1' },
    chips: ['SQL (T-SQL, MySQL)', 'Python', 'pandas', 'EDA', { k: 'sStat' }, 'scikit-learn', 'XGBoost'],
  },
  {
    icon: '<g><rect class="br" x="8" y="22" width="6" height="18" rx="1.5"/><rect class="br" x="17" y="12" width="6" height="28" rx="1.5"/><rect class="br ac" x="26" y="18" width="6" height="22" rx="1.5"/><rect class="br" x="35" y="8" width="6" height="32" rx="1.5"/></g><path d="M5 43h38"/>',
    title: { k: 's2' },
    chips: ['Qlik Sense', 'QlikView', 'Tableau', 'Power BI', 'Excel'],
    delay: '.08s',
  },
  {
    icon: '<path d="M16 13 6 24l10 11M32 13l10 11-10 11"/><path class="cr ac" d="M27 10 21 38"/>',
    title: 'Frontend',
    chips: ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Shadcn UI', 'SignalR'],
    delay: '.16s',
  },
  {
    icon: '<path d="M10 24 38 12M10 24l28 12"/><circle cx="10" cy="24" r="4.5"/><circle cx="38" cy="12" r="4.5"/><circle cx="38" cy="36" r="4.5"/><circle class="m1 ac" cx="10" cy="24" r="1.6"/><circle class="m2 ac" cx="10" cy="24" r="1.6"/>',
    title: { k: 's4' },
    chips: ['Node.js', 'Express', 'FastAPI', 'Socket.IO', 'WebRTC', 'SQLite', 'REST API'],
  },
  {
    icon: '<rect x="10" y="8" width="28" height="34" rx="4"/><path d="M18 8V5h12v3"/><path class="ck ac" pathLength="1" d="m17 25 5 5 9-10"/>',
    title: { k: 's5' },
    chips: [{ k: 'sFT' }, 'Selenium', 'pytest', 'Postman', 'Jira', 'BPMN', { k: 'sBL' }, { k: 'sDoc' }],
    delay: '.08s',
  },
  {
    icon: '<circle cx="17" cy="17" r="6"/><circle cx="33" cy="17" r="6"/><path d="M6 40c0-6 5-11 11-11s11 5 11 11M24 33c1.8-2.5 5-4 9-4 6 0 9 5 9 11"/><circle class="pl ac" cx="25" cy="9" r="3"/>',
    title: { k: 's6' },
    chips: [{ k: 'so1' }, { k: 'so2' }, { k: 'so3' }, { k: 'so4' }, { k: 'so5' }, { k: 'so6' }],
    delay: '.16s',
  },
];

export interface Degree {
  readonly uni: Txt;
  readonly ongoing: boolean;
  readonly when: Txt;
  readonly degree: PageKey;
  readonly school: PageKey;
  readonly desc: PageKey;
  readonly delay?: string;
}

export const degrees: readonly Degree[] = [
  { uni: 'UNEC', ongoing: true, when: { k: 'e1w' }, degree: 'e1d', school: 'e1u', desc: 'e1p' },
  { uni: { k: 'e2b' }, ongoing: false, when: '2021 – 2025', degree: 'e2d', school: 'e2u', desc: 'e2p', delay: '.1s' },
];

export interface Certificate {
  readonly title: Txt;
  readonly issuer: string;
  readonly delay?: string;
}

export const certificates: readonly Certificate[] = [
  { title: { k: 'ce1' }, issuer: 'AZCON Holding' },
  { title: 'AI Fundamentals', issuer: 'Google', delay: '.05s' },
  { title: 'Foundations: Data, Data, Everywhere', issuer: 'Google', delay: '.1s' },
  { title: 'Machine Learning with Python', issuer: 'IBM', delay: '.15s' },
  { title: 'Advanced Data Analysis and Collaboration in Qlik Sense', issuer: 'Coursera', delay: '.2s' },
  { title: { k: 'ce6' }, issuer: 'Algorithmics Global' },
  { title: 'Introduction to SQL', issuer: 'Simplilearn', delay: '.05s' },
  { title: 'Python – Introduction to Pandas and DataFrames', issuer: 'Skillsoft', delay: '.1s' },
  { title: 'Full Stack Web Development', issuer: 'MilliSoft', delay: '.15s' },
  { title: { k: 'ce10' }, issuer: 'Barattson', delay: '.2s' },
];

export interface SpokenLanguage {
  readonly code: string;
  readonly name: PageKey;
  readonly level: Txt;
  readonly delay?: string;
}

export const spokenLanguages: readonly SpokenLanguage[] = [
  { code: 'AZ', name: 'la1', level: { k: 'la1l' } },
  { code: 'TR', name: 'la2', level: { k: 'la2l' }, delay: '.08s' },
  { code: 'EN', name: 'la3', level: 'Upper intermediate · IELTS 6.0 (B2)', delay: '.16s' },
];
