import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "refactoring-guru-smells-parallel-inheritance-hierarchies",
    "type": "article",
    "title": "Refactoring.Guru — Parallel Inheritance Hierarchies",
    "url": "https://refactoring.guru/smells/parallel-inheritance-hierarchies"
} satisfies PublicationSeed;
export default publication;
