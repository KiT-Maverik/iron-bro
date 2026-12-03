import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-054.md; database identity is allocated on import. */
const signal = {
    slug: 'core-business-policy-depends-on-outer-layer-implementation-types',
    name: 'Core Business Policy Depends on Outer-Layer Implementation Types',
    summary:
        'Domain entities or use cases import UI, database, transport, or framework implementation types, making core behavior depend on replaceable delivery details.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'database'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A business policy or use case that is supposed to remain independent of delivery and persistence technology imports concrete UI, ORM, HTTP, database, framework, or transport types. A replaceable outer implementation can then force changes to otherwise stable policy code. The second edition's Dependency Rule (Chapter 27) and architecture examples in Chapters 3 and 23–26 concern this _direction of source dependencies_, not a mandatory number of layers. The issue must be grounded in an actual intended independence boundary and material coupling.",
    consequences:
        "- Domain behavior cannot run or be tested without unrelated infrastructure, lifecycle objects, or framework initialization.\n- Changes to databases, delivery channels or external protocols force edits in business policies.\n- The application's central rules become difficult to reuse in non-HTTP, offline, batch or alternative persistence scenarios that are actually supported.",
    detection:
        "**Leaky interface extraction (van Deursen & Seemann, Ch. 6):** Even a newly extracted interface can continue exposing an outer framework through its property/return types (e.g., a domain-facing request context returning a concrete HTTP context). Verify whether core policy actually needs those transport details; recursively mirroring every framework interface is not necessarily a useful fix. Prefer a focused capability contract that expresses the consumer's real need, such as checking a domain permission, when the policy needs to function independently of HTTP. Do not condemn transport-specific code that legitimately owns the HTTP boundary.\n\n**DI dependency-graph review (van Deursen & Seemann, Chs. 2–3):** Examine the _source-level dependency direction_ of domain logic and persistence/UI adapters. A three-project or layered directory structure alone does not show independence: if core policies import an ORM context or a framework identity directly, replacing the volatile outer implementation may force core changes. The source's before/after dependency graphs illustrate moving consumer-owned domain interfaces inward and wiring implementations at the application entry point. The appropriate finding requires a real independent policy boundary and demonstrable coupling; primitive data passed from a UI controller is not automatically a violation.\nEstablish which rules the application treats as core policy and which delivery, persistence or framework details are meant to be replaceable. Inspect imports, type signatures, exception types, constructor calls and data crossing that boundary. Trace a representative change (for example, replacing a database model, transport request, or presenter) to determine whether core policy must change, initialize outside infrastructure, or become difficult to test independently. Merely receiving a primitive value or stable domain-neutral record is not a leak.\n\nChapter 27 explicitly allows a use case to call an outer presenter _at runtime_ through an output port owned by the use case; runtime invocation direction does not alone reveal source dependency direction. Chapters 3 and 9 illustrate dependency inversion around rental and tax policies; Chapters 25–26 illustrate FitNesse and Hydra integration boundaries. These examples require protecting _genuine_ independent policy, not introducing speculative DTO layers, mandatory database postponement, or a four-ring architecture in every CRUD application.\n\nIdentify the particular external type or operation crossing the intended boundary and a credible change/test consequence. Distinguish **CC-031** (broad vendor API leakage), **CC-035** (construction and wiring in business operations), and **AR-018** (private package API imports). Report the most specific demonstrated root cause.",
    remediation:
        "Keep policy-centric contracts and data shapes under the core's ownership. Translate external requests, persistence representations and responses through purpose-built adapters at a meaningful boundary, and invert required collaborator dependencies with narrow interfaces. Preserve validation and serialization semantics, ensure that the adapters are tested, and resist building redundant DTO layers when the data is already stable and independent.",
    exceptions:
        'Framework conventions may intentionally define the application architecture, and a small CRUD service may have no practical independent domain core. ORM entities can be legitimate domain models when their persistence dependencies do not impose material coupling. Do not require dependency inversion without a justified boundary or foreseeable supported variation.',
    supportingPublications: ['clean-code-2e', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-2e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
