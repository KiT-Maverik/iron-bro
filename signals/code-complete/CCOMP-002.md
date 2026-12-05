---
id: CCOMP-002
name: 'Required Behavior Executed Only Inside a Debug Assertion'
summary: 'A required operation or side effect is embedded in an assertion expression that may be skipped in another supported build mode.'
source: ai
basis: literature-derived
categories: ['code-quality', 'reliability', 'testing']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 8, §8.2, pp. 191–192 — avoid executable operations in assertions'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Required Behavior Executed Only Inside a Debug Assertion

## Problem

A debugging assertion or development-only invariant check performs a **required action** as part of evaluating its condition: it mutates state, advances an iterator, acquires a resource, writes data, or invokes a necessary operation. In supported builds where the assertion is disabled or compiled away, the action may be skipped entirely, leaving debug/test behavior different from production. The mistake is **placing production-significant behavior inside conditional diagnostic evaluation**, not simply using assertions.

McConnell illustrates this with an action invoked inside a Visual Basic `Debug.Assert`; if that assertion is omitted, the action is omitted too (Ch. 8, §8.2). Other languages differ in when assertions are enabled, so investigate the actual runtime/build behavior instead of assuming every assertion is stripped.

## Consequences

- Production builds silently omit operations that appeared to execute in test or debug configurations.
- Critical state transitions, initialization, cleanup, or integrity updates can be absent under a different compilation mode.
- Unit tests can pass with assertions enabled while release builds behave differently or corrupt state.
- An optimization or deployment setting can change business behavior without changing the visible call sites.

## Detection

1. Find debug-only assertions, condition checks, logging and contract macros/functions whose expressions may not execute in all supported build configurations.
2. Inspect whether the asserted expression is pure observation or whether it performs a required operation, changes state, increments a value, or triggers I/O. Trace direct and indirect side effects through invoked helpers.
3. Compare the actual compilation/runtime configuration for local, test, staging, and production. Confirm the expression is skipped or conditionally evaluated in a **supported** configuration and that the omitted work matters.
4. Distinguish intentional debug-only verification from effects required by the ordinary program. An assertion that calls an expensive _pure_ integrity check need not be problematic merely because it is disabled in production.
5. Where feasible, compare a release build with assertions disabled against a debug build for the same relevant inputs; avoid treating a hypothetical build variant as a production defect without evidence.

Do not conflate this with **CC-007**, where an existing safety check is unjustifiably disabled; this signal concerns the **hidden required side effect inside the assertion expression**. **RG-RT-015** covers internal invariants not checked at a suitable boundary, which is a separate diagnosis.

## Remediation

Execute the required operation as a normal statement, retain its result or outcome explicitly, and assert only on that observed result. Make business-critical checks and validation part of the supported production contract instead of relying on assertion activation. Test both relevant build modes when their assertion semantics differ.

## Exceptions

Assertions whose purpose is solely diagnostic and whose expression has no required externally observable effect are legitimate. Debug-only instrumentation, intentional fault injection, and development-only counters can be skipped in production by design when they cannot change required program behavior. Assertions that always evaluate in every supported mode do not exhibit this particular risk.
