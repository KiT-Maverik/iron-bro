import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/testing/TE-006.md; signals/types/TY-007.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'jlevy-lessons-spec-driven-agent-coding',
    type: 'article',
    title: 'Lessons from 500K Lines of Spec-Driven Agent Coding',
    url: 'https://github.com/jlevy/speculate/blob/main/about/lessons_in_spec_coding.md',
} satisfies PublicationSeed;

export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-008.md
 */
