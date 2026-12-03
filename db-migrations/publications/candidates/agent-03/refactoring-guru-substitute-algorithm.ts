import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-substitute-algorithm",
    "type": "article",
    "title": "Refactoring.Guru — Substitute Algorithm",
    "url": "https://refactoring.guru/substitute-algorithm"
} satisfies PublicationSeed;
export default publication;
