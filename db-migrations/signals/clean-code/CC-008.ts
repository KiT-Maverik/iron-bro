import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-008.md; database identity is allocated on import. */
const signal = {
    slug: 'non-universal-capability-in-base-abstraction',
    name: 'Non-Universal Capability in Base Abstraction',
    summary:
        'A general interface or base type exposes an implementation-specific operation that some legitimate implementations cannot honor.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A shared abstraction promises behavior that belongs only to a specialized implementation. Implementations that cannot fulfill the contract return meaningless placeholders, throw unexpectedly or inherit unused members. The book's example concerns a generic container interface that exposes capacity information even though some valid implementations do not have a fixed capacity. The real issue is **a contract that lies about supported capabilities**.",
    consequences:
        '- Callers mistake implementation-specific details for universally reliable behavior.\n- New implementations require dummy methods or special-case checks, eroding substitutability.\n- Changes to infrastructure details propagate into public domain-facing contracts.',
    detection:
        "Inspect the methods, constants, naming and semantics of a general interface/base class and compare them with at least two legitimate implementations or credible extension points. Find members that some implementations must fake, reject, or interpret inconsistently. Trace whether consumers depend on that promise. Check whether the type's name or signatures advertise an incidental concrete representation: Chapter 16 renames abstract `SerialDate` to `DayDate` because its clients need a day-based date contract, not a promise about serial-number storage (p. 271). A name alone merits a finding only when it creates a material mismatch with the supported abstractions or misleads real consumers. Check whether public names commit to a lower-level representation (for example, phone numbers) even though legitimate implementations support other connection mechanisms. **Confirm** a violated shared contract; a specialized abstraction with intentionally constrained implementations is not defective. Distinguish from **AR-017**, which addresses accidental public API growth, and **AR-003**, which addresses build-time implementation logic leaking into runtime.",
    remediation:
        'Move the specialized capability to a narrower interface or capability-specific adapter; rename representation-specific method and parameter names when a shared abstraction must support a broader contract; for example, keep ordinal/serial encoding private to its owning implementation where consumer behavior need not depend on it; let consumers request it only where applicable. If all actual implementations require the capability, rename or narrow the base contract rather than introducing needless inheritance. Keep implementation constants and internal utilities inside the owning module; preserve behavior and compatibility for existing callers.',
    exceptions:
        'Sealed families of implementations with identical supported capabilities can share a richer interface. Capability negotiation or explicit results can be valid when specialization is inherently dynamic and clearly documented.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
