import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-016.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-airbnb-infrastructure-accelerating-large-scale-test-migration-with-llms',
    type: 'article',
    title: 'Accelerating large-scale test migration with LLMs',
    url: 'https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/',
} satisfies PublicationSeed;

export default publication;
