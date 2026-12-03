import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-push-down-field",
    "type": "article",
    "title": "Refactoring.Guru — Push Down Field",
    "url": "https://refactoring.guru/push-down-field"
} satisfies PublicationSeed;
export default publication;
