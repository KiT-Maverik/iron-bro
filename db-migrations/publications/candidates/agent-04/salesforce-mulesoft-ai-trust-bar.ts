import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/types/TY-011.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'salesforce-mulesoft-ai-trust-bar',
    type: 'article',
    title: 'How MuleSoft Is Raising the Trust Bar for AI-Generated Code',
    url: 'https://engineering.salesforce.com/how-mulesoft-is-raising-the-trust-bar-for-ai-generated-code/',
} satisfies PublicationSeed;

export default publication;
