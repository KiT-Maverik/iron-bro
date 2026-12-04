import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-012.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-stale-bug-references-masquerading-as-active-work',
    name: 'Stale Bug References Masquerading as Active Work',
    summary:
        'Inline bug TODOs reference already resolved or obsolete issues and misleadingly present them as outstanding work.',
    source: 'ai',
    category: 'MNT',
    areas: ['documentation', 'agent-workflows', 'tooling'],
    problem:
        'Source comments such as TODO(bug/123) or FIXME(bug/456) remain after the linked ticket was closed, superseded or explicitly abandoned. The comment appears to direct a developer or agent to do extra work even though it does not describe an unresolved requirement. An agent that reads the file can interpret the old reference as an active task.',
    consequences:
        '- Coding agents may follow unrelated issues, waste tool calls or make out-of-scope edits.\n- Maintainers may act on obsolete instructions or overlook current work because comments imply the wrong state.',
    detection:
        '- Locate active-looking TODO/FIXME bug references in code and resolve linked issues where accessible. Record whether the reference is closed, superseded, inaccessible or still actionable; do not equate closed with obsolete.\n- Inspect the ticket resolution, linked successor work, relevant code changes and current product behavior. Determine whether the comment describes a concrete remaining invariant, workaround or unresolved requirement.\n- Confirm that the text directs work toward an obsolete or incorrect task and could materially mislead investigation. Keep historical incident links that explain a still-relevant workaround; mark uncertain links for owner review rather than deleting context.',
    remediation:
        '- Remove a truly obsolete reference and comment, or replace it with a current issue and concrete remaining condition.\n- When the comment remains necessary, explain the invariant or unfinished code work independently of the closed ticket; use supported links that remain accessible.',
    exceptions:
        '- A closed tracking ticket can leave valid future work explicitly transferred elsewhere.\n- Historical bug references can document why an important workaround exists; preserve that historical context when useful.',
    supportingPublications: ['article-googleblog-agent-distraction'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
