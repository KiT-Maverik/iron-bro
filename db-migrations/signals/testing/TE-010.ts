import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-010.md; original ID TE-010. */
const signal = {
    slug: 'testing-third-party-behavior',
    name: 'Testing Third-Party Behavior',
    summary:
        'Tests reproduce third-party implementation checks without protecting any application-owned integration contract.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Application tests duplicate a library's own unit tests or assert its private implementation details even though the application has no independent responsibility for those details. Such tests may verify React, a UI toolkit or another dependency in isolation while neglecting the application's actual integration contract. This is **misallocated test effort**, not a prohibition on tests that exercise an external API as the application uses it.",
    consequences:
        '- Dependency upgrades break tests tied to vendor internals despite unchanged application behavior.\n- Maintenance and CI time are spent reproducing upstream checks while local mappings, configurations and failure paths remain untested.\n- Mock-heavy tests can give false confidence about the actual integration because they never exercise consumer-relevant semantics.',
    detection:
        "For each suspicious assertion, identify the application's requirement it is intended to protect and whether the tested behavior is under application control. Ask whether a supported vendor upgrade could change that internal detail while preserving every application contract; if so, the assertion may be misplaced. Compare the suite with concrete consumer assumptions such as wrapper configuration, serialization, error mapping, defaults and compatibility. Check whether a focused learning/contract test of the provider's public API is genuinely needed. **Confirm** redundant vendor-internal coverage or harmful coupling, not simply an assertion involving a dependency. CC-032 covers the opposite gap: missing tests for consequential consumer assumptions.",
    remediation:
        'Remove or narrow redundant vendor-internal assertions and redirect effort to the application behavior, adapter, configuration and public provider semantics that the project actually relies upon. Keep focused real-provider contract tests for material assumptions, especially across upgrades, and choose the integration stage that can execute them reliably. Preserve a reproducer when it documents an upstream bug or a documented workaround; do not eliminate valuable boundary evidence for the sake of fewer tests.',
    exceptions:
        'Consumer-specific learning tests, upgrade smoke tests, reproductions for an upstream defect, or tests for an application-owned wrapper are appropriate. Stable public-library semantics may warrant explicit verification when their failure would harm the project. A test is not wasteful merely because its expected behavior is described in vendor documentation.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
