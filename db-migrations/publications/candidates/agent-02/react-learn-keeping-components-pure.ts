import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 source citation; check exact page title and publication metadata at integration. */
const publication = {
    "slug": "react-learn-keeping-components-pure",
    "type": "article",
    "title": "React — Keeping Components Pure",
    "url": "https://react.dev/learn/keeping-components-pure"
} satisfies PublicationSeed;
export default publication;
