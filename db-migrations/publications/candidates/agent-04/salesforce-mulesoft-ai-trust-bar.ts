import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "salesforce-mulesoft-ai-trust-bar",
    type: 'article',
    title: "How MuleSoft Is Raising the Trust Bar for AI-Generated Code",
    url: "https://engineering.salesforce.com/how-mulesoft-is-raising-the-trust-bar-for-ai-generated-code/",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
