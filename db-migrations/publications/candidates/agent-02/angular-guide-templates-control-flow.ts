import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "angular-guide-templates-control-flow",
    "type": "article",
    "title": "Angular — Control flow",
    "url": "https://angular.dev/guide/templates/control-flow"
} satisfies PublicationSeed;
export default publication;
