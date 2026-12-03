import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-replace-parameter-with-explicit-methods",
    "type": "article",
    "title": "Refactoring.Guru — Replace Parameter with Explicit Methods",
    "url": "https://refactoring.guru/replace-parameter-with-explicit-methods"
} satisfies PublicationSeed;
export default publication;
