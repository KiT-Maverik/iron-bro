import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-proxy",
    "type": "article",
    "title": "Refactoring.Guru — Proxy",
    "url": "https://refactoring.guru/design-patterns/proxy"
} satisfies PublicationSeed;
export default publication;
