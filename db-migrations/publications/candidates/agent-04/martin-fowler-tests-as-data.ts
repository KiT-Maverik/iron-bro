import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/testing/TE-015.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'martin-fowler-tests-as-data',
    type: 'article',
    title: 'Tests as data',
    url: 'https://martinfowler.com/articles/tests-as-data.html',
} satisfies PublicationSeed;

export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-016.md
 */
