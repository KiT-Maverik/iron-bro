import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "anthropic-research-effective-context-engineering-for-ai-agents",
    "type": "article",
    "title": "Anthropic — Effective context engineering for AI agents",
    "url": "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents"
} satisfies PublicationSeed;
export default publication;
