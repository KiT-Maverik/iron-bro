---
id: FE-RE-001
name: 'React Stale Closure Across Reactive Updates'
summary: 'A React callback or Effect continues reading values captured from an outdated render, causing behavior to diverge from current props or state.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Removing Effect Dependencies'
      link: https://react.dev/learn/removing-effect-dependencies
    - title: 'React — Separating Events from Effects'
      link: https://react.dev/learn/separating-events-from-effects
    - title: 'TkDodo — Hooks, Dependencies and Stale Closures'
      link: https://tkdodo.eu/blog/hooks-dependencies-and-stale-closures
reporter: null
---

# React Stale Closure Across Reactive Updates

## Problem

Functions defined during rendering capture the props and state of that render. An Effect, timer, listener or memoized callback can retain an earlier function because dependencies were omitted, a lint warning was suppressed, or the callback was installed once without a way to observe relevant changes. The defect is stale _behavior_, not merely a long dependency list.

## Consequences

The UI displays an updated value while a callback still uses a previous selection, count or permission. Timers repeat outdated actions; external subscriptions respond using stale configuration. Bugs often appear only after a sequence of user interactions.

## Detection

Trace a value that changes after initial render into the callback and reproduce the sequence before and after the change. Inspect `useEffect`, `useCallback`, `useMemo`, timer handlers, subscriptions and any `react-hooks/exhaustive-deps` suppression. Establish that the callback should use the latest value but does not. An empty dependency array or a closure alone is insufficient evidence; distinguish intentional snapshot semantics and nonreactive constants.

## Remediation

Make the callback's reactive inputs explicit and satisfy the hooks dependency rule rather than suppressing it. If updates to a counter depend only on its previous value, use a functional state updater. If a particular action belongs to a user interaction, move it to the event handler. If an Effect needs nonreactive access to the latest values, consider an Effect Event where supported. When dependencies would cause needless resubscriptions, restructure the Effect rather than falsifying dependencies.

## Exceptions

Capturing the value at the time a user starts an operation may be deliberate (for example, a submitted form snapshot). Stable constants and carefully documented one-time behavior need not react to changes. Do not issue this finding when the observed behavior remains correct.
