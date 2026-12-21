import type { PageKey } from '../i18n/types';

export interface SectionLink {
  readonly id: string;
  readonly k: PageKey;
}

/** Links in the desktop nav bar. */
export const navLinks: readonly SectionLink[] = [
  { id: 'experience', k: 'nExp' },
  { id: 'projects', k: 'nProj' },
  { id: 'skills', k: 'nSk' },
  { id: 'education', k: 'nEdu' },
  { id: 'contact', k: 'nCon' },
];

/** Links in the mobile menu, which also lists the case study. */
export const menuLinks: readonly SectionLink[] = [
  { id: 'experience', k: 'nExp' },
  { id: 'projects', k: 'nProj' },
  { id: 'story', k: 'nStory' },
  { id: 'skills', k: 'nSk' },
  { id: 'education', k: 'nEdu' },
  { id: 'contact', k: 'nCon' },
];

/** Section ids in page order; the particle field and the sound follow the active one. */
export const SECTION_IDS = ['top', 'experience', 'projects', 'story', 'skills', 'education', 'contact'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
