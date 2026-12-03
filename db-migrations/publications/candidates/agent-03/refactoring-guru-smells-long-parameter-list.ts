import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-long-parameter-list",
    "type": "article",
    "title": "Refactoring.Guru — Long Parameter List",
    "url": "https://refactoring.guru/smells/long-parameter-list"
} satisfies PublicationSeed;
export default publication;
