import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-temp-with-query",
    "type": "article",
    "title": "Refactoring.Guru — Replace Temp with Query",
    "url": "https://refactoring.guru/replace-temp-with-query"
} satisfies PublicationSeed;
export default publication;
