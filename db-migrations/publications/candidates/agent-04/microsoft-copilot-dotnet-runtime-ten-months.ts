import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/testing/TE-011.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'microsoft-copilot-dotnet-runtime-ten-months',
    type: 'article',
    title: 'Ten Months with Copilot Coding Agent in dotnet/runtime',
    url: 'https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/',
} satisfies PublicationSeed;

export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-001.md
 * signals/corporate-articles/CA-007.md
 */
