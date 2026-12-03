import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-replace-method-with-method-object",
    "type": "article",
    "title": "Refactoring.Guru — Replace Method with Method Object",
    "url": "https://refactoring.guru/replace-method-with-method-object"
} satisfies PublicationSeed;
export default publication;
