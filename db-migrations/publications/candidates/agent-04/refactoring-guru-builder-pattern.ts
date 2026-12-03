import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "refactoring-guru-builder-pattern",
    type: 'article',
    title: "Builder",
    url: "https://refactoring.guru/design-patterns/builder",
} satisfies PublicationSeed;

export default publication;
