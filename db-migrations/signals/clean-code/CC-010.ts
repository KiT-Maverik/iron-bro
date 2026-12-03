import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-010.md; database identity is allocated on import. */
const signal = {
    slug: 'historical-metadata-embedded-in-source-comments',
    name: 'Historical Metadata Embedded in Source Comments',
    summary:
        'Source comments duplicate change histories or tracking metadata better maintained by version control and issue systems.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['documentation', 'repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A source file contains manually maintained author lists, edit timestamps, revision logs, ticket histories or similar bookkeeping unrelated to understanding current executable behavior. This duplicates version control or an issue tracker and creates a second, easily outdated record. The smell is **misplaced historical metadata**, not comments explaining a current design decision, technical constraint or source attribution. In Chapter 5 of the second edition, the author specifically challenges hand-maintained edit journals, bylines, stale PR numbers and issue-tracker tags written into source comments; these should normally be represented by repository history or the canonical work tracker, unless the comment carries an enduring, locally useful explanation.',
    consequences:
        '- Metadata becomes stale when a change is made without updating the comment, giving reviewers an incorrect history.\n- Long historical comment blocks obscure the current module contract and increase search/review context.\n- Contributors may use obsolete issue identifiers or revision instructions instead of authoritative records.',
    detection:
        'Inspect header comments and recurring comment blocks for hand-maintained change logs, modification dates, author trails or copied issue status. Identify the canonical location for the same information and check whether it is retrievable through version control or task tracking. Chapter 16 removes an old embedded change history from `SerialDate` but **explicitly keeps its licensing and copyright notices** (p. 270); separate legal obligations from duplicated revision metadata before proposing deletion. **Confirm** unnecessary duplication or a misleading alternative source of truth; a single useful link to a design decision is not enough. Distinguish from **DO-001**, which concerns low-information documentation generally, and **DO-004**, which concerns unfinished work without searchable tracking conventions.',
    remediation:
        'Remove redundant revision histories and use repository history, commit references and issue links for provenance. Verify legal and organizational retention requirements before editing file headers, and preserve traceability for genuinely required attribution. Keep concise comments that explain enduring constraints, non-obvious rationale or necessary references to external decisions. Where tracking matters to future maintainers, link to the canonical record rather than copying a mutable history into source.',
    exceptions:
        'Copyright and license notices, legally required attribution, provenance mandated by compliance processes, generated source markers and version metadata required at runtime can belong in or near source files. Preserve them when their purpose cannot be satisfied by version control alone.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'clean-code-1e',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
