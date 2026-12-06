import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated human-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-insufficient-interactive-target-size',
    name: 'Insufficient Interactive Target Size',
    summary:
        'Interactive targets are too small or crowded to activate reliably by pointer or touch, without an applicable WCAG spacing or control exception.',
    source: 'human',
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
        'Clickable icons, links, row actions, controls, or touch targets are rendered with a pointer activation region that is too small or densely adjacent for the supported accessibility standard. The visible icon may be tiny even though the actual hit area is adequate, or the visible artwork may be large but the interactive element itself is narrow. WCAG 2.2 SC 2.5.8 Target Size (Minimum) uses 24 by 24 CSS pixels or sufficient spacing, subject to specified exceptions; it is not a blanket mandate that every control measure 44 pixels.',
    consequences:
        'People with limited dexterity, motor tremor or touch accuracy trigger neighboring actions, miss important controls, or struggle to use the application. Small high-impact actions such as Delete or Close can cause accidental changes.',
    detection:
        'Inspect the actual pointer hit rectangles in a rendered interface at relevant zoom, device and layout configurations. Measure targets and spacing to adjacent targets according to WCAG 2.2 SC 2.5.8, and verify whether inline text links, equivalent controls, user-agent controls, or essential presentation exceptions apply. Check icon buttons, compact list actions, pagination and mobile toolbars; evaluate pointer/touch usability. Do not issue findings from icon glyph dimensions alone when padding or an invisible hit region makes the real target adequate. If a custom control is missing keyboard/ARIA semantics, use the corresponding accessibility signal instead.',
    recommendations:
        'Increase the interactive hit area through button sizing or padding, add sufficient space between neighboring targets, or provide an equivalent easy-to-activate action while preserving visual design. Use appropriate accessible native semantics and ensure targets do not unexpectedly overlap. Test at supported viewport widths and text zoom, considering actual WCAG exceptions rather than mechanically changing every icon to one fixed size.',
    exceptions:
        'WCAG SC 2.5.8 permits spacing-based satisfaction and exceptions such as inline targets, equivalent targets, and controls whose presentation is essential or user-agent-determined. Do not report an acceptable small visible icon with a sufficiently large effective hit area.',
    supportingPublications: ['w3c-wcag22-target-size-minimum'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['source-wcag'];
export default signal;
