import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/accessibility/FE-AX-001.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-accessibility-css-only-widget-lacks-accessible-interaction-semantics",
    "name": "CSS-Only Widget Lacks Accessible Interaction Semantics",
    "summary": "A visually interactive CSS-only control does not expose or support the keyboard, role, state and interaction behavior users need.",
    "source": "ai",
    "category": "ALY",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A CSS-only toggle, tab set, accordion or other custom widget is assembled from hidden checkboxes, labels, selectors or visually reordered elements. It may look correct for mouse users but conceal the actual input from keyboard navigation, fail to announce its state or semantic relationships, or mismatch visual and reading order. CSS alone does not automatically implement the interaction contract of a custom composite widget.",
    "consequences": "Keyboard-only or assistive-technology users cannot activate the control, discover its current state or understand which content belongs to it. A visually working demo can pass superficial UI review while remaining unusable to part of the audience.",
    "detection": "Identify the widget's intended semantic role and applicable interaction pattern. Inspect actual focusability, accessible name, exposed role/state (for example aria-pressed for a toggle button, when appropriate), keyboard input, screen-reader announcement and document/focus order. Test on keyboard and representative accessibility tools. Do not mark all CSS-only styling wrong: native input, details/summary and button semantics can be accessible with CSS-driven appearance. FE-008 covers accessibility deferred as a general process issue; report this specific broken interaction only with concrete evidence.",
    "remediation": "Use a native control when its semantics match the task, keep its interactive element keyboard-accessible, and expose the required name, state and relationships. If a custom widget is genuinely needed, implement appropriate ARIA pattern and keyboard behavior with well-scoped JavaScript rather than relying on clever selectors alone. Retest interaction, focus visibility and reading order; do not add ARIA that contradicts native semantics.",
    "exceptions": "CSS-only decoration around a fully native, keyboard-operable control is generally appropriate. Simple native disclosure elements can support accessible interaction without script. A demo or decorative element that is not actually an interactive widget should not be held to a widget keyboard contract.",
    "supportingPublications": [
        "adrianroselli-2023-03-css-only-widgets-are-inaccessible-html"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
