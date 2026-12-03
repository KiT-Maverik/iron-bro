import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-011.md; source ID is provenance, not a database key. */
const signal = {
    "slug": "philosophy-software-design-behavioral-documentation-contradicts-the-current-implementation",
    "name": "Behavioral Documentation Contradicts the Current Implementation",
    "summary": "Comments or API guidance retained after a code change state consequential behavior that the current implementation no longer provides.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "api",
        "documentation"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A behaviorally significant source comment, API contract, design note or caller-facing usage example is no longer true after a change to the implementation it describes. This is particularly damaging when documentation still claims an old precondition, failure response, ownership rule, state transition or concurrency behavior; consumers and agents may follow the obsolete guidance while the code now does something else. The mismatch is not simply an imprecise phrase or a comment located far from its code: it is a **specific, consequential contradiction**.",
    "consequences": "- Callers use a method under assumptions its implementation no longer satisfies, producing regressions or incorrect changes.\n- New maintainers can accidentally revert a necessary fix because the retained explanation asserts the old rationale or invariant.\n- As contradictions accumulate, reviewers stop trusting useful documentation, increasing the need to rediscover behavior manually.",
    "detection": "1. Inspect an actively used interface, state transition or implementation alongside nearby comments and authoritative design notes. Compare what each statement **actually promises** with current behavior; prioritize recently changed code, but recognize that an inherited contradiction can be found without a relevant diff in the current PR.\n2. Trace high-risk changes to return values, units, side effects, exceptional outcomes, ownership, lifecycle and concurrency behavior. Follow references when the relevant explanation is deliberately centralized elsewhere.\n3. Show an explicit mismatch with code, a verified contract test or a changed invariant. A comment unchanged in the diff is **not** proof that it is stale; a comment that describes rationale may remain valid after internal refactoring.\n4. Determine whether a reader or consumer could make a materially wrong decision because of the contradiction. If so, identify the canonical intended behavior before revising the prose.\n5. Prefer inspecting the changed code and its dependent contracts over requiring an indiscriminate comment-count or freshness audit.\n\n**Boundary:** DO-002 concerns an accurate but poorly discoverable usage constraint; DO-003 concerns difficulty tracing a documented design requirement to implementation. Here the documentation and current implementation make **incompatible concrete claims**, regardless of their proximity. Do not report the same issue twice.",
    "remediation": "Confirm the intended behavior with owners, requirements and tests. Update the authoritative interface or design explanation alongside the implementation; remove or redirect obsolete copies. Position precise comments near their changing code when feasible, while keeping truly cross-module decisions in one discoverable place. For externally consumed changes, update contract tests, examples and compatibility notes as appropriate. Add targeted checks when a documented invariant can be enforced mechanically.",
    "exceptions": "Historical documentation and migration notes may intentionally describe previous behavior when clearly dated and scoped. Explanatory comments about stable high-level intent can remain correct after substantial algorithmic changes. An API contract may deliberately differ from current implementation because the **code**, not the document, is wrong; fix the appropriate side after determining authority. Lack of comments is not this signal.",
    "supportingPublications": [
        "a-philosophy-of-software-design",
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design","code-complete-2e"];
export default signal;
