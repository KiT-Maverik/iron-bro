---
id: RG-RT-012
name: 'Redundant Control Flags'
summary: 'A mutable boolean only mirrors the fact that control flow should terminate or transition.'
source: ai
categories: ['code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 16 §16.2 pp. 379–380 — direct loop exits instead of redundant boolean flags; Ch. 24 §24.3 p. 573 — direct exits instead of redundant loop flags'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Remove Control Flag'
      link: https://refactoring.guru/remove-control-flag
reporter: null
---

# Redundant Control Flags

## Problem

A local mutable boolean records that the current loop or routine should stop, then is checked only to perform the corresponding `break`, `continue` or `return`. For example, a `shouldStop` flag is set inside a search loop and immediately tested to exit it. The extra flag mirrors control flow rather than representing domain state.

## Consequences

The extra state makes early-exit behavior harder to trace and can leave branches with an incorrect flag value. Cleanup or later consumers may accidentally depend on a variable that never represented real business state.

## Detection

Trace every write and read of the flag and establish whether its only role is postponing a control transfer. Check whether later statements use the flag to report a result, perform cleanup, select another phase or record actual state. Identify a precise point where direct control flow would preserve required behavior; avoid relying only on variable names.

## Remediation

Apply **Remove Control Flag** by using a direct `break`, `continue`, `return` or a clear guard at the decision point. Preserve cleanup, `finally`/defer behavior, nested-loop scope and any work that formerly ran between setting and testing the flag. Test early-exit and no-match paths.

## Exceptions

Flags carrying meaningful state across iterations, callbacks, asynchronous phases or API boundaries are not redundant. Direct returns can reduce readability or skip required steps when cleanup is not properly structured.
