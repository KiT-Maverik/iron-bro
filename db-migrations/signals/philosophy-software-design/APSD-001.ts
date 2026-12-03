import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-001.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-shallow-interface-with-insufficient-abstraction-value",
    "name": "Shallow Interface with Insufficient Abstraction Value",
    "summary": "An active module exposes a comparatively complex interface but hides little meaningful complexity from its consumers.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "api"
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
    "problem": "A module makes callers learn numerous methods, implementation-specific operations, or low-level sequences while providing little useful encapsulation. Consumers still need to understand the underlying mechanism to use the module correctly; the extra interface and navigation cost exceeds the useful abstraction it supplies. This can affect a busy, non-empty class or service, not just an unused tiny class.",
    "consequences": "- Consumers must understand implementation details and coordinate several calls to perform one routine operation.\n- Minor implementation changes propagate through an unnecessarily exposed surface.\n- Many thin functions or classes increase navigation, documentation and API maintenance cost without reducing total cognitive load.",
    "detection": "1. Select an actual common consumer operation and trace the calls and concepts it must understand. Inspect the public signatures, required call order and how much implementation-specific knowledge is left to the caller.\n2. Compare the externally visible interface with the useful policy, invariants or behavior the module encapsulates. Determine whether methods merely expose individual implementation steps, especially when the same callers always invoke them in sequence.\n3. Check representative callers and changes. Confirm that simplifying or combining the interface would reduce their work, without concealing details callers genuinely need.\n4. Do **not** report solely because a file, class or method is short, or because an interface has many methods. Identify a concrete consumer cost and a feasible improved boundary.\n\nThis signal concerns **interface depth**, not merely an almost-empty class (Refactoring.Guru Lazy Class, RG-CS-017), a forwarding middleman (RG-CS-023), or an individual trivial method (RG-RT-001). Prefer the more specific signal when it fully captures the same root cause.\n\n**Different-layer check (Ousterhout, Chapter 7):** trace a common operation through adjacent wrappers. A repeated signature alone does not prove redundancy: dispatchers, alternative implementations and decorators may add meaningful behavior. If the problem is chiefly forwarding, prefer RG-CS-023 or RG-RT-001 over this broader interface-depth signal. **Method-splitting check (Chapter 9):** compare comprehension before and after extraction. A long but cohesive method may be clearer than mutually entangled fragments that require constant back-and-forth navigation; see also unmerged CC-045.\n\n**Hard-to-describe countercheck (Ousterhout, Chapter 15.3):** try explaining the _complete, observable_ contract of one API in a short, caller-focused statement. If the contract inevitably demands a long list of special cases, order dependencies or implementation details, test whether the API itself can be simplified. Conversely, an overly short or incomplete comment is not evidence of a deep module, and a long comment may be justified by inherently complex external semantics. Use actual consumer friction as the reporting criterion, not comment length alone.\n\n**Accessor and critical-path counterchecks (Ousterhout, Chapters 19–20):** one public getter/setter per internal field may expose representation with little abstraction value. Confirm actual consumer work, unsupported mutations or compatibility costs; legitimate read-only properties and framework protocols are exceptions. The RAMCloud Buffer case also demonstrates that multiple shallow forwarding layers can impose measured overhead on a high-frequency path. If the decisive evidence is redundant work on a proven hot path, prefer APSD-013 and performance measurements, rather than applying this generic shallow-interface signal twice to the same defect.\n\n**Common-case overexposure check (Summary of Red Flags):** trace the simplest intended operation for a normal consumer. If that caller must understand unusual flags, exceptional options, internal helper methods or rarely used protocol steps merely to use the common feature correctly, the interface may be too shallow or overexposed. Confirm an actual consumer burden and a viable simpler entry point; powerful specialized options can remain available through an advanced path without polluting the normal one. Prefer APSD-004 where the issue is specifically a needlessly caller-supplied value.",
    "remediation": "Redesign around a small number of coherent, complete operations for common tasks. Move relevant handling into the module that owns the mechanism; hide internal storage details and mechanical sequencing, while keeping necessary user decisions explicit. Merge or remove layers only when this genuinely simplifies consumers and preserves contracts. Test common call paths before changing public interfaces.",
    "exceptions": "Thin ports, security gates, interoperability adapters, stable compatibility facades, intentionally composable primitives and interface contracts for multiple independent implementations can justify a small implementation or a broad surface. A larger module is not automatically deeper, and unnecessary centralization can damage separation of concerns.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
