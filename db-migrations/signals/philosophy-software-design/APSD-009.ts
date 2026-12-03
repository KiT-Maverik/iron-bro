import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-009.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-public-api-omits-consequential-behavioral-semantics",
    "name": "Public API Omits Consequential Behavioral Semantics",
    "summary": "An exposed operation leaves behavior necessary for correct use unspecified by its signature, types or discoverable interface contract.",
    "source": "ai",
    "category": "MNT",
    "areas": [
        "api",
        "documentation"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A public method, data type or service operation has behavioral semantics that callers must understand, but its exposed contract does not specify them and they cannot be established safely from types or conventional language semantics. Examples include whether a range's end is inclusive, what an omitted key or `null` result means, ownership of returned memory, units of a value, observable side effects, concurrency guarantees, and exceptional or partial results. Callers are forced to read implementation details or guess at behavior that should be part of the abstraction.",
    "consequences": "- Different callers can make incompatible assumptions while compiling successfully against the same interface.\n- Implementation refactors or alternate implementations can silently change externally observable behavior.\n- Agents and maintainers must inspect internals or reconstruct past intent to use the abstraction correctly; contract tests may omit consequential cases.",
    "detection": "1. Identify a supported externally consumed operation or data shape and the relevant callers, not every private helper.\n2. List the behavioral facts callers need to invoke it safely: argument domains and relationships, units, ordering, lifetime/ownership, side effects, normal and exceptional outcomes, and important blocking or concurrency behavior.\n3. Check whether those facts are already clear from enforced types, canonical schemas, language/SDK conventions, nearby interface documentation or directly discoverable contract tests.\n4. Find at least one consequential unresolved ambiguity, then follow representative uses to show plausible incompatible interpretations, error-prone assumptions or change risk. For instance, is an `end` index excluded or included? Does a `getNext()` null mean completion or failure? An agent should not invent a missing contract based only on a short signature.\n5. Report the missing *consumer-required* semantics rather than proposing boilerplate comments for every field or method.\n\n**Boundary:** DO-002 covers important contracts already documented but hard to discover; CX-003 covers confirmed knowledge not durably recorded; CC-005 (in unmerged Clean Code PR #31) concerns an implementation that violates an actual public behavior expectation. This signal concerns an *unresolved observable contract* and must not generate multiple findings for the same root cause.\n\n**Event-driven contract check (Ousterhout, Chapter 18.2):** an event-handler interface may need to state the invocation trigger, execution context/thread, allowed repetition or reentrancy, and relevant lifetime/cancellation behavior when those facts affect callers. Trace event registration and dispatch, plus any constructor that starts long-lived background threads, to determine which consumer-observable semantics remain unstated. The book's transport-failure notifier and RaftClient examples illustrate potentially surprising invocation and process lifetime. An event loop is not inherently a defect; do not require internal scheduling details that are not part of the supported contract. For hidden *mandatory business work* behind a listener, prefer the specific RG-DP-009 signal from the sibling design-pattern catalog.",
    "remediation": "Express the missing semantics at the narrowest authoritative interface point. Prefer type-level constraints, schema validation, domain-specific units, explicit result variants and checked invariants where practical; use concise documentation for behavior that types cannot convey. Specify edge cases, side effects, preconditions and caller-visible failures, but do not expose irrelevant algorithms. Add representative contract tests and verify all implementations and consumers against the clarified agreement. Avoid independently maintained copies.",
    "exceptions": "Private self-evident helpers, universally established language conventions and intentionally experimental interfaces may need no additional prose. Some contracts are already specified by linked protocols, normative schemas or enforced types. Performance, retry, allocation and other implementation details belong in a consumer contract only when externally promised or materially observable. A compact API without comments is not by itself a defect.",
    "supportingPublications": [
        "a-philosophy-of-software-design",
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design","code-complete-2e"];
export default signal;
