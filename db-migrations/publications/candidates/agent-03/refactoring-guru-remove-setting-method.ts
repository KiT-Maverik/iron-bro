import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-remove-setting-method",
    "type": "article",
    "title": "Refactoring.Guru — Remove Setting Method",
    "url": "https://refactoring.guru/remove-setting-method"
} satisfies PublicationSeed;
export default publication;
