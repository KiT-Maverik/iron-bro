import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-012.md (original ID SEG-012). */
const signal = {
    slug: 'deployed-artifact-is-not-the-validated-release-candidate',
    name: 'Deployed Artifact Is Not the Validated Release Candidate',
    summary:
        'Release automation deploys an artifact or configuration materially different from the candidate whose test results authorize the release.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A delivery pipeline tests a release candidate, but the deployment stage independently rebuilds, re-resolves dependencies, substitutes mutable artifacts, applies unverified generated configuration, or cherry-picks changes without revalidating the effective candidate. Consequently, the production artifact or its consequential runtime contract differs from what the release decision actually verified. The failure is a broken evidence-to-artifact relationship, not the mere presence of multiple stages.',
    consequences:
        '- A green release gate can authorize software whose code, dependencies, configuration or assembly were never exercised in that gate.\n- An emergency release or cherry-pick can silently invalidate the test evidence attached to an earlier candidate.\n- Rollback, provenance and incident debugging become unreliable when the deployed identity cannot be traced to a tested release candidate.',
    detection:
        '1. Identify the precise release-candidate source revision, build output, dependency resolution, runtime configuration, test evidence and deployment target used by a consequential delivery workflow.\n2. Trace artifact identity through build, registry, promotion and deployment steps. Check immutable content digests and manifest provenance, not merely a mutable tag, branch name or human-readable release label.\n3. Inspect any rebuilds, transforms, injected config, secret substitution and cherry-picked fixes after testing. Determine whether a relevant behavior or interoperability contract may differ and whether that difference is independently validated at the appropriate stage.\n4. Confirm a real validation gap: the deployed artifact or meaningful configuration changed without a corresponding check of the altered candidate. A different environment variable is not a defect when its semantics and production-only checks are explicitly accounted for.\n\n**Overlap:** CI-010 covers nonreproducible validation environments, DE-009 unstable dependency resolution, and TE-024 missing production component-assembly checks. Prefer SEG-012 when the proven defect is that _release approval points to a different effective candidate_; report a single underlying cause rather than multiple broad pipeline signals.',
    remediation:
        'Promote immutable, versioned build artifacts and their release manifests, and bind release approval to their digests and test records. If rebuilding or modifying a candidate is necessary, re-establish relevant verification against the new artifact, including changed runtime configuration, interoperability and a risk-appropriate production health check. Preserve provenance for rollback and distinguish source-level presubmit evidence from final release-candidate validation.',
    exceptions:
        'Cross-environment configuration intentionally differs (for example, production endpoints or credentials). The pipeline can validate equivalent configuration contracts, use safe staged rollout and production probes rather than require byte-identical environments. Tiny emergency changes can follow a documented reduced but meaningful test gate. An independently attested reproducible build may provide trustworthy equivalence when artifact promotion is impractical.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
