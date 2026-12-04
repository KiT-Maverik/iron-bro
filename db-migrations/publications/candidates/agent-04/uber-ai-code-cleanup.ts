import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/testing/TE-018.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'uber-ai-code-cleanup',
    type: 'article',
    title: 'Using AI to Delete Code: Agentic Tech Debt Cleanup at Uber',
    url: 'https://www.uber.com/us/en/blog/ai-code-cleanup/',
} satisfies PublicationSeed;

export default publication;
