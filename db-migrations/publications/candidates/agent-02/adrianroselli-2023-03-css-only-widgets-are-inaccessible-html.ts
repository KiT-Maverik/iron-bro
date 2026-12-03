import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "adrianroselli-2023-03-css-only-widgets-are-inaccessible-html",
    "type": "article",
    "title": "Adrian Roselli — CSS-only Widgets Are Inaccessible",
    "url": "https://adrianroselli.com/2023/03/css-only-widgets-are-inaccessible.html"
} satisfies PublicationSeed;
export default publication;
