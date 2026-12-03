import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Unintegrated bibliography proposal; verify before acceptance. */
const publication = {
    "slug": "source-rfc-editor-org-rfc-rfc9110-html",
    "type": "article",
    "title": "RFC 9110: HTTP Semantics",
    "url": "https://www.rfc-editor.org/rfc/rfc9110.html"
} satisfies PublicationSeed;
export default publication;
