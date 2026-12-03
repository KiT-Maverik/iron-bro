import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-temporary-field",
    "type": "article",
    "title": "Refactoring.Guru — Temporary Field",
    "url": "https://refactoring.guru/smells/temporary-field"
} satisfies PublicationSeed;
export default publication;
