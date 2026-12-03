import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/types/TY-006.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'refactoring-guru-state-pattern',
    type: 'article',
    title: 'State',
    url: 'https://refactoring.guru/design-patterns/state',
} satisfies PublicationSeed;

export default publication;
