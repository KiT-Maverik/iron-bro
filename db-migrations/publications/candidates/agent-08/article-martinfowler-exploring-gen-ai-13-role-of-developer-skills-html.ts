import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-020.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-martinfowler-exploring-gen-ai-13-role-of-developer-skills-html',
    type: 'article',
    title: 'The role of developer skills in agentic coding',
    url: 'https://martinfowler.com/articles/exploring-gen-ai/13-role-of-developer-skills.html',
} satisfies PublicationSeed;

export default publication;
