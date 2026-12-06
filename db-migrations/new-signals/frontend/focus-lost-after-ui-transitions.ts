import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-focus-lost-after-ui-transitions',
    name: 'Focus Lost After UI Transitions',
    summary:
        'A frontend UI transition removes or relocates the active element without a predictable, usable keyboard focus destination.',
    source: 'ai',
    category: 'ALY',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Opening or closing a dialog, deleting the focused row, changing tabs, finishing an inline edit, or navigating between client-side routes leaves keyboard focus on document body, on a hidden/unmounted element, behind a modal, or on an unrelated control. Focus movement is not coordinated with the interaction's semantic destination. The issue is observed keyboard/assistive-technology disorientation, not the absence of a global focus-on-navigation rule.",
    consequences:
        'Keyboard users lose their position, need to tab through unrelated controls again, or interact with content behind an active dialog; screen-reader context can become difficult to discover. Focus jumps may make workflows slow or unusable.',
    detection:
        'Run representative transitions using keyboard navigation and inspect document.activeElement before/after. Verify focus lands in an appropriate visible enabled element, that modal focus remains contained while open, that closing typically restores focus to the opener when it exists, and that removal of the opener has a reasonable fallback. Check framework router and native-dialog behavior before requiring custom code. Distinguish missing labels or keyboard semantics (FE-AX-001) from focus management; do not claim every SPA route change must focus exactly the same element.',
    recommendations:
        'Define a focus destination for each meaningful UI transition; leverage native dialog and tested component-library behavior, return focus to the originating element when appropriate, or select a logical successor after deletion. Manage modal focus without trapping users permanently and coordinate focus updates after the new DOM commits. Test keyboard, screen readers, conditional rendering and route changes across relevant flows.',
    exceptions:
        'Deliberate focus retention on still-visible controls, native browser-handled focus behavior, and noninteractive cosmetic transitions may be correct. If the activating control no longer exists, restoring focus there is impossible; choose an accessible alternative.',
    supportingPublications: ['w3c-aria-dialog-modal', 'w3c-wcag22-focus-order'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['source-wcag'];
export default signal;
