import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    "slug": "aws-agentic-ai-lens-agent-memory-cost",
    "type": "article",
    "title": "Agent memory and state cost management — AWS Agentic AI Lens",
    "url": "https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost03.html",
    "publisher": "Amazon Web Services"
} satisfies PublicationSeed;
export default publication;
