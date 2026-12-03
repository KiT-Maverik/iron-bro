import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-large-class",
    "type": "article",
    "title": "Refactoring.Guru — Large Class",
    "url": "https://refactoring.guru/smells/large-class"
} satisfies PublicationSeed;
export default publication;
