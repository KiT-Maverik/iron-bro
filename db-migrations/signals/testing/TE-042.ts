import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-042.md; source ID TE-042. */
const signal = {
    slug: 'automated-tests-depend-on-human-intervention',
    name: 'Automated Tests Depend on Human Intervention',
    summary:
        'A nominally automated test run requires manual setup or an interactive event to reach its asserted state.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A test advertised as runnable in an automated suite requires a person to prepare an environment, manipulate a GUI, approve a dialog, disconnect a service, trigger a hardware event or otherwise intervene while it runs. The required action is not controlled by test code or reproducible environment provisioning. This differs from merely relying on human interpretation of test output.',
    consequences:
        '- Local or CI runs stall, skip important cases or fail when no operator is present.\n- Failures cannot be consistently reproduced, because prerequisites and event timing depend on manual actions.\n- Review agents and headless environments cannot reliably verify the feature despite the appearance of a test.',
    detection:
        'Inspect test/runbook prerequisites, interactive prompts, paused test steps, external approval instructions, unautomated fixture provisioning and calls that rely on a human to emit an event. Reproduce the documented test from a clean supported environment without assistance and identify the exact missing controllable input or setup action. Confirm that the test is represented as part of an unattended regression suite rather than explicitly designated exploratory or manual validation. Distinguish TE-030 (missing machine-checkable result oracle) and TE-023 (repeated manually executed acceptance checklist from another PR).',
    remediation:
        'Make setup reproducible using fixtures, scripts or isolated test environments. Provide stable control points for the required event: a test harness, simulator, stubbed dependent service, synthetic UI interaction, fault injection or a supported testing interface, while preserving a representative real integration check when relevant. Make any genuinely manual validation explicit and do not claim unattended automation for it.',
    exceptions:
        'Certain safety, accessibility, hardware, exploratory or user-acceptance scenarios legitimately require physical or human judgment. These should be deliberately classified as manual checks, not silently relied on by automated CI. Production-only external approvals can require dedicated integration environments rather than mocked validation.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
