import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Proposed citation, pending integrator provenance and metadata review. */
const publication = {
    "slug": "source-cheatsheetseries-owasp-org-cheatsheets-Password-Storage-Cheat-Sheet-html",
    "type": "article",
    "title": "OWASP Password Storage Cheat Sheet",
    "url": "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"
} satisfies PublicationSeed;
export default publication;
