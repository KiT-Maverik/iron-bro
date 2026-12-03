import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "angular-guide-signals-effect",
    "type": "article",
    "title": "Angular — Side effects for non-reactive APIs",
    "url": "https://angular.dev/guide/signals/effect"
} satisfies PublicationSeed;
export default publication;
