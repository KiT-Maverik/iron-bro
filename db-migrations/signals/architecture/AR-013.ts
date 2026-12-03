import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'defensive-overengineering',
    name: 'Defensive Overengineering',
    summary:
        'Fallbacks and redundant checks compensate for poorly expressed invariants rather than preventing invalid states.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A meaningful invariant is supposed to hold inside a trusted part of the system, but normal internal paths repeatedly compensate for values that violate it. Instead of preventing or exposing the invalid state at its owner, callers add default values, substitute objects, impossible-state branches or repeated checks. These guards conceal a missing contract and allow different callers to interpret the same invalid state differently. A fallback is suspect only when the state **should not be reachable under the supported contract**.

Repeated fallback branches, defensive defaults and checks attempt to compensate for invalid or poorly defined states **inside a trusted operation**, rather than establishing and preserving a clear invariant at the appropriate boundary. Different layers may each handle a condition that should be impossible after validation, or ordinary expected outcomes may be modeled as exceptional failures and repeatedly caught. The issue is misleading protection after establishing a real contract, not defensive programming itself.`,
    consequences: `- The original invalid value or broken transition survives unnoticed, so a later path can fail far from its cause.
- Multiple compensating branches can produce inconsistent results and accumulate whenever another consumer is added.
- Legitimate faults may be reported as success-like behavior, making incident diagnosis and regression tests unreliable.

- Inconsistent fallbacks can turn violated invariants into plausible but incorrect data, making root defects harder to locate.
- Every redundant branch adds a path to maintain and test; callers may handle supposedly identical states differently.
- Repeated safeguards obscure ownership of validation or recovery. Removing the wrong guard later may bypass a necessary security, concurrency or failure boundary.`,
    detection: `Identify the exact invariant and who owns it. Trace a representative fallback backwards to each producer or trust boundary; determine whether invalid input is expected there, whether the fallback is reachable, and whether it conceals a contract violation or provides documented recovery. Inspect tests, types, validation, logs and callers for evidence that the prohibited state can enter an allegedly valid internal path. **Confirm** a credible path to invalid state and a compensating check that masks it; counting null checks, guards or lines of defensive code is insufficient. Prefer **AR-014** when the primary defect is silent failure suppression, **CC-017** when the dominant issue is a required invariant left unenforced, and **TL-003** when the additional check merely duplicates a proven authoritative validation boundary.

1. Trace a representative value from its input or trust boundary to the guarded branch. Determine which invariants are actually enforced by types, validation, transaction rules or prior checks.
2. For each fallback or repeated guard, identify its exact possible state or failure. Establish from code or tests whether that state can still arise after the claimed guarantee, and whether the branch changes observable behavior.
3. Distinguish wasteful checks from protection against untrusted input, races, cancellation, stale state or a different caller contract. Similar conditions can guard **different moments or trust boundaries**; syntax is not evidence of redundancy.
4. Inspect whether a default such as empty data or success-shaped status conceals a programmer defect or operational failure. When the decisive problem is a lost error, prefer AR-014 Silent Failure Suppression rather than reporting twice.
5. Evaluate a simpler contract and boundary. Confirm that removing the branch preserves legitimate failure handling and clarifies ownership. If reachability or intent remains unknown, describe the evidence gap rather than claiming redundancy.

**Exception-semantics check (Ousterhout, Chapter 10):** a routine condition may sometimes be included in a successful operation's contract, as with an idempotent \`ensureAbsent\` operation on already absent data. That does not justify ignoring authorization failures, missing critical data or unavailable dependencies. Prefer the sibling routine-exception signal when exceptions are used for ordinary control flow. APSD-007 instead concerns an unnecessarily distinct *valid state representation*.`,
    remediation: `Enforce the invariant where values are created, parsed or transitioned: use validation at genuine untrusted boundaries, appropriate domain types or constructors, or a focused state-transition guard. Replace silent internal compensation with an explicit error when the contract should make the state impossible. Remove only guards proved redundant after checking external callers, compatibility and failure recovery. Add a regression test showing the invalid state is rejected at its owner and that legitimate fallback paths still work.

Express invariants at the owner or ingress boundary using a type, validated constructor, explicit result variant or well-defined idempotent operation when its semantics permit it. Remove downstream guards only when the invariant actually makes them unreachable; centralize meaningful failure handling at an appropriate boundary rather than replacing errors with defaults. Test normal, invalid-input and fault-injection behavior for each altered path. Preserve error propagation, transaction cleanup, cancellation, concurrency rechecks and trust-boundary validation where needed.`,
    exceptions: `External input, stale persisted data, version-skewed clients and unreliable dependencies may require defensive validation and graceful degradation even in well-designed code. A documented default, optional value or recoverable failure is not an illegal state. Runtime checks may still be essential when static types cannot enforce a property across process or trust boundaries; never remove a protective check just to make the code shorter.

Checks at external boundaries, defense in depth across trust zones, concurrency rechecks, transient-failure handling and intentional compatibility fallbacks can be essential. Similar checks may protect independent invariants or serve different callers. If the system cannot guarantee an assumed invariant, retaining the guard is safer than simplifying prematurely.`,
    supportingPublications: [
        'code-complete-2e',
        'agent05-github-3da62bf3fcfd2034de41f30d920d2739e566171f-skill-md-1i802mu',
        'a-philosophy-of-software-design',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'a-philosophy-of-software-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
