---
id: FE-PF-005
name: 'Virtualized Dynamic-Height Content Loses Scroll Anchor'
summary: "After virtualized items change measured height or are inserted above the viewport, scroll position jumps away from the user's logical reading location."
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['javascript', 'typescript']
frameworks: ['agnostic']
supportingPublications:
    - title: 'Alberto Gimeno — Rendering huge pull requests in the GitHub Copilot app'
      link: https://github.blog/engineering/user-experience/rendering-huge-pull-requests-in-the-github-copilot-app/
reporter: null
---

# Virtualized Dynamic-Height Content Loses Scroll Anchor

## Problem

A virtualized list/tree/diff uses estimated row or block heights for offscreen content and corrects its geometry when actual measurements arrive. Images, expanding comments, markdown wrapping, resize events or inserted rows change heights, but the implementation retains only raw scrollTop instead of an anchor to a stable logical item and offset. Height correction then shifts the user's current content unexpectedly.

## Consequences

The viewport jumps during reading, focus can appear lost, navigation-to-comment lands inconsistently and users repeatedly search for their place. Static fixed-height test fixtures miss the defect; it often appears only at scale and after measurement updates.

## Detection

Reproduce a long virtualized view containing mixed-size blocks and late-loading assets. Scroll to a specific identifiable item, then expand another block or resize the viewport, especially above the current viewport. Record the identity and within-item offset of the previously visible anchor before/after the operation, and assess whether it was preserved. Check whether the browser's native scroll anchoring already compensates and whether the implementation confuses measurement-driven corrections with deliberate user or programmatic scrolling. Confirm the jump is caused by virtualization geometry correction, not intended scroll-to-item logic. FE-VU-005 and generic list-virtualization signals address excessive mounted DOM; they do not cover _scroll continuity after dynamic measurement_.

## Remediation

Preserve a stable item/block anchor and its within-item offset across height updates, and reconcile scroll position after changing measured sizes. Apply measurement-driven corrections only when preserving the current reading anchor is intended. Distinguish user-initiated scroll, explicit programmatic navigation and size-reconciliation changes; avoid fighting a user who is actively dragging the scrollbar or navigating to an explicit target. Use framework/library support for measurement and scroll anchoring where available, and test variable-height content with visual/interaction budgets.

## Exceptions

Intentional navigation to a different comment, explicit scroll-to-top actions or user-driven movement are not defects. A fixed-height list with no dynamic corrections does not have this issue. Browser-native scroll anchoring may already solve the case; do not impose custom scrolling logic when it behaves correctly.

## Article author affiliation and observed company case

**Alberto Gimeno** authored this **GitHub Engineering** article on **23 September 2026**, describing the virtualized diff implementation in the GitHub Copilot app. This is a **documented GitHub engineering case**, not evidence that another virtualization implementation suffers the same issue. [Publication and byline](https://github.blog/engineering/user-experience/rendering-huge-pull-requests-in-the-github-copilot-app/).
