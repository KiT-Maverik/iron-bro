---
id: FE-PF-003
name: "Dynamically Inserted Content Causes Unreserved Layout Shift"
summary: "Visible content or controls unexpectedly move when conditional UI, asynchronous content, media, or scrollbar changes are rendered without stable layout space."
source: ai
categories: ["frontend", "code-quality", "performance"]
languages: ["agnostic"]
frameworks: ["agnostic"]
supportingPublications:
  - title: "web.dev — Optimize Cumulative Layout Shift"
    link: https://web.dev/articles/optimize-cls
reporter: null
---

# Dynamically Inserted Content Causes Unreserved Layout Shift

## Problem
An image without meaningful dimensions, ad/embed with uncertain height, dynamically inserted banner or asynchronously expanded block changes geometry after nearby content is already visible. **Conditional interface controls** can have the same defect: pagination, filter actions, toolbars, feedback rows or loading/empty states may mount only when data is available, so the surrounding content moves when those controls appear or disappear. Changes in page height can also add or remove the browser's vertical scrollbar and shift the entire layout horizontally when the viewport has no reserved scrollbar gutter. Some font swaps or layout-affecting animations similarly shift existing content. The cause is missing stable layout space or positioning for a state transition, not the mere presence of conditional rendering.

## Consequences
Readers lose their place, content and controls jump between states, and interactive targets can move under the pointer, sometimes causing a click on the wrong target. A disappearing pager may move the footer up and down; a changing vertical scrollbar may visibly shift the page left or right. Repeated unexpected shifts can worsen Cumulative Layout Shift (CLS) and perceived stability, particularly with slower networks, filters, asynchronous data and different viewport sizes. Not every disturbing movement necessarily contributes to the measured CLS metric.

## Detection
Inspect CLS attribution and layout-shift records in browser traces plus field data where available, and reproduce transitions with realistic loading, populated, empty, single-page and multi-page states. Locate conditional branches that remove or insert visible controls (for example, rendering pagination only for a nonempty result) and check whether their footprint disappears, shifts following content, or changes browser scrollbar presence. Check for missing media dimensions, aspect-ratio, stable min-height or placeholder slots, and missing scrollbar-gutter behavior where conventional scrollbars cause horizontal jumps. Test desktop and narrow viewports; inspect layout, focus and accessibility when controls are hidden but mounted. Distinguish unexpected movement from intentionally expanded content following explicit user input. Do not infer a defect solely from a conditional render, a metric, or the absence of a particular CSS declaration.

## Remediation
Provide width/height or aspect-ratio for responsive media; use realistic placeholders or appropriately bounded slots for ads, asynchronously loaded content and controls whose presence changes between expected states. For a pager that should not be usable on a single page, keep a stable-height wrapper and toggle visibility instead of removing the wrapper; ensure hidden controls are unfocusable and absent from the accessibility tree (for example, with inert and appropriate visibility semantics). A stable browser scrollbar gutter can prevent left/right jumps when the document's scrollability changes. Where appropriate, use transforms for visual transitions without changing document flow, avoid unrequested insertions above existing content, and validate at multiple viewport sizes. Reserve only the space actually needed; excessive permanent blank space can itself harm UX. Verify the result in browser traces and practical interaction tests.

## Exceptions
Some user-initiated expansion intentionally changes the page. Responsive layout naturally responds to viewport changes, and reserved slots must not create worse blank-space experiences. A paginator may legitimately be removed in a layout where it cannot shift any meaningful content, or where the page is expected to collapse. Native overlay scrollbars may not require explicit gutter reservation. CLS excludes certain shifts shortly after qualifying user input, but that exemption alone is not proof of good UX.

## Article author affiliation
The publication's co-authors include **Addy Osmani**, who worked at **Google** when the original article appeared (2020) and works at **Anthropic** as of December 2026 ([author biography](https://addyosmani.com/bio/)), and **Barry Pollard**, who works on **Google Chrome** ([professional profile](https://io.google/2024/speakers/barry-pollard/)). This identifies author employment only; it is **not evidence that the problem was observed inside either company**.
