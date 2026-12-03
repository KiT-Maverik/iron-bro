import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-gitlab-blog-critical-rce-in-serena',
    type: 'article',
    title: 'Critical remote code execution in Serena, a popular MCP coding agent',
    url: 'https://about.gitlab.com/blog/critical-rce-in-serena/',
} satisfies PublicationSeed;

export default publication;
