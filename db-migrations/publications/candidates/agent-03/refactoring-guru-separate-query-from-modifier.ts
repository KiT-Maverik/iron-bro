import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-separate-query-from-modifier",
    "type": "article",
    "title": "Refactoring.Guru — Separate Query from Modifier",
    "url": "https://refactoring.guru/separate-query-from-modifier"
} satisfies PublicationSeed;
export default publication;
