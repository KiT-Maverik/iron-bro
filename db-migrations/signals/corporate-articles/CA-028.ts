import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-028.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-unverified-ui-route-to-view-target-mapping',
    name: 'Unverified UI Route-to-View Target Mapping',
    summary:
        'An agent-facing UI change workflow guesses the target component rather than establishing which mounted view fulfills the requested screen or flow.',
    source: 'ai',
    category: 'CRS',
    areas: ['frontend', 'tests', 'agent-workflows'],
    problem:
        "Repository instructions or an agent change workflow use filenames, labels or guessed component names as a substitute for resolving the requested screen through actual route registration, mounted view hierarchy and ownership. In applications with similarly named views, this repeatable shortcut can direct patches to an unrelated component while the intended route remains unchanged. This signal is about a **missing verification step at a repository-visible UI change boundary**, not an inference about an agent's private reasoning or the isolated fact that a code change was incorrect.",
    consequences:
        '- Users do not receive the requested change, or unrelated screens regress.\n- Misleading successful builds cause wasted review and iteration.',
    detection:
        '- Identify an accessible requested screen/flow and the repository-visible agent instructions, task template, change procedure or verification artifacts used to select a UI target.\n- Resolve the actual mounted route and owning component through the router/layout registrations, component imports and relevant runtime states; compare this trace with the modified source and the declared target.\n- Confirm a repeated or reusable workflow weakness: instructions rely on ambiguous file-name guessing, or a change-review gate accepts a diff for a non-mounted or wrong view without target-route verification. A single misedit with no observable common cause is an ordinary bug, **not sufficient evidence for this signal**.\n- Validate a real target flow in a representative integration/browser test or mounted-view check. Distinguish deliberate changes to shared components from edits to an unrelated screen. If routing evidence or task acceptance criteria are inaccessible, record **insufficient evidence** instead of guessing.',
    remediation:
        '- In agent-facing UI instructions or reusable change workflow, require target resolution using route-to-component ownership when the requested surface is ambiguous; document the mapping or add a small deterministic lookup where justified.\n- For materially affected screens, verify a route-specific rendered outcome or user interaction rather than relying solely on type checks or a similarly named file. Keep verification proportionate: an obvious single-view change does not need a new navigation framework.',
    exceptions:
        '- A small app with an unambiguous route-to-view mapping may need no additional workflow step.\n- Legitimate shared-component or layout edits can intentionally affect many routes when accepted by the requested behavior.\n- An isolated wrong-file edit without a recurring implementation/workflow mechanism should be reported as a task bug, not promoted to a reusable Iron Bro signal.',
    supportingPublications: ['article-fb-ml-applications-how-meta-built-forum-ai-native-engineering'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-meta'] as const satisfies readonly SignalSetSlug[];
export default signal;
