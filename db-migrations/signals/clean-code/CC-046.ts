import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-046.md; database identity is allocated on import. */
const signal = {
    slug: 'central-error-registry-couples-independent-components',
    name: 'Central Error Registry Couples Independent Components',
    summary:
        "An application-wide shared error-code declaration forces unrelated modules to depend on and change with each other's failure vocabularies.",
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Unrelated components must import one broad, centrally maintained enum or constants module containing every error code in the application. Adding a component-specific error requires changing a shared declaration and can force many unrelated consumers to recompile, redeploy, update exhaustive switches or coordinate release schedules. The book calls this an **error-code dependency magnet**. The actionable defect is the demonstrated dependency and change fan-out, **not using error codes instead of exceptions**: typed errors, status enums and explicit result contracts are often preferable or required in modern languages.',
    consequences:
        '- Independent modules depend on unrelated error variants and their evolution.\n- Teams may reuse an inappropriate generic error value to avoid changing the shared contract.\n- Exhaustiveness checks or versioned clients can experience unnecessary failures when an irrelevant error variant is added.',
    detection:
        'Chapter 8 of the second edition revisits the shared `error.h` registry: historically, adding an unrelated error forced large C recompilations, while a modern Java enum may not cause that same rebuild fan-out and a Go-style error interface may isolate declarations. Verify the **actual language, compiler, type exhaustiveness and deployment coupling** before claiming that any central error enum causes global recompilation.\nIdentify a central error identifier declaration and trace which components own and import its variants. Check whether additions to one bounded component force source, deployment, schema or public contract changes in otherwise unrelated components. Inspect versioning and exhaustiveness semantics: compile-time failure after a new variant may be intentional for a **closed** API, not evidence of bad design. Confirm actual change propagation or a credible near-term extension requirement; a small stable protocol code list is not a defect. Distinguish from **CC-030** (the taxonomy cannot express caller recovery decisions), **CC-011** (generic symbol owned by an unrelated specialized module), **AR-018** (private imports across package boundaries), and **RG-RT-021** (ambiguous sentinel returns).',
    remediation:
        'Keep error types/codes scoped to the component that owns them and translate to a stable **caller-relevant** error contract at the appropriate public boundary. Use an extensible tagged error, namespaced codes or a deliberate versioned shared protocol where required; preserve useful machine-readable classifications and causes. Migrate affected consumers carefully, including exhaustive handling, error serialization, compatibility guarantees and tests. Do not mechanically replace typed error outcomes with unchecked exceptions.',
    exceptions:
        'Closed discriminated unions, complete API error catalogs, protocol-mandated status codes and exhaustively checked public contracts intentionally centralize failure variants. In a tightly coupled application, one shared list may be simpler and safer than distributed declarations. Confirm an actual modularity or compatibility cost before recommending fragmentation.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
