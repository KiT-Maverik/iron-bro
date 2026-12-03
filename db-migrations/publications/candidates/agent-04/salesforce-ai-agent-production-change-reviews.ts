import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "salesforce-ai-agent-production-change-reviews",
    type: 'article',
    title: "How an AI Agent Cut Production Change Reviews From 24 Hours to 12 Seconds",
    url: "https://engineering.salesforce.com/how-an-ai-agent-cut-production-change-reviews-from-24-hours-to-12-seconds/",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
