import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-replace-parameter-with-method-call",
    "type": "article",
    "title": "Refactoring.Guru — Replace Parameter with Method Call",
    "url": "https://refactoring.guru/replace-parameter-with-method-call"
} satisfies PublicationSeed;
export default publication;
