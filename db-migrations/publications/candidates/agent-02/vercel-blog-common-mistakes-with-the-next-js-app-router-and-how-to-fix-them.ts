import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "vercel-blog-common-mistakes-with-the-next-js-app-router-and-how-to-fix-them",
    "type": "article",
    "title": "Lee Robinson — Common mistakes with the Next.js App Router and how to fix them",
    "url": "https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them"
} satisfies PublicationSeed;
export default publication;
