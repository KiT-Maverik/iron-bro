import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-design-patterns-mediator",
    "type": "article",
    "title": "Refactoring.Guru — Mediator",
    "url": "https://refactoring.guru/design-patterns/mediator"
} satisfies PublicationSeed;
export default publication;
