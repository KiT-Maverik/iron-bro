import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'openai-designing-agents-to-resist-prompt-injection',
    type: 'article',
    title: 'Designing AI agents to resist prompt injection',
    url: 'https://openai.com/index/designing-agents-to-resist-prompt-injection/',
    publisher: 'OpenAI',
} satisfies PublicationSeed;
export default publication;
