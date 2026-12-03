import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-replace-type-code-with-class",
    "type": "article",
    "title": "Refactoring.Guru — Replace Type Code with Class",
    "url": "https://refactoring.guru/replace-type-code-with-class"
} satisfies PublicationSeed;
export default publication;
