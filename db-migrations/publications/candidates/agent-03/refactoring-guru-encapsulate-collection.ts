import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-encapsulate-collection",
    "type": "article",
    "title": "Refactoring.Guru — Encapsulate Collection",
    "url": "https://refactoring.guru/encapsulate-collection"
} satisfies PublicationSeed;
export default publication;
