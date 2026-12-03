import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Official OWASP cheat sheet; integrator verifies and resolves the publication identity. */
const publication = {
    "slug": "source-owasp-sql-injection-prevention-cheat-sheet",
    "type": "article",
    "title": "OWASP SQL Injection Prevention Cheat Sheet",
    "url": "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html"
} satisfies PublicationSeed;
export default publication;
