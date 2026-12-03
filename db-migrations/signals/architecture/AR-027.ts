import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'undocumented-layer-access-bypass',
    name: 'Undocumented Layer Access Bypass',
    summary:
        'Components skip architecture layers or directly handle responsibilities assigned elsewhere without a deliberate, enforceable exception.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A presentation module, request handler or other higher-level component reaches directly into a persistence mechanism or lower-level implementation contrary to the application's chosen layer isolation policy. The bypass lets higher-level code learn storage details or implement domain decisions, so changes ripple across layers.`,
    consequences: `- Persistence and business changes require edits in multiple architectural tiers.
- Policy checks or transaction boundaries can be inconsistently applied.
- Tests lose the intended separation and replacements become harder.`,
    detection: `Determine the actual closed/open layer policy from documented architecture, package APIs, dependency rules and comparable implementations; if it is unknown, investigate before declaring a violation. Trace concrete imports and call paths, including SQL/schema access or business decisions in presentation handlers, and identify which intended ownership, security or transaction boundary is crossed. A direct dependency on a stable query interface does not necessarily break isolation. Confirm a violated boundary and its effect; missing documentation alone is insufficient evidence.


If the project deliberately isolates physical tables behind controlled views, stored methods or a persistence API, trace direct SQL that bypasses this actual access/security/schema boundary. The book presents several possible boundaries, not a mandatory choice of stored procedures.


**View-based contract (Ambler and Sadalage, Ch. 11):** A view may deliberately provide a stable reporting interface, narrow visible columns or encapsulate physical tables. Check which schema, security and data semantics the project actually treats as the boundary before flagging direct table access. Views alone do not guarantee authorization: evaluate grants, definer/invoker semantics and access to the underlying tables.`,
    remediation: `Route affected domain operations through the intended boundary, or provide a stable query/port interface without leaking persistence details. Define justified open layers explicitly and enforce important access restrictions through package exports, dependency linting or architecture tests as appropriate. Verify authorization, transaction behavior and affected consumers; avoid introducing forwarding layers solely to satisfy a diagram.`,
    exceptions: `CQRS read models, thin end-to-end services, deliberately open layers and small applications may legitimately bypass conventional n-tier flow. A public import across packages can still violate the architectural layer model; AR-018 instead addresses importing private package internals.`,
    supportingPublications: ['refactoring-databases', 'software-architecture-patterns', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'refactoring-databases',
    'software-architecture-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
