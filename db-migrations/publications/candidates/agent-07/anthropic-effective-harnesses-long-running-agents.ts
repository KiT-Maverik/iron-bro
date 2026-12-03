import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Independently checked public publication; not an employer incident claim. */
const publication = {
    slug: "anthropic-effective-harnesses-long-running-agents",
    type: 'article',
    title: "Effective harnesses for long-running agents",
    url: "https://www.anthropic.com/research/effective-harnesses-for-long-running-agents",
    publisher: "Anthropic",
} satisfies PublicationSeed;
export default publication;
