---
id: FE-VU-008
name: 'Vue v-for Fails To Preserve Stateful Item Identity'
summary: 'A dynamic Vue list lacks a usable stable key for stateful rows, causing DOM/component state to follow positions rather than logical records.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Essential Style Guide: Use keyed v-for'
      link: https://vuejs.org/style-guide/rules-essential.html#use-keyed-v-for
    - title: 'Vue — List Rendering: Maintaining State with key'
      link: https://vuejs.org/guide/essentials/list#maintaining-state-with-key
reporter: null
---

# Vue v-for Fails To Preserve Stateful Item Identity

## Problem

A `v-for` list containing components, form controls, focus-sensitive elements or animations is rendered with missing, duplicated, positional or changing keys. Vue may patch elements in place to optimize updates, which is not the intended identity model when rows represent persistent records and can be inserted, sorted or removed.

## Consequences

Component-local state, input state, focus or animations can become associated with the wrong record after a reorder. Changing keys needlessly destroys and recreates the relevant subtree.

## Detection

Inspect where `:key` is placed, whether it is unique among siblings and stable for a logical record, and how the list changes. Reorder, prepend or remove rows while editing a child input or tracking local state. Confirm a misassociation or credible identity-sensitive scenario; do not generate a second finding for a trivial missing-key warning already addressed by tooling without any added behavioral evidence. This is the Vue-specific counterpart of FE-RE-004 and FE-NG-004; only the relevant framework signal applies.

## Remediation

Bind a primitive, stable record identifier through `:key`, on the appropriate element or `<template v-for>` wrapper. Obtain a durable key at data creation, rather than generating random values during rendering. Test DOM and local-state continuity on reorder; use the recommended Vue lint rule to catch elementary omissions.

## Exceptions

Simple static presentational lists whose entries never reorder, insert or retain element/component-local state may not exhibit this risk. Deliberate component remounts through a changing key are possible when reset behavior is explicitly required; do not forbid that pattern categorically.
