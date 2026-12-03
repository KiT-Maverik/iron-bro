import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/couplers/message-chains.md; historical RG-CS-022 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-message-chains',
    name: 'Message Chains',
    summary:
        'Callers navigate unstable relationships among objects to reach data or behavior they should access through a stable contract.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A client reaches its intended operation by traversing intermediary objects, such as `order.getCustomer().getAccount().getBillingAddress()`. When the intermediate relationships are implementation details, the client becomes dependent on the structure and navigation of several owners. A chain may emerge as classes are split or object accessors are added; the problem is **knowledge of unstable collaborators**, not the number of dots in a line.',
    consequences:
        'Changing the relationship between customer, account and billing address requires touching unrelated clients. Callers may duplicate null-handling, authorization or fallback logic along the traversal; tests must recreate internal graph structure even if they only need one domain answer.',
    detection:
        'Chapter 12 carefully distinguishes traversing **behavior-bearing objects** (a caller knowing context → options → scratch directory implementation) from reading **purpose-built data structures**. For a genuine opaque object boundary, the higher-level owner might expose an operation such as creating a scratch-file stream rather than exporting nested collaborators; but chain syntax alone, including DTO property paths, does not prove a Law-of-Demeter violation. Confirm that hiding the unstable relationship reduces real coupling without creating an explosion of forwarding APIs.\n\n1. Follow each step in a candidate chain and identify who owns it. Check whether consumers need a _business operation_ (such as `order.billingAddressForInvoice()`) or intentionally request a nested data projection.\n2. Find call sites that repeat the same navigation and inspect representative evolution: does a relationship change force edits outside its owner? Check nullability, lazy loading and side effects before assuming a pure navigation path.\n3. Distinguish ordinary fluent interfaces, query builders, immutable document traversal and public structured-data APIs whose chaining _is_ the contract. One syntactically long expression with no unstable dependency is not evidence of this smell.',
    remediation:
        'Use **Hide Delegate** to introduce a focused operation on the stable owner, routing to its delegate without requiring callers to know the graph. When the final operation itself belongs closer to the root, first **Extract Method** then **Move Method** to the appropriate owner. Verify result values, null/error handling, lazy-load behavior and access control after changing call sites. Balance encapsulation against **Middle Man** (RG-CS-023): creating a forwarding method for every nested getter merely hides navigation without creating a meaningful API. Prefer one cohesive use-case operation over indiscriminate forwarding.',
    exceptions:
        'Intentional object-graph queries, typed configuration access, fluent builders and public data traversal can be clear and stable. Sometimes returning a nested collaborator is part of a documented contract and hiding it would reduce useful composability. If there is no realistic change dependency to contain, keep the chain.',
    supportingPublications: [
        'refactoring-guru-smells-message-chains',
        'refactoring-guru-hide-delegate',
        'clean-code-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
