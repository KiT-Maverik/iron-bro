import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "github-danvk-effective-typescript-blob-main-samples-ch-design-in-domain-null-md",
    "type": "article",
    "title": "Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 36 — Use a Distinct Type for Special Values",
    "url": "https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/in-domain-null.md"
} satisfies PublicationSeed;
export default publication;
