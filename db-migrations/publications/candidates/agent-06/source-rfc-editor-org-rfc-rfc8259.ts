import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Unintegrated bibliography proposal; verify before acceptance. */
const publication = {
    "slug": "source-rfc-editor-org-rfc-rfc8259",
    "type": "article",
    "title": "RFC 8259: The JavaScript Object Notation (JSON) Data Interchange Format",
    "url": "https://www.rfc-editor.org/rfc/rfc8259"
} satisfies PublicationSeed;
export default publication;
