import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-chain-of-responsibility",
    "type": "article",
    "title": "Refactoring.Guru — Chain of Responsibility",
    "url": "https://refactoring.guru/design-patterns/chain-of-responsibility"
} satisfies PublicationSeed;
export default publication;
