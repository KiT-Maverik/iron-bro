---
id: RG-CS-023
name: 'Middle Man'
summary: 'A class mostly forwards calls to another object without providing useful behavior or a justified boundary.'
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
    - title: 'Refactoring.Guru — Middle Man'
      link: https://refactoring.guru/smells/middle-man
    - title: 'Refactoring.Guru — Remove Middle Man'
      link: https://refactoring.guru/remove-middle-man
    - title: 'Refactoring.Guru — Replace Delegation with Inheritance'
      link: https://refactoring.guru/replace-delegation-with-inheritance
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 7, Sections 7.1–7.3 — pass-through methods, interface duplication and decorators'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — Poltergeists (source PDF pp. 57–60)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
    - title: 'Refactoring.Guru — Decorator'
      link: https://refactoring.guru/design-patterns/decorator
    - title: 'Refactoring.Guru — Facade'
      link: https://refactoring.guru/design-patterns/facade
    - title: 'Refactoring.Guru — Proxy'
      link: https://refactoring.guru/design-patterns/proxy
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — intermediary only forwards calls'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Middle Man

## Problem

A class retains a large surface of methods that simply call corresponding methods on a delegate. This often follows excessive **Hide Delegate** refactoring for Message Chains, or occurs when most real responsibilities are moved out of an old class but the delegating shell remains. Its existence is not wrong because it delegates; the concern is delegation with _no meaningful policy, interface stability or separation of responsibility_.

## Consequences

Every added delegate operation requires another forwarding API and associated maintenance. Readers traverse extra layers to find implementations; stacks and tests acquire redundant steps, and the intended public abstraction may obscure where behavior actually lives.

## Detection

1. Examine the proportion and purpose of forwarding methods rather than applying a numeric threshold. Do they transform parameters, enforce permissions, handle retries, abstract vendor types, maintain compatibility or isolate lifecycle? A nearly empty wrapper can still be crucial.
2. Trace actual consumers and a recent change. If `CustomerService.getName()`, `getEmail()` and `getPhone()` merely expose a `Customer` object's stable API, consider whether clients are forced to edit two contracts for one change. Conversely, a service that masks a remote API, performs authorization or selects tenant context supplies real value.
3. Establish whether clients may safely depend on the delegate. If its identity or dependency must remain hidden, **Remove Middle Man** may introduce the opposite **Message Chains** problem. Compare the root mechanism with **Lazy Class** (RG-CS-017) and raise one issue, not two for the same shell.

## Remediation

Apply **Remove Middle Man** selectively: expose the supported delegate when that relationship is intentionally public, update callers to invoke it directly and remove redundant forwarding methods. If the entire shell has no remaining responsibility, assess **Inline Class** or eliminate it after verifying external consumers and DI wiring. Keep a small focused facade when it enforces a contract; for partial wrappers, remove only the forwarding paths that add no value. Verify authorization, error translation, initialization, method binding and compatibility tests before simplifying.

**Replace Delegation with Inheritance** is an option only when the wrapper satisfies the delegate's full subtype contract and the forwarding layer adds no independent responsibility. If a true is-a relationship cannot be demonstrated, do not introduce inheritance to save forwarding methods: selectively **Remove Middle Man**, retain a justified facade, or redesign the boundary.

## Exceptions

A **Proxy**, **Decorator**, facade, anti-corruption layer or port may be intentionally thin while protecting security, observability, transactions, upgrade boundaries or public compatibility. A forwarding class is not a smell when its _role_ remains independently valuable even if its implementation currently delegates.
