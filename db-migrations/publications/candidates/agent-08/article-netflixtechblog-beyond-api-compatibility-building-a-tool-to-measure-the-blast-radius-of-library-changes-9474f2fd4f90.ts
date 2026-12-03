import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-021.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-netflixtechblog-beyond-api-compatibility-building-a-tool-to-measure-the-blast-radius-of-library-changes-9474f2fd4f90',
    type: 'article',
    title: 'Beyond API Compatibility: Building a Tool to Measure the Blast Radius of Library Changes',
    url: 'https://netflixtechblog.com/beyond-api-compatibility-building-a-tool-to-measure-the-blast-radius-of-library-changes-9474f2fd4f90',
} satisfies PublicationSeed;

export default publication;
