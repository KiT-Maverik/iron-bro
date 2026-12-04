import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'owasp-mass-assignment-cheat-sheet',
    type: 'article',
    title: 'Mass Assignment Cheat Sheet',
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html',
    publisher: 'OWASP',
} satisfies PublicationSeed;
export default publication;
