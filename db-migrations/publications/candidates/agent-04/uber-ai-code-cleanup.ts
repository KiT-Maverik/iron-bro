import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "uber-ai-code-cleanup",
    type: 'article',
    title: "Using AI to Delete Code: Agentic Tech Debt Cleanup at Uber",
    url: "https://www.uber.com/us/en/blog/ai-code-cleanup/",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
