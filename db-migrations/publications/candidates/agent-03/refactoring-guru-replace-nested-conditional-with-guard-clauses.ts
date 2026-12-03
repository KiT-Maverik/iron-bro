import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-nested-conditional-with-guard-clauses",
    "type": "article",
    "title": "Refactoring.Guru — Replace Nested Conditional with Guard Clauses",
    "url": "https://refactoring.guru/replace-nested-conditional-with-guard-clauses"
} satisfies PublicationSeed;
export default publication;
