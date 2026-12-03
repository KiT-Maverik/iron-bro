import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 source citation; check exact page title and publication metadata at integration. */
const publication = {
    "slug": "react-learn-rendering-lists",
    "type": "article",
    "title": "React — Rendering Lists",
    "url": "https://react.dev/learn/rendering-lists"
} satisfies PublicationSeed;
export default publication;
