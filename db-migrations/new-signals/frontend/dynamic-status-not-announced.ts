import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-dynamic-status-not-announced',
    name: 'Dynamic Status Not Announced',
    summary:
        'Important dynamic status feedback appears visually but is not programmatically exposed to assistive technologies when it must be announced without moving focus.',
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
        'A result count, form-success confirmation, asynchronous status, availability update, or nonblocking error message appears or changes in the rendered interface without an accessible status role/live-region strategy or another reliable programmatic notification. Sighted users see the update, but keyboard/screen-reader users who remain focused elsewhere may never know that the operation completed or failed. This targets WCAG 2.2 SC 4.1.3 status messages, not all text added dynamically.',
    consequences:
        'Assistive-technology users may keep waiting, resubmit actions, miss updated search results or not understand why a task failed. Repeated or assertive announcements can also interrupt users if implemented indiscriminately.',
    detection:
        'Identify actual visual status messages that do not receive focus and verify their purpose against the WCAG definition. Trigger success, errors, counts and progress transitions using a screen reader or accessibility tree inspection; check role=status, role=alert, aria-live, atomicity and whether the live container existed before updates when required. Confirm an important update is missed, not simply that a container lacks aria-live. Distinguish form error labels, focus transitions, and already-announced native widgets; do not flag all appended content.',
    recommendations:
        'Use role=status/polite live regions for nonurgent updates and role=alert/assertive only for genuinely urgent interruptions; attach accessible labels and avoid duplicate announcements. Prefer built-in framework/design-system notification components that implement the contract. Place live-region containers consistently, announce concise updates, and test with representative screen readers without shifting focus unnecessarily.',
    exceptions:
        'Visual content that is not a status message, messages that receive focus through another accessible workflow, or appropriately handled native controls may not need a separate live region. Avoid announcing every keystroke or background refresh as a status update.',
    supportingPublications: ['w3c-wcag22-status-messages'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['source-wcag'];
export default signal;
