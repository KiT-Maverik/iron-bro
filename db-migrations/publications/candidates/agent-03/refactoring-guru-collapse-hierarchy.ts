import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-collapse-hierarchy",
    "type": "article",
    "title": "Refactoring.Guru — Collapse Hierarchy",
    "url": "https://refactoring.guru/collapse-hierarchy"
} satisfies PublicationSeed;
export default publication;
