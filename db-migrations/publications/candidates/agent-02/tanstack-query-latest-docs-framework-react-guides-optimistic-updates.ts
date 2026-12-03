import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tanstack-query-latest-docs-framework-react-guides-optimistic-updates",
    "type": "article",
    "title": "TanStack Query — Optimistic Updates",
    "url": "https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates"
} satisfies PublicationSeed;
export default publication;
