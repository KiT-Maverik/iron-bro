import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-martinfowler-exploring-gen-ai-13-role-of-developer-skills-html',
    type: 'article',
    title: 'The role of developer skills in agentic coding',
    url: 'https://martinfowler.com/articles/exploring-gen-ai/13-role-of-developer-skills.html',
} satisfies PublicationSeed;

export default publication;
