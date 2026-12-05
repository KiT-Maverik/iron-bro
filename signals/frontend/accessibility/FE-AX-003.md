---
id: FE-AX-003
name: "Alternative Text Exists but Fails Its Image's Purpose"
summary: 'An image has syntactically present alt text yet fails to convey the information, destination or action that image represents in context.'
source: ai
categories: ['frontend', 'code-quality', 'accessibility']
languages: ['html', 'javascript', 'typescript']
frameworks: ['agnostic']
supportingPublications:
    - title: "Taarik Ashenafi and Keenan Zhou — Your alt text passes automated checks. That doesn't mean it's any good."
      link: https://github.blog/engineering/user-experience/your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good/
reporter: null
---

# Alternative Text Exists but Fails Its Image's Purpose

## Problem

An informative or functional image has an alt value such as a filename, generic 'image', placeholder, or unrelated repeated label that conveys no meaningful equivalent in its surrounding UI. An image used as the sole content of a link or button may describe its shape instead of the destination or action. Conversely, assigning verbose alt text to genuinely decorative media adds redundant noise; quality is contextual rather than a simple nonempty-string rule.

## Consequences

Assistive-technology users cannot identify the intended information or purpose, or must listen to redundant and misleading descriptions. A system can pass automated presence checks while providing a poor experience and false confidence.

## Detection

Determine whether the image is informative, decorative, functional or redundant with adjacent content. Examine the image itself _and_ its nearby heading, caption, surrounding prose and interactive container. Check whether a link containing only an image has a useful accessible name. Compare repeated alt labels in their visual/semantic group, not merely adjacent DOM order. Flag clearly vacuous strings deterministically; request human review for content adequacy rather than inventing certainty from a generative model. FE-008 is a generic accessibility process smell; use this specific signal for a demonstrably misleading accessible description.

## Remediation

For meaningful images, write concise contextual alt text that conveys function or unique information; for functional images, name the action or target. Use an empty alt for truly decorative images when appropriate and avoid redundant duplication of adjacent captions. Validate with representative screen-reader reading order and a reviewer familiar with the content; keep automated checks as triage, not final editorial authority.

## Exceptions

An empty alt is often **correct** for decorative or redundant images. A short 'logo' may be adequate when accompanying text already names it; precise usefulness depends on context. Not every repetition is harmful, and a valid existing description should not be rewritten merely because an AI can phrase it differently.

## Article author affiliation and observed company case

**Taarik Ashenafi and Keenan Zhou** authored this **GitHub Engineering** article on **24 August 2026**, describing work on a GitHub Accessibility Scanner plugin. GitHub's [Taarik Ashenafi author profile](https://github.blog/author/taarikashenafi/) identifies him as a **former GitHub accessibility-team software engineering intern**; this is a **historical**, not claimed current, affiliation. The article documents GitHub's scanner work, not a verified failure in any unrelated application. [Publication](https://github.blog/engineering/user-experience/your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good/).
