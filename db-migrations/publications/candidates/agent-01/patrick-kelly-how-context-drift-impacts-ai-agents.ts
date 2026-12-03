import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    "slug": "patrick-kelly-how-context-drift-impacts-ai-agents",
    "type": "article",
    "title": "How Context Drift Impacts Your AI Agents",
    "url": "https://dev.to/googleai/how-context-drift-impacts-your-ai-agents-1iph",
    "publisher": "DEV Community (Google AI channel)",
    "authors": [
        "Patrick Kelly"
    ]
} satisfies PublicationSeed;
export default publication;
