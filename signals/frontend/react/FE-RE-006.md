---
id: FE-RE-006
name: 'React Preserves Local State Across Different Logical Entities'
summary: 'A component reused for a different record keeps draft or selection state belonging to the previously displayed record.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — You Might Not Need an Effect: Resetting all state when a prop changes'
      link: https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes
    - title: 'React — Preserving and Resetting State'
      link: https://react.dev/learn/preserving-and-resetting-state
reporter: null
---

# React Preserves Local State Across Different Logical Entities

## Problem

React preserves state for a component rendered at the same tree position. When that position now represents a different person, document, product or other logical entity, transient local state such as unsaved form drafts may still refer to the prior entity. This is a mismatch between UI identity and component identity, not a problem with lists in general.

## Consequences

A new entity can display old draft values, selections, error messages or pending actions. A user may unknowingly submit data intended for a different record. Resetting only one field in an Effect may allow one frame of incorrect UI and overlook nested descendant state.

## Detection

Find components that change the entity identifier while reusing the same tree position and initialize local state from entity props or maintain entity-scoped drafts. Switch between records without unmounting and inspect whether state from record A is shown or committed for record B. Confirm the intended product behavior: some editors deliberately retain drafts across navigation. FE-RE-004 addresses unstable _list item_ keys; use this signal for an entity boundary even when no list exists.

## Remediation

If the entire subtree represents a distinct entity, pass a stable entity ID as a React `key` at the appropriate boundary so React intentionally resets its state when identity changes. Alternatively, relocate drafts into an explicitly entity-keyed store if users should resume each record's edits, or derive selection from the current entity. Avoid broad unconditional remounts that discard valuable shared UI state; test navigation and submission across IDs.

## Exceptions

Preserving form inputs while navigating between steps of the _same_ logical entity may be intentional. A global draft cache indexed by entity ID can be correct; do not reset it blindly. Component keys are unsuitable when only a small subset of state should reset and remounting breaks desired focus or transitions.
