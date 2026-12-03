import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-extract-method",
    "type": "article",
    "title": "Refactoring.Guru — Extract Method",
    "url": "https://refactoring.guru/extract-method"
} satisfies PublicationSeed;
export default publication;
