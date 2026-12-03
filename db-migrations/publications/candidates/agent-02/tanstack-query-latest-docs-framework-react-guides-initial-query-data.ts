import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tanstack-query-latest-docs-framework-react-guides-initial-query-data",
    "type": "article",
    "title": "TanStack Query — Initial Query Data",
    "url": "https://tanstack.com/query/latest/docs/framework/react/guides/initial-query-data"
} satisfies PublicationSeed;
export default publication;
