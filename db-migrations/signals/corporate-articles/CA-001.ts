import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Editorially reviewed from signals/corporate-articles/CA-001.md. */
const signal = {
    slug: 'corporate-tests-encode-incorrect-behavior',
    name: 'Tests Encode Incorrect Behavior',
    summary:
        'Tests freeze an existing implementation defect as the expected result rather than validating the independent behavior contract.',
    source: 'ai',
    category: 'TST',
    areas: ['tests', 'agent-workflows'],
    problem:
        'A generated test derives expected results exclusively from the implementation or its current output. When that implementation is wrong, the test can codify the defect as intended behavior instead of detecting a contract violation.',
    consequences:
        'Corrective changes can fail against stale assertions, while a green suite gives misleading acceptance evidence. Future changes become harder to evaluate because the test oracle has no independent authority.',
    detection:
        'Inspect new and changed assertions, fixtures, snapshots and golden outputs. Identify their oracle: approved specification, ticket acceptance criteria, protocol, domain invariant or an explicit stakeholder decision. Compare expectations against boundary and historically failing cases, and distinguish tests based only on current output from independent acceptance checks. When safe, use a controlled known-bad implementation or mutation to see whether the test identifies the violation. Report a defect only if an assertion contradicts an established contract, or the suite purports to prove correctness without a validated oracle; request clarification when the contract itself is unknown.',
    remediation:
        'Express acceptance expectations from independently confirmed behavior, preserve or add representative regression scenarios and review the intended result before updating snapshots. If the requirement intentionally changed, document the decision and adjust tests accordingly, then confirm the corrected implementation and test suite agree.',
    exceptions:
        'Characterization and snapshot tests may intentionally capture existing legacy behavior for migration or compatibility comparison. Such tests are useful when their role is explicit and they are not misrepresented as proof of the desired behavior.',
    supportingPublications: ['microsoft-copilot-dotnet-runtime-ten-months'],
    reporter: null,
} satisfies PublishedSignalSeed;

/** The cited Microsoft engineering article supports this specific signal. */
export const signalSetSlugs = ['company-microsoft'] as const satisfies readonly SignalSetSlug[];

export default signal;
