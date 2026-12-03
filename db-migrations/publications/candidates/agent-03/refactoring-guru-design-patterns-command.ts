import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-command",
    "type": "article",
    "title": "Refactoring.Guru — Command",
    "url": "https://refactoring.guru/design-patterns/command"
} satisfies PublicationSeed;
export default publication;
