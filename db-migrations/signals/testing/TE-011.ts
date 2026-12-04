import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-011.md; original ID TE-011. */
const signal = {
    slug: 'implementation-coupled-tests',
    name: 'Implementation-Coupled Tests',
    summary: 'Tests assert private call sequences or implementation details instead of stable behavior.',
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
        'Tests assert incidental private implementation calls or internal sequencing instead of a stable observable behavior or collaboration contract, so behavior-preserving refactors can break the suite without detecting a product defect.',
    consequences:
        '- Harmless refactors break tests without changing public behavior.\n\nBecause tests assert internal call sequences or transient object shape rather than observable outcomes, harmless refactoring forces test rewrites; brittle tests may also pass when the user-visible contract is broken but the mocked collaboration sequence is unchanged. Review and CI costs increase without proportional fault detection.',
    detection:
        "Identify the supported result or external interaction a test purports to protect. Inspect expectations about private call order, collaborator choreography, incidental serialization, formatting and object internals. Would a refactor preserving the supported contract make the test fail? If so, determine whether the asserted detail was truly part of the contract or just one implementation.\n\nState verification is suitable for observable postconditions; a spy or mock is suitable for a required indirect output. The presence of mocks or exact interactions is not proof of overspecification: payment requests, external event payloads or required ordering may be contractual. Use TE-039 if a _required_ outward effect is missing, rather than penalizing legitimate behavior verification.\n\nThe _Clean Code_ sources give another concrete check: if harmless UI wording changes or internal class/signature restructuring force many behavioral test rewrites, determine which assertions target incidental structure rather than an approved output. A test that only checks collaborator calls may also stay green when the actual promised result is wrong.\n\n_Your Code as a Crime Scene_ adds a change-coupling check: inspect repeated synchronized changes to higher-level fixtures when a private storage representation or intermediate format evolves. Identify the specific non-contractual representation assumption; test/code co-change frequency by itself is not evidence of poor testing, and a genuinely public wire format remains a valid contract.\n\n**Contract-versus-implementation test (Khorikov, Chs. 4–5):** Identify exactly which externally significant result should remain stable after an internal refactor. Comparing production source text, a renderer's internal subrenderer collection or an exact generated SQL statement often tests incidental implementation rather than a user-visible result. For test doubles, distinguish a stub that supplies an incoming query result from a mock that records an outgoing command: verifying how often the stub was queried typically couples the test to an intermediate step. Conversely, verifying a required email, event or other externally observable effect can be a legitimate contract check. For an application-owned database hidden from clients, SQL call details are generally changeable even when persistence outcomes are not.\n\n**Mock location at the system edge (Khorikov, Ch. 9):** When asserting a notification or third-party command, trace the chain from the controller through the application's adapters to the actual external system. A mock attached to an internal intermediate component may over-specify implementation and skip application-owned translation logic. If the wire or protocol message itself is contractual, verify at the boundary closest to the external system (often an owned adapter or a recording spy), including meaningful payload and required/forbidden calls. When only an abstract semantic event matters, a higher-level check may be enough; do not mandate exact serialization or call counts for diagnostic logging, whose output is not a stable supported contract.\n\n**Private-member assertion check (Khorikov, §§11.1–11.2):** Inspect reflection, private-method invocation, test-only accessors and direct assertions on internal status fields. Verify whether the asserted value is actually part of a supported client contract; when clients observe only a changed discount, a test that reads a private status enum may fail on a valid representation refactor while a discount assertion preserves the intended guarantee. A private constructor required by an ORM or factory is a legitimate framework-facing contract, not automatically an implementation detail; test its invariant-preserving behavior at the appropriate boundary. Do not insist on exposing arbitrary private fields or break legitimate encapsulation merely to satisfy tests.\n\n**Observable-outcome versus interaction check (Software Engineering at Google, Chapters 12–13):** for a test that verifies `database.put(...)` or a sequence of collaborator calls, ask whether a changed internal implementation can preserve the externally required outcome while breaking the test, or whether a required side effect could be lost while the mocked call still occurs. Prefer outcome/state verification when the public API makes it available. Explicit interaction verification remains appropriate when the interaction itself is the contractual side effect (such as sending a message or logging an access event). Distinguish required external sequence from incidental helper order.",
    remediation:
        'Assert stable externally observable results or postconditions where possible. When an interaction itself is contractual, capture and verify its meaningful payload, recipient, occurrence or order only to the extent required. Avoid coupling tests to private method calls or full representations containing irrelevant fields. Retain real integration checks for production wiring, and verify the refactor by showing that an innocuous implementation change does not break the test.\n\nDuring migration, confirm a behavior-preserving internal refactor no longer breaks the test and a deliberately incorrect contractual result still does. Keep explicit ordering checks for genuine protocols and security boundaries.\n\nWhen fixtures repeatedly mirror non-contractual storage shapes, centralize the technical fixture representation in a focused builder or conversion boundary while keeping the expected business outcome independent and explicit.',
    exceptions:
        'Internal call verification is appropriate when the collaboration itself is contractual.\n\nThe source distinguishes duplicated business expectations from repeated technical fixture representation; abstracting domain expectations can weaken independent oracles even when deduplicating technical setup is useful.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'xunit-test-patterns',
        'clean-code-2e',
        'ub-mode-guide-rev-3da62bf',
        'clean-architecture',
        'microsoft-copilot-dotnet-runtime-ten-months',
        'your-code-as-a-crime-scene',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'xunit-test-patterns',
    'clean-code-2e',
    'clean-architecture',
    'company-microsoft',
    'your-code-as-a-crime-scene',
] as const satisfies readonly SignalSetSlug[];
export default signal;
