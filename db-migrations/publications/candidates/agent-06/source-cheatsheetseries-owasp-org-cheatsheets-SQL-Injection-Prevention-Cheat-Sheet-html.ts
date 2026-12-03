import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Proposed citation, pending integrator provenance and metadata review. */
const publication = {
    "slug": "source-cheatsheetseries-owasp-org-cheatsheets-SQL-Injection-Prevention-Cheat-Sheet-html",
    "type": "article",
    "title": "OWASP SQL Injection Prevention Cheat Sheet",
    "url": "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html"
} satisfies PublicationSeed;
export default publication;
