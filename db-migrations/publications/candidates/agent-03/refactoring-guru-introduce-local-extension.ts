import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-introduce-local-extension",
    "type": "article",
    "title": "Refactoring.Guru — Introduce Local Extension",
    "url": "https://refactoring.guru/introduce-local-extension"
} satisfies PublicationSeed;
export default publication;
