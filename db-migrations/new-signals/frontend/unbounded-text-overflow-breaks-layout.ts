import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Human-reported failure of layouts to handle unpredictable text content. */
const signal = {
    slug: 'frontend-unbounded-text-overflow-breaks-layout',
    name: 'Unbounded Text Overflow Breaks Layout',
    summary:
        'A text-bearing frontend component has no effective strategy for oversized or unbreakable content, allowing valid dynamic values to overflow, enlarge, or obscure nearby UI.',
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
        'A component that accepts potentially long, variable-length or untrusted text assumes normal-length words and lacks an effective policy for wrapping, constrained overflow, truncation, or expansion. Long URLs, paths, identifiers, filenames, user-entered strings, localized text, or API values without natural break opportunities can then force the containing box beyond its available space, cause a Flexbox/Grid track to resist shrinking, overlap adjacent controls, or clip important content. The issue is a broken content-resilience contract, not merely the absence of a particular CSS property. Ordinary prose may already wrap correctly without explicit declarations.',
    consequences:
        'A single unusually long but valid value can stretch cards, tables, and navigation, push action buttons off-screen, overlap adjacent text or controls, create unwanted horizontal scrolling, or hide critical information. Failures can appear at desktop widths as well as on narrow screens and may remain undetected when tests only use short placeholder strings. Inappropriate silent truncation can also prevent people, including assistive-technology users, from accessing necessary details.',
    detection:
        'Identify text regions accepting variable-length content, including names, titles, URLs, IDs, messages, file paths, translations and fetched data. Exercise representative realistic inputs: short and long prose, a long unbroken token, a URL or email address, a localized string, and repeated unusually long values. Inspect the actual computed layout at supported container widths for overflow, sibling displacement, clipping, and loss of keyboard or screen-reader access. Trace the owning box and ancestors through white-space, overflow-wrap, word-break, text-overflow, line-clamp, min-width, min-inline-size, flex/grid intrinsic minimum sizing, and available inline size; check inherited rules and existing component abstractions before reporting. Verify an actual layout or information-access failure: the absence of text-overflow: ellipsis or overflow-wrap on an element is not enough. Differentiate from generic Responsive Layout Breaks at Supported Viewports: report this narrower signal when the decisive trigger is a long or unbreakable content value, even on an otherwise supported wide viewport; do not report both for the same failure.',
    remediation:
        'Choose the behavior according to the content contract. Preserve full information with normal wrapping and overflow-wrap: anywhere when long tokens must break, and ensure the parent can shrink with appropriate min-width: 0, min-inline-size: 0, or minmax(0, 1fr) where justified. If a compact single-line or multi-line label is genuinely required, apply a coherent truncation or line-clamp strategy with controlled overflow and a reliable keyboard/touch/assistive-technology-accessible way to inspect the full meaningful value. For intentionally scrollable regions, constrain scrolling to the relevant container and maintain discoverability. Avoid globally forcing word-break: break-all or overflow: hidden merely to suppress visible symptoms; test natural text, long tokens, localization, zoom and related interactive controls after changing layout constraints.',
    exceptions:
        'Fixed-format fields with enforced length limits, intentionally scrollable code/log views, data grids with designed overflow, and components already inheriting effective wrapping or truncation policies do not require additional CSS. Content that can be clipped without losing important meaning may be safely truncated; essential labels, identifiers, instructions and interactive controls generally need a usable full-content path. Do not require ellipsis everywhere, truncate semantically important values solely to preserve appearance, or issue a finding without confirming a realistic failure.',
    supportingPublications: [
        'mdn-css-overflow-wrap',
        'mdn-css-wrapping-breaking-text',
        'mdn-css-text-overflow',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
