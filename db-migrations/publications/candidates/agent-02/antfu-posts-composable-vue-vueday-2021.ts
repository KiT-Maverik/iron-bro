import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify exact publication title/URL before curated integration. */
const publication = {
    "slug": "antfu-posts-composable-vue-vueday-2021",
    "type": "article",
    "title": "Anthony Fu — Composable Vue (VueDay 2021)",
    "url": "https://antfu.me/posts/composable-vue-vueday-2021"
} satisfies PublicationSeed;
export default publication;
