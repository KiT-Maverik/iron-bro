import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-027.md; database identity is allocated on import. */
const signal = {
    slug: 'persistence-record-owns-unrelated-business-policy',
    name: 'Persistence Record Owns Unrelated Business Policy',
    summary:
        'A storage-oriented record accumulates domain rules whose change and validation requirements conflict with its persistence lifecycle.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['database', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An Active Record, ORM row, generated persistence entity, or similar database-shaped data carrier starts owning significant business policies that depend on a domain lifecycle different from its persistence model. For example, a table-mapped record decides a multi-entity authorization or pricing policy that should be coordinated with broader domain invariants. The result is a **mixed ownership boundary**: persistence changes and business-rule changes become coupled, and rules may be invoked through an object whose fields remain freely mutable. The issue is the demonstrable conflict in responsibilities, not the Active Record pattern itself.',
    consequences:
        '- Domain behavior becomes coupled to ORM loading, transactions, persistence hooks, lazy relations or database schema details, making isolated reasoning and testing difficult.\n- Callers can bypass rules by modifying exposed record fields or using alternative persistence APIs.\n- Moving a domain rule or changing the storage model requires edits across otherwise unrelated behavior.',
    detection:
        "Identify a persistence-oriented type and inspect substantial domain methods, callers, its data mutation policy and dependencies. Establish whether those rules require access to multiple aggregates, external services, or invariants not guaranteed by the record. Trace one supported alternative update path and ask whether it can bypass a critical domain rule. Examine actual reasons to change: do storage and domain changes force coordinated edits that a separate boundary would avoid? **Confirm** a real lifecycle/ownership cost, not the presence of methods on an ORM object alone. Distinguish from **RG-CS-015** (Data Class: relevant behavior missing from a data owner), **SE-013** (persistence entities serialized to an external API), and **RG-CS-019** (individual operations misplaced toward another object).\n\n**Chapter 20 domain-boundary check:** identify the business rule that would still exist if the organization performed the work manually (e.g., interest calculation on a loan) and determine whether it is inseparably hosted on an ORM/persistence lifecycle rather than in an independently operable domain model or module. Distinguish that critical rule from application-specific use-case orchestration such as validating an applicant and invoking the loan calculation; either category may use persistence, but must not unnecessarily inherit the record's schema and mutable storage APIs.",
    remediation:
        'Keep storage and mapping behavior in the repository/record layer, and move truly independent domain policy into a domain entity, value type or application service that owns its invariants. Explicitly map data across the boundary where that separation adds real value; retain atomic persistence operations and required transaction semantics. Introduce one narrow policy boundary rather than mechanically copying every field into duplicate models. Verify behavior via unit and integration tests, including alternate write paths.\n\nWhere business policy truly spans independent applications or interfaces, isolate its critical invariants from table mapping and let application use cases coordinate it. The Entity concept in the source is a **domain business concept**, not necessarily a database row, class hierarchy or particular DDD framework.',
    exceptions:
        "Chapter 12 of the second edition distinguishes **deliberate data structures**, including DTOs and ORM-loaded records, from behavior-bearing domain objects. Exposing field data for transport/storage is a valid design choice. Diagnose this signal only when a persistence lifecycle actually conflicts with an unrelated domain rule or its invariants; never flag a DTO solely for lacking private getters or behavior.\nRails-style Active Record applications and cohesive CRUD domains can legitimately place validations and simple business methods on persistence models; forcing a second object graph may add cost without stronger invariants. Lightweight query helpers, serialization fields and local validations do not by themselves justify this signal. Apply it only when demonstrated domain and persistence change drivers conflict.\n\n**Clean Architecture source note (Chapter 20):** Robert C. Martin, _Clean Architecture_, Chapter 20 (supplied PDF pp. 153–156), defines critical business rules/data and an example `Loan` Entity independent of database, interface and framework concerns, then distinguishes application-specific use cases. For this existing signal, that source helps identify the consequences of putting an independently reusable business rule under a persistence record's lifecycle. It does **not** prove that every Active Record design or simple CRUD validation is wrong.",
    supportingPublications: ['clean-code-1e', 'clean-code-2e', 'clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'clean-architecture',
] as const satisfies readonly SignalSetSlug[];
export default signal;
