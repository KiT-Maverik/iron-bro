---
id: FE-AX-002
name: 'Sortable Drag-and-Drop Excludes Non-Pointer Input'
summary: 'A sortable control can be reordered with a pointer but not reliably through keyboard, screen reader or voice-control interaction.'
source: ai
categories: ['frontend', 'code-quality', 'accessibility']
languages: ['javascript', 'typescript']
frameworks: ['agnostic']
supportingPublications:
    - title: 'GitHub Engineering — Exploring the challenges in creating an accessible sortable list'
      link: https://github.blog/engineering/exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop/
reporter: null
---

# Sortable Drag-and-Drop Excludes Non-Pointer Input

## Problem

An interactive list provides pointer drag handles but no complete alternative to reorder items without a mouse or visual drag gesture. Some implementations provide key handlers yet omit understandable pickup/drop state, position feedback, cancellation or movement past scroll boundaries. Other implementations bind arrow keys that screen readers already use for reading, so purported keyboard support fails with assistive technology.

## Consequences

Keyboard and assistive-technology users cannot perform a core editing task, may lose orientation or inadvertently move the wrong item. The defect can survive static accessibility audits because the DOM contains buttons and labels while the actual workflow remains inaccessible.

## Detection

Identify all ways to start, move, confirm and cancel reordering, including scrolling a long list. Test without a pointer using keyboard and representative screen-reader/voice-control setups. Verify the control exposes actionable labels, current position/state and an alternative path such as accessible move-up/down buttons when appropriate. Test reordering without losing focus and confirm persisted order. FE-AX-001 is about generic CSS-only widget semantics; this signal specifically covers accessible sortable interaction. Do not assume `role=application` is mandatory or universally beneficial.

## Remediation

Provide an equivalent non-pointer reordering path with predictable focus, clear instructions, location feedback and a cancel action. Consider explicit move controls as a robust fallback; if a keyboard drag model is used, test actual screen reader key handling before deciding ARIA roles and focus scope. Preserve stable item identity and announce changes succinctly. Test long scrollable lists and input modality switching.

## Exceptions

A noninteractive decorative drag affordance or a list whose order is not user-editable has no sorting requirement. Accessible pointer alternatives may be built into a tested third-party library; verify its behavior rather than duplicating controls. Keyboard mapping is not universal across assistive technologies.

## Article author affiliation and observed company case

**Kendall Gassner** published this first-party **GitHub Accessibility team** case study on **9 July 2024** (updated 23 July 2024). The article reports difficulties and solutions observed while GitHub built an accessible sortable list. This is a documented **GitHub engineering case**, not proof of a finding in any unrelated repository. [Publication/author attribution](https://github.blog/engineering/exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop/).
