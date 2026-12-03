import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/accessibility/FE-AX-003.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-accessibility-alternative-text-exists-but-fails-its-image-s-purpose",
    "name": "Alternative Text Exists but Fails Its Image's Purpose",
    "summary": "An image has syntactically present alt text yet fails to convey the information, destination or action that image represents in context.",
    "source": "ai",
    "category": "ALY",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "html",
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An informative or functional image has an alt value such as a filename, generic 'image', placeholder, or unrelated repeated label that conveys no meaningful equivalent in its surrounding UI. An image used as the sole content of a link or button may describe its shape instead of the destination or action. Conversely, assigning verbose alt text to genuinely decorative media adds redundant noise; quality is contextual rather than a simple nonempty-string rule.",
    "consequences": "Assistive-technology users cannot identify the intended information or purpose, or must listen to redundant and misleading descriptions. A system can pass automated presence checks while providing a poor experience and false confidence.",
    "detection": "Determine whether the image is informative, decorative, functional or redundant with adjacent content. Examine the image itself *and* its nearby heading, caption, surrounding prose and interactive container. Check whether a link containing only an image has a useful accessible name. Compare repeated alt labels in their visual/semantic group, not merely adjacent DOM order. Flag clearly vacuous strings deterministically; request human review for content adequacy rather than inventing certainty from a generative model. FE-008 is a generic accessibility process smell; use this specific signal for a demonstrably misleading accessible description.",
    "remediation": "For meaningful images, write concise contextual alt text that conveys function or unique information; for functional images, name the action or target. Use an empty alt for truly decorative images when appropriate and avoid redundant duplication of adjacent captions. Validate with representative screen-reader reading order and a reviewer familiar with the content; keep automated checks as triage, not final editorial authority.",
    "exceptions": "An empty alt is often **correct** for decorative or redundant images. A short 'logo' may be adequate when accompanying text already names it; precise usefulness depends on context. Not every repetition is harmful, and a valid existing description should not be rewritten merely because an AI can phrase it differently.",
    "supportingPublications": [
        "github-engineering-user-experience-your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-github"];
export default signal;
