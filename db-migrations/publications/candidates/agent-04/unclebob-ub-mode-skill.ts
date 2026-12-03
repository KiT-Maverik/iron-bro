import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: 'unclebob-ub-mode-skill',
    type: 'article',
    title: 'ub-mode SKILL.md (revision 3da62bf)',
    url: 'https://github.com/unclebob/ub-mode/blob/3da62bf3fcfd2034de41f30d920d2739e566171f/SKILL.md',
} satisfies PublicationSeed;

export default publication;
