import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/**
 * Human-proposed frontend design consistency signal.
 * Unlike the missing design-token contract, this checks adherence to the
 * approved spacing/sizing scale even when tokens already exist.
 */
const signal = {
    slug: 'frontend-inconsistent-spacing-and-sizing-scale',
    name: 'Inconsistent Spacing and Sizing Scale',
    summary:
        'Related UI components use arbitrary gaps, padding, margins or dimensions that repeatedly diverge from the product’s intended spatial scale, producing inconsistent visual rhythm.',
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
        'A frontend applies unrelated spacing and sizing increments across comparable interface elements without following a shared, designer-approved spatial rhythm. For example, equivalent cards, forms, buttons or section gaps alternate between unrelated values where the design system calls for a predictable progression, such as a 4-point or 8-point grid with documented smaller increments. The discrepancy may be introduced through raw CSS numbers, incorrectly selected tokens, local component overrides or uncoordinated styles. The problem is inconsistent use of the intended scale, not the mere presence of pixel values, nor a requirement that every icon, font size or responsive dimension be divisible by four or eight. Where a product has not defined a scale, first establish whether inconsistent spacing actually causes a meaningful design inconsistency.',
    consequences:
        'Repeated components appear misaligned or unevenly spaced, weakening visual rhythm, grouping, hierarchy and perceived polish. Design reviews require repeated manual corrections, new components diverge from existing ones, and responsive variants become harder to maintain consistently. Inconsistent spacing can obscure which elements belong together even if each individual value appears reasonable in isolation.',
    detection:
        'Identify the product’s actual design specifications, Figma spacing variables, design tokens, component-library conventions or established layout patterns; ask the designer when the scale is undocumented or ambiguous. Compare representative repeated components, horizontal/vertical gaps, internal padding, gutters, section spacing and fixed control dimensions at supported viewport sizes. Trace computed styles back to CSS, utility classes, theme tokens and local overrides. Collect concrete mismatches between semantically equivalent roles and check whether they produce visible inconsistency or unnecessary maintenance. Verify whether deliberate exceptions are approved for typography, optical alignment, minimum touch targets, borders, icons, fluid/responsive layouts or third-party embeds. Do not infer a defect from a value such as 6px, 10px or 15px alone, nor assume the project must use a specific 4px/8px grid. Distinguish this from Repeated Untokenized Design Values, which identifies missing shared design decisions: an existing token system can still be used with an inconsistent scale.',
    recommendations:
        'Review the inconsistent spacing with the product designer and agree on the canonical scale, its semantic spacing/sizing roles and documented exceptions. Prefer the design system’s existing tokens, component variants and layout utilities; if needed, define an appropriate 4-point, 8-point or other product-specific scale jointly rather than imposing one unilaterally. Normalize the representative repeated components and their responsive states to the approved steps, then use visual regression checks, component examples, lintable design-token rules or code-review guidance to prevent drift. Preserve accessibility minimum dimensions, typography legibility and intentionally different optical proportions. The goal is a cohesive user interface and a happier designer, not mathematical uniformity for its own sake.',
    exceptions:
        'Purposeful optical adjustments, 1px borders, typography metrics, fluid/percentage sizing, accessible touch-target minimums, illustrations, and component-specific responsive constraints can legitimately deviate from a nominal spacing grid. Design systems may use several coordinated sub-scales (for example 2px micro-spacing with 8px layout rhythm) or nonuniform steps. A deliberate, documented design choice is not a defect solely because a number fails a modulo test. Do not report an additional finding when the same evidence and remediation are already fully captured by a missing-token or existing-token-bypass signal.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
