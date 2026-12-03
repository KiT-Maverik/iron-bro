import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; verify before canonical import. */
const publication = {
    "slug": "github-danvk-effective-typescript-blob-main-samples-ch-design-same-type-params-md",
    "type": "article",
    "title": "Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 38 — Avoid Repeated Parameters of the Same Type",
    "url": "https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/same-type-params.md"
} satisfies PublicationSeed;
export default publication;
