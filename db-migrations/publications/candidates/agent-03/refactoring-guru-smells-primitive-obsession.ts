import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-primitive-obsession",
    "type": "article",
    "title": "Refactoring.Guru — Primitive Obsession",
    "url": "https://refactoring.guru/smells/primitive-obsession"
} satisfies PublicationSeed;
export default publication;
