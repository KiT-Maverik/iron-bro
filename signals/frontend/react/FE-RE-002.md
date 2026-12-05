---
id: FE-RE-002
name: 'React Effect With Missing Resource Cleanup'
summary: 'An Effect creates a persistent resource but does not reliably release it when the Effect re-synchronizes or its component unmounts.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Synchronizing with Effects'
      link: https://react.dev/learn/synchronizing-with-effects
    - title: 'React — Lifecycle of Reactive Effects'
      link: https://react.dev/learn/lifecycle-of-reactive-effects
reporter: null
---

# React Effect With Missing Resource Cleanup

## Problem

A React Effect starts a subscription, socket, event listener, interval, observer or third-party widget without a matching teardown for its relevant lifecycle. Effects are not guaranteed to run only once: dependency changes trigger cleanup and setup, and development checks may expose unbalanced lifecycles.

## Consequences

Multiple live listeners or intervals trigger duplicate actions; disconnected UI can keep receiving events; sockets or observers consume resources after their owners disappear. In development the symptom may surface as duplicate behavior, but the underlying question is whether setup and cleanup are symmetrical.

## Detection

Identify the resource created by the Effect, its owner and its lifetime. Change dependencies, mount/unmount the component and check whether earlier resource instances remain active or handlers execute twice. Inspect the returned cleanup function, library disposal contract and whether an existing framework abstraction already owns the resource. Do not report merely because `useEffect` lacks a return: not all Effects acquire persistent resources.

## Remediation

Return a cleanup that closes, disconnects, clears or unregisters each acquired resource, using the exact instance created by that run. Keep setup and teardown together; move interaction-driven work to handlers and avoid an Effect if synchronization with an external system is unnecessary. Verify behavior across dependency changes as well as unmount, including development Strict Mode checks.

## Exceptions

A one-shot operation that does not retain resources or register callbacks might need no teardown. Shared application-level connections with explicit independent ownership should be managed by their owner rather than closed by every consuming component. For stale network results, also consider FE-RE-003.
