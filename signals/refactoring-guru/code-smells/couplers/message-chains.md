---
id: RG-CS-022
name: 'Message Chains'
summary: 'Callers navigate unstable relationships among objects to reach data or behavior they should access through a stable contract.'
source: ai
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Message Chains'
      link: https://refactoring.guru/smells/message-chains
    - title: 'Refactoring.Guru — Hide Delegate'
      link: https://refactoring.guru/hide-delegate
    - title: 'Clean Code (2nd ed.), Chapter 12 — Objects and Data Structures: Law of Demeter, Trainwrecks and Hiding Structure, pp. 255–258'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
---

# Message Chains

## Problem

A client reaches its intended operation by traversing intermediary objects, such as `order.getCustomer().getAccount().getBillingAddress()`. When the intermediate relationships are implementation details, the client becomes dependent on the structure and navigation of several owners. A chain may emerge as classes are split or object accessors are added; the problem is **knowledge of unstable collaborators**, not the number of dots in a line.

## Consequences

Changing the relationship between customer, account and billing address requires touching unrelated clients. Callers may duplicate null-handling, authorization or fallback logic along the traversal; tests must recreate internal graph structure even if they only need one domain answer.

## Detection

Chapter 12 carefully distinguishes traversing **behavior-bearing objects** (a caller knowing context → options → scratch directory implementation) from reading **purpose-built data structures**. For a genuine opaque object boundary, the higher-level owner might expose an operation such as creating a scratch-file stream rather than exporting nested collaborators; but chain syntax alone, including DTO property paths, does not prove a Law-of-Demeter violation. Confirm that hiding the unstable relationship reduces real coupling without creating an explosion of forwarding APIs.

1. Follow each step in a candidate chain and identify who owns it. Check whether consumers need a _business operation_ (such as `order.billingAddressForInvoice()`) or intentionally request a nested data projection.
2. Find call sites that repeat the same navigation and inspect representative evolution: does a relationship change force edits outside its owner? Check nullability, lazy loading and side effects before assuming a pure navigation path.
3. Distinguish ordinary fluent interfaces, query builders, immutable document traversal and public structured-data APIs whose chaining _is_ the contract. One syntactically long expression with no unstable dependency is not evidence of this smell.

## Remediation

Use **Hide Delegate** to introduce a focused operation on the stable owner, routing to its delegate without requiring callers to know the graph. When the final operation itself belongs closer to the root, first **Extract Method** then **Move Method** to the appropriate owner. Verify result values, null/error handling, lazy-load behavior and access control after changing call sites. Balance encapsulation against **Middle Man** (RG-CS-023): creating a forwarding method for every nested getter merely hides navigation without creating a meaningful API. Prefer one cohesive use-case operation over indiscriminate forwarding.

## Exceptions

Intentional object-graph queries, typed configuration access, fluent builders and public data traversal can be clear and stable. Sometimes returning a nested collaborator is part of a documented contract and hiding it would reduce useful composability. If there is no realistic change dependency to contain, keep the chain.
