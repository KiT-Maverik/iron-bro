import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-data-clumps",
    "type": "article",
    "title": "Refactoring.Guru — Data Clumps",
    "url": "https://refactoring.guru/smells/data-clumps"
} satisfies PublicationSeed;
export default publication;
