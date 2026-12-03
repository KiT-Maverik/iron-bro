import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: 'refactoring-guru-state-pattern',
    type: 'article',
    title: 'State',
    url: 'https://refactoring.guru/design-patterns/state',
} satisfies PublicationSeed;

export default publication;
