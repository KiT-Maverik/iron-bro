import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-push-down-method",
    "type": "article",
    "title": "Refactoring.Guru — Push Down Method",
    "url": "https://refactoring.guru/push-down-method"
} satisfies PublicationSeed;
export default publication;
