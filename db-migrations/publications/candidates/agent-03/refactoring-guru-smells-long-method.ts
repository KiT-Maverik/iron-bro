import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-long-method",
    "type": "article",
    "title": "Refactoring.Guru — Long Method",
    "url": "https://refactoring.guru/smells/long-method"
} satisfies PublicationSeed;
export default publication;
