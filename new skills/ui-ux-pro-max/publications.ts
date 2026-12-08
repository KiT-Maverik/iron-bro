import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Candidate provenance only; do not register in a published bibliographic catalog yet. */
export const uiUxProMaxPublications = [
  {
    slug: 'ui-ux-pro-max-skill-ui-ux-pro-max',
    type: 'article',
    title: 'UI/UX Pro Max Skill — Design Intelligence',
    url: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-ux-pro-max/SKILL.md',
  },
  {
    slug: 'ui-ux-pro-max-skill-ui-styling',
    type: 'article',
    title: 'UI Styling Skill (bundled with UI/UX Pro Max)',
    url: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-styling/SKILL.md',
  },
] as const satisfies readonly PublicationSeed[];
