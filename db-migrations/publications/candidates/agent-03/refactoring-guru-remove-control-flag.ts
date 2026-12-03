import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-remove-control-flag",
    "type": "article",
    "title": "Refactoring.Guru — Remove Control Flag",
    "url": "https://refactoring.guru/remove-control-flag"
} satisfies PublicationSeed;
export default publication;
