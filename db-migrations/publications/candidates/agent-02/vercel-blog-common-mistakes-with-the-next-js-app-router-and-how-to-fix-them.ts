import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-010.md
 * Referenced by: signals/frontend/nextjs/FE-NX-002.md
 * Referenced by: signals/frontend/nextjs/FE-NX-003.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vercel-blog-common-mistakes-with-the-next-js-app-router-and-how-to-fix-them',
    type: 'article',
    title: 'Lee Robinson — Common mistakes with the Next.js App Router and how to fix them',
    url: 'https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them',
} satisfies PublicationSeed;

export default publication;
