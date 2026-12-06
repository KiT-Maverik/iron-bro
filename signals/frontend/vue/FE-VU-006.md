---
id: FE-VU-006
name: 'Vue Asynchronously Created Watcher Outlives Its Component'
summary: 'A Vue watcher created inside an asynchronous callback is not automatically associated with its component and continues observing after unmount.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Watchers: Stopping a Watcher'
      link: https://vuejs.org/guide/essentials/watchers#stopping-a-watcher
reporter: null
---

# Vue Asynchronously Created Watcher Outlives Its Component

## Problem

Vue automatically stops watchers created synchronously within component setup when the component unmounts. A watcher instead created after a timeout, promise resolution or another asynchronous callback may not be bound to that component's effect scope. Without manual disposal it can retain callbacks and reactive dependencies beyond the component's lifetime.

## Consequences

Every mount can add another watcher, producing duplicate requests, state updates or retained memory. A view may continue reacting to global state even after navigation away.

## Detection

Locate calls to `watch()` or `watchEffect()` nested inside `setTimeout`, event callbacks registered later, promise callbacks or code after an `await`. Confirm the watcher is actually created outside the component's synchronous setup scope and inspect whether its returned stop handle is called. Mount and unmount repeatedly while changing the watched source to verify lingering callbacks. Do not assume all asynchronous _watcher callbacks_ are unbound: the timing of **watcher creation** is what matters. FE-VU-002 addresses cleanup of _work started by an owned watcher when invalidated_, not ownership of the watcher itself.

## Remediation

Create watchers synchronously in `setup()` / `<script setup>` and guard their body until required asynchronous data is ready. If delayed creation is truly necessary, retain the stop handle returned by `watch` or `watchEffect` and invoke it on unmount and on any earlier end-of-ownership event. Use a well-scoped effect owner and test disposal across repeated mounts.

## Exceptions

A watcher intentionally owned by a longer-lived store or service may legitimately outlive any given component. A watcher started asynchronously but explicitly disposed by its independent owner is not a defect. Merely using `async` _inside_ an already synchronously created watcher does not imply a leak.
