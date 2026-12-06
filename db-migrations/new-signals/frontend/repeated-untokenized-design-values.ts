import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Human-reported systemic design-token gap; distinct from bypassing an existing token contract (FE-009). */
const signal = {
    slug: 'frontend-repeated-untokenized-design-values',
    name: 'Repeated Untokenized Design Values',
    summary:
        'Repeated semantic styling decisions are copied as independent CSS literals without an appropriate shared token or theme contract, allowing visually related UI to drift.',
    source: 'human',
    category: 'MNT',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Multiple components or independently maintained style sections repeat values that represent the same design decision, such as brand colors, spacing scale steps, typography roles, border radii, shadows, or layer levels. The codebase has no suitable shared source of truth for these recurring semantics, so each use is edited independently. The issue is an absent or insufficient tokenization boundary, not the mere presence of numeric CSS literals or a requirement that all values live in one global stylesheet. A token contract may instead be expressed through scoped CSS custom properties, theme configuration, a utility framework, CSS-in-JS theme objects, or another deliberate system.',
    consequences:
        'A brand, theme, or accessibility change requires numerous synchronized edits; equivalent elements drift in spacing, color, typography, or contrast. Separate feature teams or coding agents introduce visually similar but incompatible values, making theming and design review more difficult. Duplicated literals can conceal decisions about which values should change together and which should remain distinct.',
    detection:
        'Identify concrete repeated literals across components or independent style regions and determine whether they express the same semantic decision rather than merely coincidentally equal values. Trace how the design value would change for a realistic brand, dark-mode, density, high-contrast, or spacing-scale update; inspect whether a shared token, class utility, theme object, or scoped custom property already provides authoritative ownership. Report only when missing reusable design values cause credible synchronization cost or observable inconsistency, and cite representative occurrences. Distinguish FE-009: when an established translation or design-token contract already exists and a component bypasses it, report Existing Hardcoded Presentation Content (FE-009) instead of this systemic absence of a token contract.',
    recommendations:
        'Define a minimal shared token vocabulary around genuine recurring design decisions, including semantic tokens (for example surface, text, accent, spacing roles) mapped to primitives only where useful. Use an appropriate central or scoped implementation: CSS custom properties, preprocessor variables, framework configuration, or a design-system theme module. Replace repeated values selectively, preserving component-local overrides, variant semantics, specificity, fallbacks, and accessible contrast. Validate theme and responsive variants, and document which tokens are authoritative; avoid inventing a globally shared token for every incidental measurement.',
    exceptions:
        'One-off component geometry, deliberate visual differences, calculations, vendor constraints, and coincidentally equal values do not need shared tokens. A small or short-lived interface may not justify a full token infrastructure. Scoped variables and framework utilities count as legitimate reuse; lack of a literal globals.css file or :root block is not itself a finding. Do not report again when FE-009 already captures bypass of an existing design-system convention.',
    supportingPublications: ['mdn-css-custom-properties', 'mozilla-css-style-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
