import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Official OWASP cheat sheet; integrator verifies and resolves the publication identity. */
const publication = {
    "slug": "source-owasp-password-storage-cheat-sheet",
    "type": "article",
    "title": "OWASP Password Storage Cheat Sheet",
    "url": "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"
} satisfies PublicationSeed;
export default publication;
