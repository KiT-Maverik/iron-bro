import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Human-reported responsive-design failure; not a requirement to use mobile-first CSS ordering. */
const signal = {
    slug: 'frontend-responsive-layout-breaks-at-supported-viewports',
    name: 'Responsive Layout Breaks at Supported Viewports',
    summary:
        'A user-facing interface assumes an unsuitable viewport size, making supported narrow or intermediate layouts unusable despite a requirement to work across screen sizes.',
    source: 'human',
    category: 'UXP',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Pages, components, or interactions are effectively designed for one viewport and fail at another viewport that the product explicitly supports. Examples include rigid fixed-width containers or cards that cannot shrink, unnecessarily large min-width values, fixed heights that clip enlarged text, inflexible multi-column arrangements, tables and forms without usable narrow-screen behavior, and navigation or controls that become hidden or unreachable. A declaration such as width: 500px without a shrinking constraint can be a cause; the same component with max-width: 100% may shrink correctly. Mobile-first progressive enhancement is one useful design strategy, but the defect is broken responsive behavior, not the choice of CSS authoring order or whether media queries use min-width or max-width.',
    consequences:
        'People on supported phones, tablets, narrow windows, zoomed views, or embedded layouts may be unable to read content, navigate, reach a primary action, complete forms, or compare necessary information. Fragile breakpoint-specific overrides can also cause regressions at intermediate widths and increase maintenance effort.',
    detection:
        'Establish the supported viewport and zoom requirements from product documentation, design constraints, and actual usage rather than assuming all software is mobile-first. Inspect a representative route and key interactions at narrow, intermediate, and wide available widths; test long labels, translations, text resizing up to 200%, browser zoom, keyboard navigation, and realistic data. Check the relevant WCAG 2.2 reflow expectations (typically a 320 CSS-pixel-wide viewport for vertically scrolling content, with exceptions where two-dimensional layout is essential). Check for unintended horizontal page scrolling, clipped controls, colliding elements, inaccessible menus, overflow caused by rigid min-width or fixed dimensions, and missing content. Verify the actual layout failure and the responsible CSS/component constraints. Inspect fixed width/height, min-width, grid and flex minimum sizing, overflow, and text-wrapping rules in context. Using px rather than rem/em is not itself proof: both px- and rem-sized boxes can overflow if their constraints prohibit reflow, and a box sized in px can be responsive when allowed to shrink. A desktop-first stylesheet, a max-width media query, a horizontal scrolling data table, or a fixed-size local icon is not evidence by itself. If a failure is specifically about inaccessible interaction semantics, prefer the corresponding accessibility signal.',
    recommendations:
        'Define supported viewport behavior and content priorities; build fluid layouts with intrinsic sizing, flexible grid/flex constraints, sensible min/max widths, and content-driven breakpoints. For example, use max-width and width: 100% to let a fixed maximum card size shrink, and avoid unnecessary fixed heights for text-bearing controls. Choose rem/em for text-related scaling when appropriate, percentages/fr for fluid sizing, and px where precise local dimensions make sense; no unit guarantees responsiveness without suitable constraints. Often a compact default layout expanded for available space is effective, but retain a desktop-first approach where it meets supported requirements. Use responsive images, container queries, and progressive disclosure when appropriate, and ensure intentional overflow remains discoverable and usable. Test key journeys across representative widths, zoom, localization, and text growth, adding automated viewport regression coverage where it has value.',
    exceptions:
        'Deliberately desktop-only or fixed-size tools, specialized canvases, and constrained embedded interfaces may have an explicitly limited viewport contract. Some dense tables or editors reasonably scroll horizontally within a bounded region. An otherwise usable responsive interface need not be rewritten to mobile-first media queries or have every px declaration replaced with rem/em solely for style consistency. Test actual reflow, readability, and supported user preferences rather than enforcing a blanket ban on fixed sizes or pixels.',
    supportingPublications: [
        'mdn-learn-responsive-web-design',
        'mdn-css-length-units',
        'w3c-wcag22-reflow-understanding',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
