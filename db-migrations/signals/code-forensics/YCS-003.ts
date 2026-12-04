import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'parallel-changes-integrated-without-combined-behavior-verification',
    name: 'Parallel Changes Integrated Without Combined Behavior Verification',
    summary:
        'Separately verified feature branches or components are combined for delivery without checking consequential interactions in the resulting integrated revision.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['ci-cd', 'repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Multiple independently developed feature branches, packages or changes are prepared for the same delivery. Each was tested against its _own_ starting state or isolated dependencies, but the combined revision is permitted to proceed to a consequential release or acceptance stage without relevant integration validation. The repository's build/test workflow therefore does not establish whether the changes work **together**. An interaction bug may be invisible to all separately green feature-branch test results.

This is a **missing verification boundary for a real combined change set**, not a ban on parallel development, feature branches, batch merges, or fast per-branch test subsets. A risk signal requires concrete repository-visible workflow/configuration and plausible interaction surfaces; it is not a claim that parallel changes have already introduced a defect.`,
    consequences: `- Independently correct features can conflict after integration through shared contracts, state, migrations, dependency versions, routing, ordering or resource ownership.
- A set of individually green CI runs is mistaken for assurance that the delivery revision has been tested.
- Debugging and rollback become harder when multiple unverified changes arrive together and regressions surface only after deployment.`,
    detection: `1. **Find the real integration boundary.** Inspect branch protections, merge workflows, release configuration, CI triggers, test selectors and deployment scripts. Identify where independently validated branches or package revisions become the specific revision or artifact that is released or accepted.
2. **Establish what actually ran.** Distinguish tests executed on each source branch from checks executed on the proposed _merged result_ (for example a tested synthetic merge revision, merge queue candidate, integration branch or post-merge release candidate). Determine whether the integration revision receives a meaningful build, applicable cross-component contract/integration tests, or other credible interaction verification **before consequential delivery**. A test workflow existing on disk is not evidence that it was triggered on that revision.
3. **Demonstrate a plausible interaction.** Trace a shared interface, schema, event exchange, dependency graph, state mutation or concurrent workflow touched by independently developed changes. Check whether separate branch tests could pass while the combined changes violate a supported requirement. Require such a concrete integration risk; do not infer a defect merely from multiple authors or high Git churn.
   **Contrast cases:** A producer and consumer that each pass tests against different pre-merge contract versions may fail when their changes are combined; inspect the actual integrated artifact, version assumptions and observed test runs before raising a finding. By contrast, checks already executed on a synthetic merged revision can provide the required assurance without a second, redundant post-merge run.
4. **Inspect the historical pattern when relevant.** Periodic large mainline churn spikes may identify batching of feature branches (Tornhill, Chapter 14, pp. 166–168). Inspect merge history and branch validation before treating this as a risk; the same pattern may reflect scheduled code imports, test data or an intentional release process.
5. **Avoid duplicate findings.** If the real problem is a missing test _scenario_ for a consequential behavior, prefer CC-023 (open Clean Code PR #31), or a narrower testing signal. This signal is specifically about **combined revisions not meaningfully checked at the intended integration/release boundary**.`,
    remediation: `Run risk-appropriate validation against the actual combined revision **before** delivery to the environment or user group that requires the guarantee. Options include a merge queue that validates candidate merges, a protected integration branch with required checks, a release-candidate gate, or an equivalent verified build and contract/integration checks. Retain fast, focused checks for individual feature work and use additional cross-component checks where the changes can interact; do not reflexively rerun every expensive test on every local commit.

Make the protected revision, build artifact, test scope and failure behavior explicit. Ensure checks can block promotion of a failed integration candidate and validate contract interoperability, schema compatibility and cross-feature effects that separate branch checks cannot exercise. Use a representative merge/release trace to verify that intended checks executed on the revision being delivered.`,
    exceptions: `- Serial changes or independently deployable units with stable, verified contracts may not require a dedicated combined test suite if equivalent safeguards substantively cover interactions.
- A validated synthetic merge commit, merge queue candidate, downstream integration/release-candidate build or other appropriately timed gate can satisfy the requirement; the checks do **not** have to use a specific CI trigger or platform.
- Deployments behind meaningful isolation and safe rollback may justify a different level of pre-release assurance where risk and service guarantees support it.
- Merge frequency, a two-week cadence, or large code-churn spikes alone are investigative hints, not proof of unverified integration.
- A true cross-feature behavior test may be impractical or disproportionate for a low-risk change; confirm the supported behavior and credible failure mechanism rather than demanding exhaustive permutations.

**Source boundary:** Tornhill's Chapter 14 describes code integrated from multiple branches at iteration boundaries and notes that passing isolated feature tests cannot establish how the separately developed features will work together (printed pp. 166–168). His account is an illustration of integration risk, not a universal prescription for a particular Git strategy or CI topology.

**Catalog boundary:** TE-004 addresses the absence of efficient, meaningful _test subsets_; CI-009 concerns _different local versus CI environments or checks_; TE-005 concerns _unintentionally undiscovered tests_. CC-023 (in open PR #31) covers an unprotected consequential behavior generally. Do not create duplicate reports unless the combined-revision gate is separately missing and actionable.`,
    supportingPublications: ['your-code-as-a-crime-scene'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['your-code-as-a-crime-scene'] as const satisfies readonly SignalSetSlug[];
export default signal;
