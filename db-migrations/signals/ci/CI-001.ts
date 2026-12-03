import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/ci/CI-001.md; authored source stays frozen. */
const signal = {
    slug: 'slow-feedback-loops',
    name: 'Slow Feedback Loops',
    summary: 'Validation takes longer than necessary because task scope, orchestration, or tooling is inefficient.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Validation takes unnecessarily long because its scope, orchestration or execution is inefficient. Remote CI can become a blocking dependency for agent work.',
    consequences:
        '- Slow feedback reduces iteration frequency and prolongs validation-dependent agent tasks; inefficient execution may also increase CI consumption.',
    detection:
        "Chapter 33 identifies building, testing, debugging and deploying—not typing speed—as major parts of the feedback loop. Repeated full login/navigation or live peripheral/database setup for each otherwise focused test can create real avoidable cost. Measure the *actual* wait and compare safe targeted builds, test APIs, fixtures and suitable boundary mocks. The author's claims that all builds should take one or two minutes and most test suites seconds are **aspirations**, not Iron Bro latency thresholds; complete contractual authentication and integration checks must remain somewhere in the appropriate gate.\n\nChapter 31 prefers shorter integration, test and build feedback cycles because avoidable delays cause shared work to stall. For this signal, measure actual queue/validation waiting and whether a targeted faster path can provide the required assurance. The chapter's calls for frequent commits and fast builds are an author's **workflow preference**, not a universal one-hour branch limit or a reason to remove necessary production gates.\nMeasure end-to-end time from the agent requesting or triggering validation to receiving actionable results, including queue and execution time where relevant. Inspect scope, dependencies, caching and sequencing; compare against focused checks and required final gates.\n\nDistinction: This broad outcome needs observed end-to-end feedback delay; diagnose the responsible focused-test, orchestration or resource cause separately.\n\nMeasure the time from a representative local or remote validation request to an actionable result, separating queue delay, setup, execution, artifact transfer, and result retrieval. Compare repeated runs of the same relevant change rather than judging a single slow job. Inspect the critical path, repeated dependency installation, unnecessary package scope, serialization that could safely be parallel, cache misses and expensive diagnostics. Identify a concrete avoidable delay that changes how often developers or agents can verify work.\n\nAppendix A (p. 198) advocates tests that are inexpensive to invoke from an IDE or command line. This supports checking actual focused-test invocation friction; it does **not** prescribe an IDE, shortcut, test runner or universal runtime budget.\n\nDistinguish this **end-to-end feedback outcome** from its narrower causes: test scope (TE-002), incomplete test discovery (TE-005), nonreproducible environment (CI-010), or log noise (TL-005). Do not report a slow but necessary full integration gate merely because its duration exceeds a focused local check.\n\nMeasure end-to-end time from the agent requesting or triggering validation to receiving actionable results, including queue and execution time where relevant. Inspect scope, dependencies, caching and sequencing; compare against focused checks and required final gates. For regression tests, distinguish a short local detect-and-correct loop from delayed application-level testing that makes a failure difficult to attribute to the latest change; measure actual end-to-end feedback, not only test process duration.",
    remediation:
        'Target the measured bottleneck: provide a reproducible focused-check command for ordinary edits; run independent jobs in parallel when safe; eliminate duplicate builds, excessive setup and unrelated work; or use a correctly keyed cache with observable hit rates. Keep appropriately broad integration and release gates, but place cheap actionable feedback earlier in the workflow. Compare end-to-end elapsed time and failure visibility before and after the change; avoid speeding up CI by silently dropping required tests.\n\nIdentify the dominant delay first: queueing, redundant builds, unnecessarily broad test selection, serial job dependencies, cache misses or slow failure reporting. Apply the smallest corresponding change—such as affected-package selection, a meaningful fast test tier, reliable caching or safe parallel execution—while retaining required final gates. Measure the same end-to-end feedback path before and after; do not trade correctness or diagnostic signal for a faster but misleading green check.',
    exceptions:
        'Slow assurance can be justified for long-running integration, performance, security or supported-platform checks when their cost matches the risk and the feedback tier is explicit. Temporary queue congestion or an isolated infrastructure incident is not evidence of systematically inefficient validation.\n\nFull-suite and end-to-end validation remain necessary at appropriate final or integration gates. A slow check may be justified by security, hardware realism, regulatory requirements or a high-risk dependency boundary; performance alone is not evidence that it should be skipped.',
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-2e',
        'the-clean-coder',
        'working-effectively-with-legacy-code',
        'effective-typescript-2e',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-2e',
    'code-complete-2e',
    'effective-typescript-2e',
    'software-engineering-at-google',
    'the-clean-coder',
    'working-effectively-with-legacy-code',
] as const satisfies readonly SignalSetSlug[];
export default signal;
