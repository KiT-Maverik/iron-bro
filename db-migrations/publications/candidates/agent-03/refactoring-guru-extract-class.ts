import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-extract-class",
    "type": "article",
    "title": "Refactoring.Guru — Extract Class",
    "url": "https://refactoring.guru/extract-class"
} satisfies PublicationSeed;
export default publication;
