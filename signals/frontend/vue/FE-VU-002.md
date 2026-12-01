---
id: FE-VU-002
name: "Vue Watcher Lets Superseded Work Continue"
summary: "A Vue watcher starts asynchronous work or persistent timers that remain active after the watched source changes."
source: ai
categories: ["frontend", "code-quality"]
languages: ["javascript", "typescript"]
frameworks: ["vue"]
supportingPublications:
  - title: "Vue — Watchers: Side Effect Cleanup"
    link: https://vuejs.org/guide/essentials/watchers
  - title: "Michael Thiessen — Bulletproof Watchers in Vue"
    link: https://michaelnthiessen.com/bulletproof-watchers-in-vue/
reporter: null
---

# Vue Watcher Lets Superseded Work Continue

## Problem
Each change to a watched ref starts a request, timeout, subscription or other effect, but the previously started work is neither cancelled nor invalidated when the watcher runs again. A late response or old timer can act on values that are no longer current.

## Consequences
Out-of-order responses overwrite current results; timers or listeners accumulate and produce duplicate work. Rapid interaction, not initial render, often exposes the failure.

## Detection
Find `watch`/`watchEffect` callbacks that create long-running work and reproduce a second source change before the first operation finishes. Check whether an obsolete callback can still write state or affect a service, and whether watchers are stopped when an asynchronously created watcher outlives its owner. Do not flag a watcher merely for having no cleanup if its work is immediate and independent.

## Remediation
Register cleanup or invalidation with the watcher-provided `onCleanup` callback; in Vue 3.5+ `onWatcherCleanup()` is available but must be called during the synchronous portion of the watcher callback (not after `await`). Abort requests where possible; otherwise ignore obsolete completions. Dispose intervals/listeners on invalidation and verify fast consecutive changes with tests.

## Exceptions
Independent operations that must all finish, such as deliberate audit writes, may not be cancelled. A one-shot synchronous computation without retained resources needs no cleanup. Do not demand `onWatcherCleanup()` in projects targeting Vue versions before 3.5.
