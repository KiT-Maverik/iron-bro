---
id: FE-PF-003
name: 'Dynamically Inserted Content Causes Unreserved Layout Shift'
summary: 'Visible content unexpectedly moves when an image, embed, font, banner or asynchronous block appears without sufficient reserved space.'
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['agnostic']
frameworks: ['agnostic']
supportingPublications:
    - title: 'web.dev — Optimize Cumulative Layout Shift'
      link: https://web.dev/articles/optimize-cls
reporter: null
---

# Dynamically Inserted Content Causes Unreserved Layout Shift

## Problem

An image without meaningful dimensions, ad/embed with uncertain height, dynamically inserted banner or asynchronously expanded block changes geometry after nearby content is already visible. Some font swaps or layout-affecting animations similarly shift existing content. The code does not reserve expected space or coordinate insertion to avoid unexpected movement.

## Consequences

Readers lose their place and controls move under the pointer, sometimes causing a click on the wrong target. Repeated layout shifts worsen Cumulative Layout Shift (CLS) and perceived stability, particularly on slower devices or when network timing differs from local development.

## Detection

Inspect CLS attribution and layout-shift records in browser traces plus field data where available. Identify which element moved, which newly sized/inserted element caused the movement, and whether the movement followed a direct user interaction. Verify whether width/height, aspect-ratio, a minimum reserved slot or stable animation layout was missing. Do not report all DOM changes or user-requested expansion as a defect without an unexpected shift.

## Remediation

Provide width/height or aspect-ratio for responsive media, use realistic placeholders or bounded slots for ads and async content, and avoid inserting unrequested content above already visible material. Prefer transform-based visual movement where appropriate without changing layout. For delayed content, choose placement and user-triggered loading deliberately; measure CLS improvement in lab and field.

## Exceptions

Some user-initiated expansion intentionally changes the page. Responsive layout naturally responds to viewport changes, and reserved slots must not create worse blank-space experiences. CLS excludes certain shifts shortly after qualifying user input, but that exemption alone is not proof of good UX.

## Article author affiliation

The publication's co-authors include **Addy Osmani**, who worked at **Google** when the original article appeared (2020) and works at **Anthropic** as of December 2026 ([author biography](https://addyosmani.com/bio/)), and **Barry Pollard**, who works on **Google Chrome** ([professional profile](https://io.google/2024/speakers/barry-pollard/)). This identifies author employment only; it is **not evidence that the problem was observed inside either company**.
