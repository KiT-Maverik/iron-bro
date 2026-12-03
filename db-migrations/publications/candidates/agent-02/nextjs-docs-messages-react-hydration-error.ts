import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "nextjs-docs-messages-react-hydration-error",
    "type": "article",
    "title": "Next.js — Text content does not match server-rendered HTML",
    "url": "https://nextjs.org/docs/messages/react-hydration-error"
} satisfies PublicationSeed;
export default publication;
