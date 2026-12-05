---
id: FE-RE-005
name: 'React Effect Resubscribes Due to Unstable Dependencies'
summary: 'An Effect repeatedly tears down or repeats external synchronization because object or function dependencies change identity on otherwise unrelated renders.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Removing Effect Dependencies'
      link: https://react.dev/learn/removing-effect-dependencies
    - title: 'React — Synchronizing with Effects'
      link: https://react.dev/learn/synchronizing-with-effects
reporter: null
---

# React Effect Resubscribes Due to Unstable Dependencies

## Problem

An Effect legitimately synchronizes an external resource, but its dependency array includes objects or functions recreated on every render. React compares dependencies by identity; a newly created wrapper can trigger cleanup and setup even when its relevant primitive values are unchanged. In the worst case an Effect updates state that causes another render and a repeated synchronization loop.

## Consequences

Connections, listeners or subscriptions reconnect unnecessarily; timers reset; network requests repeat; UI or logs may flicker. Repeated teardown/setup can be more costly and error-prone than the render that triggered it.

## Detection

Identify an Effect's purpose, its actual reactive inputs, and the lifecycle work in its setup and cleanup. Instrument setup/teardown across unrelated renders with unchanged inputs in a production-like scenario; distinguish development Strict Mode's intentional extra setup/cleanup check from a persistent cycle. Follow object/function identity to confirm unnecessary execution rather than judging an inline dependency syntactically. FE-RE-001 covers _stale captured values_ caused by missing dependencies; report this ID only when excess resynchronization is the demonstrated problem.

## Remediation

Keep the dependency list truthful. Move objects or functions used only by the Effect inside its callback, or depend on stable primitive inputs when that reflects the real synchronization contract. Where logic belongs to an event handler, relocate it there. Consider stable references only when appropriate, rather than mechanically applying memoization or suppressing the exhaustive-deps rule. Verify that a genuine dependency change still updates the external resource.

## Exceptions

An object or function may intentionally signal a new configuration by reference; when the external system needs to restart on every actual change, reruns are appropriate. Some dependency arrays are stable in practice. Do not flag expected development-only Strict Mode behavior or the mere presence of an object dependency.
