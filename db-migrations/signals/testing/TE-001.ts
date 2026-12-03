import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/testing/TE-001.md (historical id TE-001; earlier AP-004). */
const signal = {
    slug: 'obsolete-feature-absence-only-tests',
    name: 'Tests Assert Only the Absence of Obsolete Functionality',
    summary:
        'A test suite keeps absence-only checks for retired features without a current product, security or compatibility invariant to protect.',
    source: 'human',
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
        'After a feature is intentionally removed, tests may continue to assert only that its former entry points, pages or symbols do not exist. Such checks become obsolete when no supported contract forbids reintroducing the feature and no surviving consumer depends on its absence. The issue is a mismatch between the test suite and the current requirements, not the mere presence of a negative assertion.',
    consequences:
        'Obsolete absence checks consume CI and review time, couple routine refactoring to decisions that are no longer requirements, and can reject legitimate replacements that happen to reuse a historical name or route. The cost becomes material when these checks must be repeatedly maintained or investigated despite protecting no active behavior.',
    detection:
        'Find tests asserting that a removed route, export, UI control or endpoint is missing, disabled or throws solely because the old implementation was deleted. Trace each assertion to the current requirements, security policy, compatibility guarantees, deprecation commitments and any still-supported caller. Examine test history and neighboring live behavior tests; ask whether restoring a similarly named capability with an intentional new contract would be a real regression. Confirm the finding only when no current invariant is protected and the test incurs unnecessary cost. Do not infer obsolescence simply from assertions of absence: preventing accidental re-enablement of a vulnerable endpoint, forbidden permission or discontinued public API can be a critical contract.',
    remediation:
        'Remove genuinely obsolete tests and associated fixtures together with the superseded behavior. If the desired rule is still relevant, replace brittle implementation-history assertions with a precise current contract, such as authorization denial, absence from a published API schema, a documented deprecation response or a prohibited migration path. Review the change with the feature owner and retain focused regression coverage for current users; run the affected suite and check that the updated tests fail on a deliberate violation of the retained invariant.',
    exceptions:
        'Negative tests are appropriate for security boundaries, privacy guarantees, explicit product exclusions, compliance rules, compatibility removals and migrations that must reject deprecated data. Historical regression tests can also be retained when recurrence is credible and a stable requirement explains why. Deletion alone does not establish that a test has no value.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
