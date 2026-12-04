import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Human-reported text scalability defect, not a blanket prohibition on CSS px. */
const signal = {
    slug: 'frontend-text-scaling-breaks-ui',
    name: 'Text Scaling Breaks UI',
    summary:
        'A frontend interface prevents user-preferred text sizing or loses content and functionality when text is enlarged, making its typography and controls inaccessible.',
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
        'Text sizing or the surrounding component constraints fail to accommodate browser or operating-system text-size preferences or text enlargement. Typical mechanisms include replacing the user-preferred root font scale with a rigid pixel-based baseline, typography sized exclusively in viewport units, fixed-height text controls with clipping or hidden overflow, or wrappers that truncate or obscure enlarged labels and error messages. The defect is demonstrated loss of legibility, scaling, content, or operability—not the presence of a px unit in isolation. Relative units such as rem and em often preserve font-relative scaling, but they do not automatically fix containers that clip enlarged content.',
    consequences:
        'People who need larger text cannot comfortably read labels, form guidance, navigation, or status messages; enlarged text may be clipped, overlaid, truncated, or cause interactive controls to become unusable. Users may be forced to choose between readable text and completing essential tasks. Design changes intended to improve text sizing can also break multiple component variants when size constraints are not tested together.',
    detection:
        'Identify the product’s accessibility requirements and the intended browser/device support. Compare the interface at default sizing and with text-only scaling to at least 200% where supported, including changed browser default font-size preferences, while separately testing page zoom and narrow viewport reflow. Check navigation, buttons, inputs, dialogs, tooltips, validation messages, multiline and translated labels, and long dynamic content for retained meaning and functionality. Trace failures to font-size declarations, root sizing overrides, viewport-only font sizing, line-height, fixed heights, white-space, overflow, or component constraints. Verify actual failure of text scaling or loss of content/functionality; do not flag px-based borders, icons, or even a px font size solely by syntax, since browser zoom and other mechanisms may still satisfy the requirement. Distinguish from the responsive-layout signal: use that signal for spatial reflow failure at supported viewport widths, and this one when independently enlarged/user-preferred text is the central failure mechanism.',
    remediation:
        'Prefer typography based on the user’s root font-size using rem/em or an equivalent accessible design-system scale, and avoid unnecessarily overriding the root baseline. Allow text-bearing components to grow, wrap, and reflow; use appropriate unitless line-height, intrinsic sizing, and flexible min/max constraints rather than fixed heights that clip larger text. When using viewport-dependent or fluid font sizing, include accessible font-relative bounds and verify that text can still grow. Retest text-only scaling, keyboard/focus access, localization, and supported zoom modes without imposing a blanket migration from px to rem on all CSS declarations.',
    exceptions:
        'CSS pixels are valid for borders, icons, precise decorative sizing, and contextual dimensions; a px declaration does not prove a text-resizing failure. Some essential two-dimensional widgets, user-controlled presentations, and component-specific typographic constraints warrant special treatment, but the actual text-resizing requirement and supported platform behavior still apply. A responsive layout may work at narrow widths while separately failing text enlargement, or vice versa; report the most specific observed root cause, not both signals for one manifestation.',
    supportingPublications: [
        'mdn-css-font-size',
        'w3c-wcag22-resize-text-understanding',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
