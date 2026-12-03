import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-feature-envy",
    "type": "article",
    "title": "Refactoring.Guru — Feature Envy",
    "url": "https://refactoring.guru/smells/feature-envy"
} satisfies PublicationSeed;
export default publication;
