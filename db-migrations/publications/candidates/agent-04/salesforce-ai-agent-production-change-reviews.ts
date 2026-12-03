import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/testing/TE-005.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'salesforce-ai-agent-production-change-reviews',
    type: 'article',
    title: 'How an AI Agent Cut Production Change Reviews From 24 Hours to 12 Seconds',
    url: 'https://engineering.salesforce.com/how-an-ai-agent-cut-production-change-reviews-from-24-hours-to-12-seconds/',
} satisfies PublicationSeed;

export default publication;
