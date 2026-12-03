import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "developers-openai-api-docs-guides-agents-guardrails-approvals",
    "type": "article",
    "title": "OpenAI — Guardrails and human review",
    "url": "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals"
} satisfies PublicationSeed;
export default publication;
