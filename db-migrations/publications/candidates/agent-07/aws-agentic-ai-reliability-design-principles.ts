import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Independently checked public publication; not an employer incident claim. */
const publication = {
    slug: 'aws-agentic-ai-reliability-design-principles',
    type: 'article',
    title: 'Design principles — Reliability (Agentic AI Lens)',
    url: 'https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/reliability-design-principles.html',
    publisher: 'Amazon Web Services',
} satisfies PublicationSeed;
export default publication;
