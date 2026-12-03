import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-divergent-change",
    "type": "article",
    "title": "Refactoring.Guru — Divergent Change",
    "url": "https://refactoring.guru/smells/divergent-change"
} satisfies PublicationSeed;
export default publication;
