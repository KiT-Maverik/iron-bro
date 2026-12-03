import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/nextjs/FE-NX-004.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'nextjs-docs-app-api-reference-functions-redirect',
    type: 'article',
    title: 'Next.js — redirect API',
    url: 'https://nextjs.org/docs/app/api-reference/functions/redirect',
} satisfies PublicationSeed;

export default publication;
