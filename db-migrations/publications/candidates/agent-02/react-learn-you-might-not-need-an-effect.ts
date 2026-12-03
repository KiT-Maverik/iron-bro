import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "react-learn-you-might-not-need-an-effect",
    "type": "article",
    "title": "React — You Might Not Need an Effect",
    "url": "https://react.dev/learn/you-might-not-need-an-effect"
} satisfies PublicationSeed;
export default publication;
