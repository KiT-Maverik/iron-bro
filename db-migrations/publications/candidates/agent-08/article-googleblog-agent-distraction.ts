import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-googleblog-agent-distraction',
    type: 'article',
    title: 'Agent Distraction',
    url: 'https://developers.googleblog.com/agent-distraction/',
} satisfies PublicationSeed;

export default publication;
