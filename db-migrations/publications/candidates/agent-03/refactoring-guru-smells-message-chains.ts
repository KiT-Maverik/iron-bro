import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-message-chains",
    "type": "article",
    "title": "Refactoring.Guru — Message Chains",
    "url": "https://refactoring.guru/smells/message-chains"
} satisfies PublicationSeed;
export default publication;
