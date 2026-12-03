import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate source citation; subject to integration-stage URL/metadata verification. */
const publication = {
    slug: "owasp-authentication-cheat-sheet",
    type: 'article',
    title: "Authentication Cheat Sheet",
    url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
    publisher: "OWASP",
} satisfies PublicationSeed;
export default publication;
