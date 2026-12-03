import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-017.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-validated-source-revision-differs-from-packaged-or-released-revision",
    "name": "Validated Source Revision Differs from Packaged or Released Revision",
    "summary": "A build or release workflow promotes an artifact derived from a different source revision than the one for which the required checks supplied evidence.",
    "source": "ai",
    "category": "RLB",
    "areas": [
        "ci-cd"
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
    "problem": "A repository's build, packaging or deployment process **does not bind the promoted artifact to the exact source revision that its required checks validated**. Examples include testing commit A but rebuilding from a moving branch after it has advanced to commit B; packaging a working tree with additional untracked or unstaged changes; or publishing an artifact that was regenerated from a different revision after a green test run. The release may inherit a green status from an unrelated revision even though its own contents were never validated.\n\nMcConnell identifies precisely this configuration-management failure mode: without controlled changes, the tested code may be an earlier version while changed code remains untested (Ch. 28 §28.2). The modern CI examples above are illustrative diagnostic extensions, not documented Microsoft incidents.",
    "consequences": "- Regressions introduced after the tested revision can ship under a misleading green status.\n- Debugging and rollback cannot reliably connect a deployed binary or package to source and test evidence.\n- Release provenance, supply-chain review and incident reconstruction are weakened.\n- Integration or approval workflows can present a false guarantee even when individual tests were correctly implemented.",
    "detection": "1. Trace source revision IDs from checkout to validation to artifact creation, promotion and deployment. Identify the **immutable commit/content identity** tested and the commit/content identity used by each subsequent step.\n2. Inspect moving branch references, mutable tags, re-checkouts, mutable workspace directories, post-test code generation, cache restoring, version stamping, container rebuilds and artifact promotion rules.\n3. Confirm an executable path where content can change between validation and packaging **without revalidating the changed content**, or establish an actual mismatched build provenance. A pipeline with separate stages is not automatically suspect if they consume the same immutable artifact.\n4. Check existing protections: immutable checkout SHAs, content-addressed artifacts, trusted build attestations, artifact digests, CI check binding, and validation after meaningful generation or transformation.\n5. Distinguish from **CI-010** (different tools/environment for the same revision), **CI-019** (known red checks routinely tolerated), **CC-037** (unverified refactoring), and **TE-024** (component composition not checked). This signal concerns **revision/artifact identity mismatch despite apparently valid checks**.",
    "remediation": "Build once from an immutable revision with a clean, controlled workspace, run the required validation against that exact built content or its cryptographically identified equivalent, and promote the tested artifact rather than rebuilding mutable inputs. Where rebuilding is required, validate the final artifact and preserve a trustworthy source digest and dependency/build provenance. Prevent downstream promotion when the digest or revision differs from the approved one.",
    "exceptions": "A reproducible rebuild from the same immutable source and controlled dependency/tool inputs can be equivalent to promoting a prior artifact when the equivalence is evidenced. Signatures, deployment metadata or harmless post-processing can alter artifact bytes without changing validated executable behavior; trace the actual transformation and assurance contract before reporting. Separate validation of source and final integration packaging may be intentionally layered and still sound.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
