import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-021.md; original ID TE-021. */
const signal = {
    slug: 'non-representative-test-fixtures',
    name: 'Non-Representative Test Fixtures',
    summary: 'Synthetic fixtures omit production-contract properties essential to meaningful testing.',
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
        'A test fixture omits or misrepresents an input property that determines the documented behavior under test. Examples include invalid lifecycle state, unrealistic data cardinality, missing locale-dependent cases, a fabricated lookup vocabulary or identical field values that conceal swapped arguments. The failure is **lost discriminating power for a known contract**, not failure to imitate production data in every detail.',
    consequences:
        '- A plausible regression passes because the fixture never reaches the meaningful boundary, state transition or variation in user-visible behavior.\n- Data-dependent performance, database integrity and cross-language behavior can appear correct under simplified inputs that exclude the risk.\n- Agents may overstate test assurance when the fixture is too convenient to reveal the specific defect the suite claims to prevent.',
    detection:
        'For performance-sensitive database code, confirm that fixtures represent **cardinality, data distribution, relationship fan-out and long-term growth**, not just correct entity shapes. Tiny datasets can hide missing access paths or query plans whose cost becomes material at scale. Use synthetic/anonymized data when real production records are sensitive; a small focused unit fixture is still appropriate when performance is not under test.\nIdentify the behavior or contract under test and inspect which fixture attributes can actually influence it. Check schema validity, boundary values, lifecycle state, precision and representations where relevant. Use **distinct values** for fields that might accidentally be interchanged, and use non-integer/edge examples when they would expose a lossy conversion. Confirm the test reaches the intended branch rather than merely executing the line.\n\nA minimal fixture is desirable when omitted attributes cannot affect the guarantee. Intentionally invalid data is correct for a negative test. A fake must reproduce only the behavior significant to this contract; for missing real-engine constraint verification, use SQLA-025. Do not require wholesale copying of production entities or random variation without diagnostic purpose.\n\n**Discriminating scenario data (Khorikov, Ch. 3):** For a business rule with several meaningful input partitions, compare the fixture cases with the stated boundary: e.g., a delivery date that is too early versus the first accepted date. A parameterized test may group equivalent scenarios but becomes opaque when an expected Boolean or several parameters hide the purpose of the accepted/rejected cases. Prefer explicit, readable boundary expectations or separate positive tests when that makes the contract clear. Do not label a small fixture incomplete just because it omits fields that cannot affect the tested behavior.\n\n**Database reference rows and data resets (Khorikov, Ch. 10):** If the application requires a fixed lookup vocabulary to function, verify that disposable test databases load the same authoritative, versioned reference records that production expects. A fixture reset which silently removes or invents those rows can yield unrealistic success or missing foreign-key behavior. Separate invariant reference data from ordinary mutable test records; a minimal fixture remains preferable when the omitted columns and rows cannot affect the asserted contract.\n\n**Representative-user check (Software Engineering at Google, Ch. 4):** Where the product explicitly serves varied user populations, languages, environments or accessibility needs, inspect whether evaluation cases cover *known, behavior-relevant* variations. Check documented target populations and intended evaluation behavior before asserting a gap; absence of demographic labels in a repository is not proof of inequity, and the reviewer should not infer sensitive characteristics from people or images. The actionable finding is a missing discriminating test case for a demonstrated product requirement, not a demographic quota or a claim about model performance without evaluation data.',
    remediation:
        'First articulate the behavior and plausible wrong implementation the test must distinguish. Add the smallest valid fixture or parameter set that exercises that boundary: distinct fields where swaps matter, representative cardinalities for query plans, real reference-data contracts for integrations, and relevant locale/accessibility cases for stated user requirements. Keep deliberately invalid fixtures in negative tests; separate costly large-data or real-engine checks from narrow unit tests. Verify that the original plausible bug now makes a test fail, without copying sensitive production records or multiplying irrelevant test cases.\n\nConstruct the smallest valid fixture that still distinguishes plausible wrong behavior. Keep scenario-significant inputs explicit; for an invalid-field test start from a valid object and vary the targeted attribute. Add representative boundary/precision/lifecycle examples only where the contract calls for them. Test database-owned semantics separately against a compatible engine instead of making every focused fixture realistic in every detail.',
    exceptions:
        'Minimal, synthetic and deliberately simplified fixtures are preferable when excluded properties cannot affect the claimed behavior. Boundary-focused unit tests should not be required to mirror production volume; large-scale realism belongs only where the assertion depends on it. It is not valid to infer demographic or accessibility shortcomings from missing labels absent a documented behavioral requirement or credible evaluation evidence.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'release-it-1e',
        'xunit-test-patterns',
        'working-effectively-with-legacy-code',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'release-it-1e',
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
