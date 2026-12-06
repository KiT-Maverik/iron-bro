import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-animations-ignore-reduced-motion',
    name: 'Animations Ignore Reduced Motion',
    summary:
        'Nonessential animated UI motion remains intense when a user requests reduced motion, without an accessible alternative.',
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
        'A frontend animates parallax, large-scale movement, scroll-tied effects, view transitions, or other potentially disorienting motion but ignores an applicable reduced-motion preference or equivalent product requirement. Merely using animations is not a defect: the concern is nonessential movement that persists despite a clear user preference, lacks controls, or interferes with task completion. WCAG 2.2 2.3.3 Animation from Interactions is Level AAA, so do not misstate it as a universal AA failure.',
    consequences:
        'Motion-sensitive users may experience dizziness, nausea or discomfort; essential information can be harder to follow when content continuously moves. A visually polished animation can undermine usability on supported platforms.',
    detection:
        'Identify notable movement triggered by interaction or application state and inspect CSS media queries plus JS animation libraries for prefers-reduced-motion handling. Enable reduced motion at the OS/browser level and exercise the actual animation path; verify movement is removed, reduced or replaced while preserving meaning and functionality. Separate necessary progress indication, functional position changes and subtle nondisorienting transitions from decorative motion. Do not flag every transition or automatically claim an AA violation.',
    recommendations:
        'Honor reduced-motion settings in CSS and JavaScript animation systems, replacing large spatial motion with restrained fades or static state changes where appropriate. Provide product-specific control when justified and preserve accessibility of interactions and progress. Test user-preference changes and server/client initial rendering where preferences are used.',
    exceptions:
        'Motion essential to the task, such as demonstrating a physical movement or a genuinely functional animation, may need a carefully justified alternative rather than indiscriminate removal. Small nondisorienting effects can be acceptable depending on requirements.',
    supportingPublications: ['mdn-prefers-reduced-motion', 'w3c-wcag22-animation-from-interactions'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['source-wcag'];
export default signal;
