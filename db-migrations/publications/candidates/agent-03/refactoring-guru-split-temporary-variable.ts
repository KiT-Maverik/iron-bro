import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-split-temporary-variable",
    "type": "article",
    "title": "Refactoring.Guru — Split Temporary Variable",
    "url": "https://refactoring.guru/split-temporary-variable"
} satisfies PublicationSeed;
export default publication;
