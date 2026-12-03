import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "kentcdodds-blog-fix-the-slow-render-before-you-fix-the-re-render",
    "type": "article",
    "title": "Kent C. Dodds — Fix the Slow Render Before You Fix the Re-render",
    "url": "https://kentcdodds.com/blog/fix-the-slow-render-before-you-fix-the-re-render"
} satisfies PublicationSeed;
export default publication;
