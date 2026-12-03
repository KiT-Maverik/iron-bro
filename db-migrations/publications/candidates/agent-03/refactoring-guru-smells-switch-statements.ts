import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-switch-statements",
    "type": "article",
    "title": "Refactoring.Guru — Switch Statements",
    "url": "https://refactoring.guru/smells/switch-statements"
} satisfies PublicationSeed;
export default publication;
