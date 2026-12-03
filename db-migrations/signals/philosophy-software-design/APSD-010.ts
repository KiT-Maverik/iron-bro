import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-010.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-implementation-mechanics-presented-as-a-public-api-contract",
    "name": "Implementation Mechanics Presented as a Public API Contract",
    "summary": "Public interface documentation describes private execution mechanics as if clients need or may depend on them, obscuring the actual stable abstraction.",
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
    "problem": "Documentation presented to consumers as a class or method contract is dominated by private implementation facts—internal RPC names, queue sizes, storage representations, thread scheduling details or low-level helper calls—that users neither need nor should rely on. Meanwhile, meaningful external behavior is hidden among those details or absent. This conflates a stable interface promise with incidental implementation choices.",
    "consequences": "- Consumers may depend on accidental mechanics, making valid implementation changes seem like API breakages.\n- API documentation becomes harder to scan for real guarantees, preconditions and failure behavior.\n- Routine internal refactoring leaves public comments stale even when the observable contract is unchanged.",
    "detection": "1. Select a _publicly consumed_ API and read the interface documentation without first interpreting the method body.\n2. Separate caller-observable guarantees from private mechanism descriptions. Look for private RPC identities, internal constants, data structures, parallelism controls or implementation call graphs in interface comments.\n3. Check actual consumers and stable requirements. Confirm the named mechanics are **not** needed to use the API or to understand promised performance, threading, resource usage or failure characteristics.\n4. Verify a concrete maintenance or consumer-interpretation cost: misleading dependency, missing usable contract, or outdated documentation after a legitimate internal change. Do not report merely because a technical term appears in Javadoc.\n5. Determine whether the documentation can describe the abstraction in caller terms while retaining implementation notes locally.\n\n**Boundary:** DO-001 addresses content that merely repeats obvious code or generic filler. APSD-009 addresses consequential externally visible semantics that are _missing_. APSD-001 concerns a shallow interface whose abstraction itself is weak. This signal specifically diagnoses **private implementation details incorrectly presented as consumer-level documentation**; avoid duplicate reports for one flawed interface.",
    "remediation": "Rewrite the public contract to state the purpose of the abstraction, caller-visible behavior and supported guarantees. Move useful internal algorithm, RPC, scheduling or data-structure explanation next to its implementation or its canonical design note. Document operational properties such as blocking, latency limits or concurrency _when clients actually rely on them_, without unnecessarily freezing the implementation mechanism. Preserve references to a single authoritative cross-module design decision.",
    "exceptions": "Low-level libraries, protocol adapters, debugging APIs and performance-sensitive components may intentionally guarantee storage format, concurrency, allocation or transport semantics. A developer-oriented implementation guide can legitimately explain mechanisms if it is clearly separated from the public interface contract. A detailed comment is appropriate when the external behavior is genuinely complex, not automatically a sign of bad documentation.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
