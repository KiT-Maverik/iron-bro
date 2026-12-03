import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "github-danvk-effective-typescript-blob-main-samples-ch-inference-one-var-one-type-md",
    "type": "article",
    "title": "Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 19 — Use Different Variables for Different Types",
    "url": "https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/one-var-one-type.md"
} satisfies PublicationSeed;
export default publication;
