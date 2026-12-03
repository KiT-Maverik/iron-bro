import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/ssr/FE-SSR-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'nextjs-docs-messages-react-hydration-error',
    type: 'article',
    title: 'Next.js — Text content does not match server-rendered HTML',
    url: 'https://nextjs.org/docs/messages/react-hydration-error',
} satisfies PublicationSeed;

export default publication;
