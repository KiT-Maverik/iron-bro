import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-error-code-with-exception",
    "type": "article",
    "title": "Refactoring.Guru — Replace Error Code with Exception",
    "url": "https://refactoring.guru/replace-error-code-with-exception"
} satisfies PublicationSeed;
export default publication;
