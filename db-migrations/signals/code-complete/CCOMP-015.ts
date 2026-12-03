import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-015.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-caller-side-setup-and-takedown-ceremony-hides-an-operation-s-real-contract",
    "name": "Caller-Side Setup and Takedown Ceremony Hides an Operation's Real Contract",
    "summary": "Callers repeatedly construct and unpack temporary state solely to adapt to an operation's mismatched interface, introducing redundant work and hidden state-transfer obligations.",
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
    "problem": "A routine's public shape forces its **ordinary callers** to perform a recurring ceremony that contributes no domain behavior: allocate or construct a temporary object, copy a group of available fields into it, invoke a method, copy mutated fields back out, and possibly destroy the temporary. Or callers that already possess a coherent value object are repeatedly forced to extract and pass its constituent fields. The interface exposes **data-conversion mechanics and output synchronization** that its actual abstraction should own.\n\nMcConnell's withdrawal-processing example demonstrates both directions: an operation unnecessarily requiring a temporary transaction wrapper, and an operation needlessly forcing callers to unpack an existing transaction. The book explicitly notes that either interface might be appropriate in a different context. **The smell requires repeated, avoidable mismatch with the supported caller contract**, not a preference for parameter objects or primitive arguments.",
    "consequences": "- Callers can omit a field, transpose values, or forget a required copy-back step, leaving partial or stale state.\n- Every change to the operation's input/output contract requires coordinated ceremonial edits across consumers.\n- Temporary object construction, allocation and cleanup can obscure ownership, errors and output semantics.\n- The public interface communicates implementation mechanics rather than a coherent, stable domain operation.",
    "detection": "1. Inspect representative call sites for repeated setup–call–takedown sequences: constructing short-lived containers, invoking setters, copying results back into the original state, or unpacking the same cohesive object into many primitives.\n2. Identify what data the caller **naturally owns before and after the call**. Compare this with the operation's real domain abstraction and the actual transformation it performs.\n3. Look for material repeated conversion work, missed copy-back obligations, surprising mutation, or multi-site changes required whenever the operation evolves. Confirm the ceremony is not the operation's intended protocol.\n4. Compare at least two interface alternatives: receiving an existing cohesive object; accepting specific domain inputs and returning a clear result; or moving controlled construction/conversion inside the operation. Check aliasing, validation and ownership implications before recommending a shape.\n5. Distinguish from **RG-CS-004** (a confusing long parameter list), **CC-018** (unsafe hidden temporal operation order), **CCOMP-006** (unclear ownership of explicitly released resources), and **RG-RT-016** (ambient, missing call inputs). Report the actual contract misfit, not several names for one operation.",
    "remediation": "Align the operation's signature with its intended domain abstraction and the form in which important callers already hold the data. Accept an existing value object when it is truly a cohesive dependency, or accept explicit domain parameters and return a typed result when callers do not need object identity. Encapsulate required transformation/cleanup inside a clearly owned boundary. Preserve validation, error handling and caller-visible mutations while migrating call sites; verify that the new interface eliminates the ceremonial conversion without broadening coupling.",
    "exceptions": "FFI marshaling, serialization, transactional staging, adapters between independent protocols, GPU/native buffers and legitimate builder protocols may require deliberate setup and teardown. A single trivial conversion, a necessary domain transaction object or a stable framework integration does not imply a bad interface. Introducing a broad context object merely to shorten a call can make dependency visibility worse.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
