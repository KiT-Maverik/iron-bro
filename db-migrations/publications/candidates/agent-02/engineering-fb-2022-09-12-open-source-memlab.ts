import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/performance/FE-PF-004.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'engineering-fb-2022-09-12-open-source-memlab',
    type: 'article',
    title: 'Meta Engineering — MemLab: An open source framework for finding JavaScript memory leaks',
    url: 'https://engineering.fb.com/2022/09/12/open-source/memlab/',
} satisfies PublicationSeed;

export default publication;
