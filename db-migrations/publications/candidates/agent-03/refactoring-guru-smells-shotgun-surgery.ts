import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-shotgun-surgery",
    "type": "article",
    "title": "Refactoring.Guru — Shotgun Surgery",
    "url": "https://refactoring.guru/smells/shotgun-surgery"
} satisfies PublicationSeed;
export default publication;
