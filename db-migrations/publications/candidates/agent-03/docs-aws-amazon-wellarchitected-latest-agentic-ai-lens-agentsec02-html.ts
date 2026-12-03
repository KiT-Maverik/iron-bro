import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "docs-aws-amazon-wellarchitected-latest-agentic-ai-lens-agentsec02-html",
    "type": "article",
    "title": "AWS — Secure agent tool usage",
    "url": "https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec02.html"
} satisfies PublicationSeed;
export default publication;
