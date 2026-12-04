import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate source citation; subject to integration-stage URL/metadata verification. */
const publication = {
    slug: 'owasp-forgot-password-cheat-sheet',
    type: 'article',
    title: 'Forgot Password Cheat Sheet',
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html',
    publisher: 'OWASP',
} satisfies PublicationSeed;
export default publication;
