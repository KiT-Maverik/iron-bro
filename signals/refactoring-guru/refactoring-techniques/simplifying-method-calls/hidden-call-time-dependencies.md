---
id: RG-RT-016
name: 'Hidden Call-Time Dependencies'
summary: 'A method silently relies on call-specific inputs from ambient state instead of an explicit contract.'
source: ai
categories: ['code-quality', 'api']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 13, §13.3, pp. 335–338 — global-state side effects, argument aliasing and reentrancy; Ch. 24 §24.2 p. 568 — global data conceal call dependencies'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Add Parameter'
      link: https://refactoring.guru/add-parameter
reporter: null
---

# Hidden Call-Time Dependencies

## Problem

The outcome of an operation depends on a caller-specific value that is fetched from mutable global state, implicit thread-local context, or a singleton rather than received as an argument. For example, a pricing calculation accepts an order but silently reads a request's currency or discount policy from a mutable current-context holder. The defect is the _unrepresented input_, not the absence of an argument by itself.

## Consequences

The same apparent call may yield different results depending on execution context, making isolated tests and parallel requests unreliable. Reviewers cannot identify all dependencies from the signature, and cache keys or retries may omit the hidden input.

## Detection

Trace the method's data dependencies, including configuration reads, context-local values, globals and injected services. Confirm that a value varies by invocation and materially affects the result or an invariant; compare call sites and a parallel/test invocation. Distinguish stable process-wide configuration or a correctly scoped injected collaborator from a request-specific argument. Report only when the hidden input creates observable uncertainty, coupling or incorrect behavior.

**Global aliasing check (Code Complete, Ch. 13 §13.3):** look for a mutable global or shared context value passed as an explicit argument to a routine that also reads or updates that **same underlying value** through ambient state. The parameter and global then appear to be independent inputs while aliasing one object, so a write through either path can silently affect subsequent reads. Confirm the alias using the actual reference/value semantics and supported call path; merely passing a shared object as an argument is not automatically a defect. Prefer this signal when the consequential error is an unexpressed call-specific dependency, and CC-016 when it is specifically an unprotected concurrent transition.

## Remediation

Apply **Add Parameter** when the caller already owns the relevant per-call value: make its meaning explicit in the signature, pass it through call sites and validate it at the boundary. If the dependency is a service or stable policy, prefer a clear constructor-injected collaborator instead of threading it through every invocation. Cover multiple input values and concurrency to verify that no stale ambient state remains.

## Exceptions

Dependency injection, context propagation required by frameworks, tracing metadata and deliberately ambient application configuration can be appropriate. Avoid passing secrets or broad context objects merely to make an interface longer; keep the narrowest meaningful dependency contract.
