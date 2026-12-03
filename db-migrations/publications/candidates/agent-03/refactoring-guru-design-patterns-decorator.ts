import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-decorator",
    "type": "article",
    "title": "Refactoring.Guru — Decorator",
    "url": "https://refactoring.guru/design-patterns/decorator"
} satisfies PublicationSeed;
export default publication;
