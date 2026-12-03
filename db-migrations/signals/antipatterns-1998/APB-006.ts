import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-006.md; source document remains immutable. */
const signal = {
    slug: 'vendor-specific-infrastructure-contract-leaks-into-application-semantics',
    name: 'Vendor-Specific Infrastructure Contract Leaks into Application Semantics',
    summary:
        'Vendor-specific APIs or representations permeate application contracts despite an actual portability, interoperability or replacement commitment.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Application business logic depends directly on a proprietary database, messaging, storage, platform or middleware interface despite an explicit requirement for replacement, standards-based interoperability, simultaneous providers or controlled migration. Product-specific types, lifecycle calls, formats and error behavior become part of unrelated application contracts. **Dependence on a vendor is not inherently defective**: the issue is a verified portability/ownership need contradicted by the dependency shape.',
    consequences:
        '- A provider change or upgrade forces broad application edits and simultaneous deployment across modules.\n- Proprietary representation and error semantics become externally observable, narrowing the real migration options.\n- Application tests require more infrastructure setup than the domain behavior warrants, and migration failures become hard to isolate.',
    detection:
        "1. Establish the project's actual portability, standards-based interoperability, multi-provider, version-upgrade or migration commitment from requirements, adapters, deployment profiles or supported environments.\n2. Trace dependencies on vendor APIs, types, storage schemas and configuration through business modules, serialized data and public contracts. Identify the specific application responsibilities that would change solely because the infrastructure product changed.\n3. Check existing provider-neutral interfaces, legitimate vendor-specific domain requirements, provider guarantees and economic constraints. A product-specific import, ORM or SDK alone does not establish a violation.\n4. **Standards-conformance boundary (Wolf Ticket):** when a required interoperability or portability guarantee relies on claimed conformance, identify the standard version/profile and compare the operations, extensions and wire/data formats actually used with that standard and available interoperability or conformance tests. Confirm a concrete mismatch or unsupported extension; a marketing claim alone is not proof of a software defect. Do not repeat the book's 1998 conformance percentages as current measurements.\n5. Distinguish from AR-018 (importing private package internals), APB-002 (private source fork), and APB-003 (technology unfit for requirements). Here the observed mechanism is **unisolated product coupling despite a replacement/portability commitment**.",
    remediation:
        "Introduce a narrow, tested boundary for the operations the application genuinely needs, including translation of provider-specific data and failures. Migrate representative consumers incrementally; add contract tests against real providers and test the promised alternate or upgrade path. Keep necessary native capabilities accessible where justified and avoid building a sprawling 'lowest common denominator' abstraction merely for hypothetical portability.",
    exceptions:
        "Choosing a single supported vendor for its features, performance, economics or maintenance can be an intentional strategy. A thin adapter can add cost and hide important functionality; if no credible migration/portability need exists, direct use may be simpler. Standard conformance claims alone do not prove actual interoperability (see Chapter 6's Wolf Ticket discussion).",
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
