import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-009.md. */
const signal = {
    slug: 'missing-local-ci-parity',
    name: 'Missing Local-CI Parity',
    summary: 'Local checks differ from CI and create unexpected integration failures.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A developer's documented local validation is intended to predict a corresponding CI gate, but the two paths exercise materially different configurations, dependencies, fixtures or behavior. A local pass then gives misleading confidence about an otherwise comparable CI run. This is an **unintended parity gap**, not a demand that local and CI test matrices be identical.",
    consequences:
        '- A change passes the promised local preflight yet fails on CI because the commands, inputs or environments have diverged.\n- Developers and agents spend extra cycles debugging failures that could have been reproduced locally.\n- Workarounds tailored to one environment can hide an actual cross-environment defect rather than restore reliable validation.',
    detection:
        'Identify the precise local command and CI job that are expected to provide equivalent assurance for the same revision. Compare the executed command graph, working directory, compiler/runtime settings, environment variables, dependency and lockfile resolution, test discovery, fixtures, external services, locale, operating-system assumptions and secrets substitution. Reproduce the divergence or cite a concrete failure where local verification passed but the intended equivalent CI check failed **because of a difference between these paths**.\n\nAppendix A (pp. 197–198) reports environment differences as a common source of CI build failures. Do not ascribe a CI-only failure to parity without tracing its cause. A CI job that deliberately adds platform matrices, security scans or expensive integration scenarios is not a local-equivalent gate merely because both are called "tests." CI-010 instead addresses the inability to reproduce a declared validation environment **across repeated runs**, even when local/CI differences are not involved.',
    remediation:
        'Share canonical scripts and version/configuration declarations where equivalent checks are intended; document required environment inputs; provide containerized or otherwise reproducible local equivalents for expensive infrastructure when proportionate. Restore fixture parity and align the relevant dependency/toolchain versions, or explicitly rename and document distinct gates if equivalence was never intended. Verify the previously divergent case locally and in CI at the same revision without weakening either gate.',
    exceptions:
        'CI may intentionally test more platforms, production-like services, permissions or security conditions than are feasible locally. Such differences are healthy when clearly scoped and the local command makes no misleading parity promise. A failure caused by actual source defects, flaky tests or a transient provider outage alone does not establish this signal.',
    supportingPublications: ['the-clean-coder'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['the-clean-coder'] as const satisfies readonly SignalSetSlug[];
export default signal;
