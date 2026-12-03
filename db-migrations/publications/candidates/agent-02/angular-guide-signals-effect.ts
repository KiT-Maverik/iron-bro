import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "angular-guide-signals-effect",
    "type": "article",
    "title": "Angular — Side effects for non-reactive APIs",
    "url": "https://angular.dev/guide/signals/effect"
} satisfies PublicationSeed;
export default publication;
