import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-extract-subclass",
    "type": "article",
    "title": "Refactoring.Guru — Extract Subclass",
    "url": "https://refactoring.guru/extract-subclass"
} satisfies PublicationSeed;
export default publication;
