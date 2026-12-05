---
id: FE-CSS-002
name: 'Measured Runtime CSS Generation Dominates UI Rendering'
summary: 'A runtime styling system injects or evaluates styles on hot paths with verified server or client rendering overhead that could be avoided.'
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['javascript', 'typescript']
frameworks: ['agnostic']
supportingPublications:
    - title: 'Josh Black and Marie Lucca — Improving site performance by shipping more CSS'
      link: https://github.blog/engineering/architecture-optimization/improving-site-performance-by-shipping-more-css/
reporter: null
---

# Measured Runtime CSS Generation Dominates UI Rendering

## Problem

A frontend styling stack generates, hashes, serializes, allocates or injects CSS during component initialization or SSR, repeatedly performing work that can instead be extracted at build time. The pattern becomes problematic when numerous styled components and repeated render paths make runtime style management a substantial measured cost. This is not an assertion that every CSS-in-JS library is inefficient.

## Consequences

SSR latency, hydration or component initialization time and JS heap/CPU use can increase. Expensive runtime style injection competes with useful rendering work, and styles may carry additional bundle weight. Moving styles without respecting dynamic themes or runtime values can break behavior.

## Detection

Profile representative routes and high-cardinality component trees, attributing CPU/heap and SSR cost to style generation/injection rather than ordinary React rendering or CSS parsing. Examine whether styles are static or build-time extractable, and whether caching already avoids repeat work. Compare with a realistic alternative or targeted baseline. FE-PF-001 concerns forced browser _layout_; this signal concerns _style generation/execution_.

## Remediation

Where supported and justified by measurements, shift static rules to CSS Modules, extracted CSS or a build-time solution, keeping runtime CSS variables or other scoped dynamic styling when needed. Avoid broad rewrites when an isolated hot path or configuration adjustment fixes the cost. Measure SSR and client initialization after migration, and verify dynamic themes, specificity, critical CSS and stylesheet loading.

## Exceptions

Many CSS-in-JS tools extract styles at build time or optimize runtime costs effectively. Rich user-defined theming can justify dynamic generation. An unmeasured style-library preference is not a code-review defect.

## Article author affiliation and observed company case

**Josh Black and Marie Lucca** authored this **GitHub Engineering** article on **25 September 2026**. The article reports a first-party GitHub Primer migration and measured performance results; Marie Lucca is described as a GitHub Primer engineer in the [GitHub author profile](https://github.blog/author/francinelucca/). This is a **documented GitHub case**, not a claim that an unrelated CSS-in-JS project has the same overhead. [Publication](https://github.blog/engineering/architecture-optimization/improving-site-performance-by-shipping-more-css/).
