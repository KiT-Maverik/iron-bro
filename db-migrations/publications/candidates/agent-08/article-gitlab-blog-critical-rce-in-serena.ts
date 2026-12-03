import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-030.md
 * Referenced by: signals/corporate-articles/CA-031.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-gitlab-blog-critical-rce-in-serena',
    type: 'article',
    title: 'Critical remote code execution in Serena, a popular MCP coding agent',
    url: 'https://about.gitlab.com/blog/critical-rce-in-serena/',
} satisfies PublicationSeed;

export default publication;
