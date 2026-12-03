import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/documentation/DO-004.md; no source ID or person is a trusted database identity. */
const signal = {
    "slug": "documentation-untracked-technical-debt-comments",
    "name": "Untracked Technical Debt Comments",
    "summary": "Actionable unfinished work is mentioned in comments without searchable TODO markers.",
    "source": "human",
    "category": "EFC",
    "areas": [
        "documentation",
        "repository"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A source comment records real unfinished work, a known limitation or a necessary follow-up, but the repository's established search/indexing or issue workflow cannot reliably surface it. The actionable item becomes disconnected from ownership and completion criteria. The problem is **undiscoverable work**, not the absence of the literal `TODO` token in every explanatory comment. Conversely, a committed `TODO` marker without an accountable backlog item may be easy to find but still have no owner, acceptance condition or realistic resolution path. The second edition explicitly revises the first edition's favorable stance toward committed TODO notes: Martin prefers to complete or eliminate the task, or place it in the backlog, rather than check in the reminder.",
    "consequences": "- A consequential limitation can persist unnoticed after its surrounding implementation has changed.\n- Agents may repeatedly encounter the same incomplete behavior without finding its decision owner or planned resolution.\n- Obsolete comments can continue to mislead readers when no one closes or updates the underlying task.",
    "detection": "Find comments that describe a concrete unfinished action, workaround or supported-behavior gap. Establish the repository's recognized markers and canonical issue/PR tracking process; verify whether the task is already indexed, linked or otherwise discoverable from its affected code. Check if the comment still represents valid work and whether an owner, acceptance criterion or blocker exists. **Confirm** a meaningful follow-up is likely to be missed, rather than flagging a comment simply for lacking a keyword. An explanatory warning about a deliberate invariant is not a TODO.",
    "remediation": "Prefer to finish or eliminate the unfinished work before commit, or track it in the canonical backlog with a clear owner, scope and completion criteria. When repository policy explicitly uses checked-in source markers (such as `TODO` or `TODO (BLOCKER)`), keep any permitted marker precise, searchable, linked to its accountable work item and time-bounded; a marker alone is not adequate tracking. For cross-team or long-lived tasks, put ownership and acceptance criteria in the canonical tracker and link to it from the relevant code. Remove obsolete comments after verification. Do not create two independently maintained task descriptions that can drift.",
    "exceptions": "A linked issue, tracked checklist or code-level guard may already make the work discoverable without another marker. Project-specific policies may deliberately allow a temporary, enforced TODO(BLOCKER) mechanism; the second-edition preference not to commit TODOs is not in itself proof of a defect. Short-lived private implementation notes are not necessarily durable project tasks; comments that explain current behavior or an intentional limitation should remain explanatory, not be converted into artificial TODOs.",
    "supportingPublications": [
        "code-complete-2e",
        "clean-code-1e",
        "clean-code-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["code-complete-2e","clean-code-1e","clean-code-2e"];
export default signal;
