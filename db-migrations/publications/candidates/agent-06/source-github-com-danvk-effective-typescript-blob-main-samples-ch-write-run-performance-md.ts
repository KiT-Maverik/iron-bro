import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Unintegrated bibliography proposal; verify before acceptance. */
const publication = {
    "slug": "source-github-com-danvk-effective-typescript-blob-main-samples-ch-write-run-performance-md",
    "type": "article",
    "title": "Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 78 — Pay Attention to Compiler Performance",
    "url": "https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/performance.md"
} satisfies PublicationSeed;
export default publication;
