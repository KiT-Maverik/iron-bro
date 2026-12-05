---
id: FE-VU-010
name: 'Vue Composable Destructuring Silently Loses Reactivity'
summary: 'Destructuring primitive properties from a Vue reactive proxy produces stale snapshots rather than live reactive bindings.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Composables: Return Values'
      link: https://vuejs.org/guide/reusability/composables#return-values
    - title: 'Anthony Fu — Composable Vue (VueDay 2021)'
      link: https://antfu.me/posts/composable-vue-vueday-2021
reporter: null
---

# Vue Composable Destructuring Silently Loses Reactivity

## Problem

A composable returns reactive({ ... }) or code extracts primitive properties directly from a reactive proxy using ordinary object destructuring. The resulting primitive variables are snapshots, not refs or live reactive accesses. Developers then watch, render or transform the extracted values as if they remained connected to the original reactive source.

## Consequences

Displayed values, computed results or watchers do not react to later source updates. The defect can hide when the initial value is correct, surfacing only after interactions or asynchronous changes.

## Detection

Inspect the return type of the composable and the destructuring site, not just the destructuring syntax. Distinguish a plain object whose properties are refs (which can be safely destructured) from a reactive proxy whose primitive properties are unwrapped. Change a source property after setup and verify whether downstream reads update. Note that reactive props destructuring within script setup has version-dependent compiler transformations and is not automatically the same case.

## Remediation

Prefer a plain object of refs from reusable composables. When consuming a reactive proxy and requiring individually reactive properties, use toRefs/toRef or preserve property access through the proxy; for watch sources, pass a getter where appropriate. Do not convert a deliberate snapshot into a ref unnecessarily. Test reactive updates and ensure destructured values retain correct typing.

## Exceptions

Destructuring refs returned in a plain object preserves reactivity. Capturing a one-time primitive snapshot may be intentional. Some script-setup reactive-props destructuring is compiler-rewritten in Vue 3.5+, so do not apply a generic warning without checking the exact API and version.

## Article author affiliation

Anthony Fu works at **Vercel** (verified December 2026; [author profile](https://antfu.me/Anthony)). This identifies the author's professional affiliation, **not evidence that this issue was observed at Vercel**.
