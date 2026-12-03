import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "github-engineering-exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop",
    "type": "article",
    "title": "GitHub Engineering — Exploring the challenges in creating an accessible sortable list",
    "url": "https://github.blog/engineering/exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop/"
} satisfies PublicationSeed;
export default publication;
