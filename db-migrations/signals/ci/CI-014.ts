import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-014.md. */
const signal = {
    slug: 'missing-diagnostic-artifacts',
    name: 'Missing Diagnostic Artifacts',
    summary: 'Failing jobs do not retain the evidence required to diagnose problems.',
    source: 'ai',
    category: SignalCategoryCode.OBS,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A required build or test gate reports failure but does not retain or expose the **specific evidence needed to identify the failing unit and cause**. Relevant logs may be discarded, buried in undifferentiated output, inaccessible to the owning team, or missing the code revision and environment context needed for reproducibility. This is a diagnostic-evidence gap, not a demand to archive every byte a job produces.',
    consequences:
        '- Maintainers repeat expensive jobs to reconstruct evidence that was already available at failure time, delaying fixes.\n- In multi-component suites, unrelated failing cases obscure the responsible test, package or downstream dependency; teams can misattribute the regression.\n- Agents may recommend speculative changes when the failing assertion, input or execution context is unavailable.',
    detection:
        "1. Select a representative consequential failing job and identify what its consumers need: exact commit and workflow version, failed suite/case, assertion and relevant input, toolchain/environment, logs/traces and ownership route.\n2. Follow the actual CI reporter and artifact policy. Check retention on failure (including cleanup paths), upload conditions, test-result parsing, size truncation, expiration, permissions and whether failures can be distinguished independently.\n3. Attempt a realistic diagnostic workflow from the surfaced CI result. Confirm a **specific missing or inaccessible fact** that prevents separating causes or reproducing the failure without unnecessary re-execution. A log existing somewhere is insufficient if its intended authorized reviewer cannot locate the relevant item.\n4. Check alternative evidence such as linked telemetry, test-result dashboards, structured annotations, source provenance and safe reproduction scripts. Avoid assuming a particular CI vendor, unlimited retention or unrestricted access is necessary.\n\n**Source check:** Chapter 23, Google Takeout Scenario #2 (“Indecipherable test logs”) shows how per-case results and targeted links make debugging actionable. It is not a mandate to collect all service logs. TL-008 concerns a single error's unhelpful wording; this signal concerns the CI evidence pipeline and discoverability.\n\nTrace the actual failure path through upload conditions, log retention, job permissions and retention expiry. Confirm that required test reports/traces are lost or cannot be inspected after failure; distinguish this from diagnostics already available through durable logs, external observability or another trusted reporter. Check artifacts for embedded secrets or personal data.",
    remediation:
        'Publish structured per-test results and concise failure annotations linked to the relevant authorized logs or traces. Preserve sufficient code, dependency and runtime context for reproduction and route results to a responsible maintainer. Keep artifact retention, sampling, redaction and access control proportionate; never attach raw secrets or sensitive payloads to public PR artifacts. Verify the fix by intentionally failing a representative test and confirming the intended reviewer can locate and use the diagnostic evidence.\n\nUpload redacted failure diagnostics with failure-safe conditions and narrowly scoped retention, make access and artifact paths discoverable from the PR, and verify deliberately failed runs expose actionable evidence without leaking credentials.',
    exceptions:
        'A focused deterministic check with a complete inline assertion and a one-command reproduction may need no separately stored artifact. Highly sensitive systems may retain protected telemetry outside the CI provider; accessible authorized correlation is sufficient. Low-value bulky logs can be omitted when actionable results remain available.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
