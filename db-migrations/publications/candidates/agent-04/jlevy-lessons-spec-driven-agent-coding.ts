import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "jlevy-lessons-spec-driven-agent-coding",
    type: 'article',
    title: "Lessons from 500K Lines of Spec-Driven Agent Coding",
    url: "https://github.com/jlevy/speculate/blob/main/about/lessons_in_spec_coding.md",
    year: 2025,
} satisfies PublicationSeed;

export default publication;
