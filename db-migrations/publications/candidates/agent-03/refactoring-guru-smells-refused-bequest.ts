import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-refused-bequest",
    "type": "article",
    "title": "Refactoring.Guru — Refused Bequest",
    "url": "https://refactoring.guru/smells/refused-bequest"
} satisfies PublicationSeed;
export default publication;
