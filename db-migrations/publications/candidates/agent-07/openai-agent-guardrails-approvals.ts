import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'openai-agent-guardrails-approvals',
    type: 'article',
    title: 'Guardrails and human review',
    url: 'https://developers.openai.com/api/docs/guides/agents/guardrails-approvals',
    publisher: 'OpenAI',
} satisfies PublicationSeed;
export default publication;
