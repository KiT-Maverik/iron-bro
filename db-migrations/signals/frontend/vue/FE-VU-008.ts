import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-008.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-vue-v-for-fails-to-preserve-stateful-item-identity",
    "name": "Vue v-for Fails To Preserve Stateful Item Identity",
    "summary": "A dynamic Vue list lacks a usable stable key for stateful rows, causing DOM/component state to follow positions rather than logical records.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "vue"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A `v-for` list containing components, form controls, focus-sensitive elements or animations is rendered with missing, duplicated, positional or changing keys. Vue may patch elements in place to optimize updates, which is not the intended identity model when rows represent persistent records and can be inserted, sorted or removed.",
    "consequences": "Component-local state, input state, focus or animations can become associated with the wrong record after a reorder. Changing keys needlessly destroys and recreates the relevant subtree.",
    "detection": "Inspect where `:key` is placed, whether it is unique among siblings and stable for a logical record, and how the list changes. Reorder, prepend or remove rows while editing a child input or tracking local state. Confirm a misassociation or credible identity-sensitive scenario; do not generate a second finding for a trivial missing-key warning already addressed by tooling without any added behavioral evidence. This is the Vue-specific counterpart of FE-RE-004 and FE-NG-004; only the relevant framework signal applies.",
    "remediation": "Bind a primitive, stable record identifier through `:key`, on the appropriate element or `<template v-for>` wrapper. Obtain a durable key at data creation, rather than generating random values during rendering. Test DOM and local-state continuity on reorder; use the recommended Vue lint rule to catch elementary omissions.",
    "exceptions": "Simple static presentational lists whose entries never reorder, insert or retain element/component-local state may not exhibit this risk. Deliberate component remounts through a changing key are possible when reset behavior is explicitly required; do not forbid that pattern categorically.",
    "supportingPublications": [
        "vuejs-style-guide-rules-essential-html",
        "vuejs-guide-essentials-list"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
