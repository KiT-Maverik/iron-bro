import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "react-learn-separating-events-from-effects",
    "type": "article",
    "title": "React — Separating Events from Effects",
    "url": "https://react.dev/learn/separating-events-from-effects"
} satisfies PublicationSeed;
export default publication;
