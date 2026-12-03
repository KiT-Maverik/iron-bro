import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tanstack-query-latest-docs-framework-react-guides-query-keys",
    "type": "article",
    "title": "TanStack Query — Query Keys",
    "url": "https://tanstack.com/query/latest/docs/framework/react/guides/query-keys"
} satisfies PublicationSeed;
export default publication;
