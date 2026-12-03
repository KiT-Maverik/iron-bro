import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-magic-number-with-symbolic-constant",
    "type": "article",
    "title": "Refactoring.Guru — Replace Magic Number with Symbolic Constant",
    "url": "https://refactoring.guru/replace-magic-number-with-symbolic-constant"
} satisfies PublicationSeed;
export default publication;
