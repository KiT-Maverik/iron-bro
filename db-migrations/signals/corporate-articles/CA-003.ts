import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-003.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-silent-invalid-link-resolution',
    name: 'Silent Invalid Link Resolution',
    summary:
        'A renderer turns malformed or incomplete links into plausible but incorrect destinations without failing validation.',
    source: 'ai',
    category: 'CRS',
    areas: ['frontend', 'tests'],
    problem:
        'Link transformation or route resolution accepts an empty or unsupported path and silently falls back to a valid default page. The build succeeds even though navigation violates user intent.',
    consequences:
        '- Links are structurally valid but navigate users to unrelated pages.\n- Large generated content sets can mask systematic incorrect routing.',
    detection:
        '- Inspect route/link render hooks for empty-string, query-only, fragment-only and unresolved-path handling.\n- Generate representative URLs and assert exact destinations instead of merely asserting build success or HTTP 200.\n- Test user clicks for meaningful destination behavior; distinguish supported in-page anchors/query links from malformed inputs.',
    remediation:
        '- Reject truly invalid empty paths or handle query-only and fragment-only links explicitly in their valid context.\n- Assert resolved targets and use end-to-end navigation checks for representative generated links.',
    exceptions:
        '- A home-page fallback may be an intentional product requirement; do not flag when documented and tested.',
    supportingPublications: ['source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
