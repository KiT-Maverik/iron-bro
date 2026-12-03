import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "anthropic-research-writing-tools-for-agents",
    "type": "article",
    "title": "Anthropic — Writing effective tools for AI agents",
    "url": "https://www.anthropic.com/research/writing-tools-for-agents"
} satisfies PublicationSeed;
export default publication;
