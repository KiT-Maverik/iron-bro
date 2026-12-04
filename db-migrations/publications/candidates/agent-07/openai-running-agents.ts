import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Independently checked public publication; not an employer incident claim. */
const publication = {
    slug: 'openai-running-agents',
    type: 'article',
    title: 'Running agents',
    url: 'https://developers.openai.com/api/docs/guides/agents/running-agents',
    publisher: 'OpenAI',
} satisfies PublicationSeed;
export default publication;
