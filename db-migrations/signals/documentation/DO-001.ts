import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/documentation/DO-001.md; no source ID or person is a trusted database identity. */
const signal = {
    slug: 'documentation-low-information-documentation',
    name: 'Low-Information Documentation',
    summary: 'Documentation repeats obvious facts and boilerplate without useful constraints or operational knowledge.',
    source: 'human',
    category: 'MNT',
    areas: ['documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'README files, interface comments, implementation comments or other active documentation repeat self-evident information and generic instructions without supplying the non-obvious semantics, rationale or operational knowledge their intended readers actually need.',
    consequences:
        '- High-value information is harder to find among low-information prose.\n- Reviewers or agents may treat a detailed-looking comment as sufficient while it omits units, semantics, purpose or invariants essential to the operation.',
    detection:
        "The appendix contains a **disagreement**, not a consensus that comments should be minimized: Martin argues against redundant/misleading explanatory text, while Ousterhout maintains that reliable interface and algorithm comments often communicate information that names cannot. Both accept that an obvious restatement adds little and an inaccurate comment is harmful; they disagree on the general cost of missing versus wrong comments. This signal must identify a *specific genuinely redundant or misleading passage and its cost*, and must not suggest removing accurate preconditions, algorithm rationale, error semantics or public API contracts merely because the code is readable to its author.\nCompare low-value documentation restatements with missing decision rationale and constraints. Chapter 5 of the second edition distinguishes redundant or mechanically mandated field/function Javadocs, vague decorative comments and noise that merely repeats what an identifier already says. Check whether the comment adds contract semantics, failure conditions, algorithm rationale or essential usage information; the presence of a header or generated doc format alone is not proof of value or harm. Distinguish redundant line-by-line commentary from material intent, consequences, safety warnings, legal notices, protocol constraints and public API contracts that code alone may not communicate. Compare each potentially misleading explanation to current behavior instead of flagging comment length or presence. In Chapter 6 of the second edition, the ReporterConfig example places verbose Javadocs between two adjacent field declarations even though the comments add no contract; their removal restores visual grouping. This is evidence of **redundant commentary disrupting a meaningful unit**, not a finding for any blank line or any public-facing documentation.\n\n1. Choose a real consumer task and its entry point: README onboarding, public API, implementation comment or operational guide. Identify what the reader must learn to complete the task safely.\n2. Locate passages that restate identifiers, narrate neighboring code line by line, repeat generated usage text or contain generic promises without concrete project knowledge. Compare each with what its reader can already infer.\n3. Check whether that material obscures or substitutes for consequential information: units, representation, invariants, preconditions, error semantics, dependency ownership, deployment prerequisites or decision rationale. Show a concrete navigation burden, misleading impression of completeness or duplicate maintenance cost; length alone is not evidence.\n4. Identify the actual audience and purpose. A beginner tutorial may legitimately explain basic syntax; a purpose-oriented comment can clarify a complex block despite restating some code.\n5. If a **necessary API contract is absent**, prefer APSD-009; if documented but poorly discoverable, prefer DO-002; if contradicted by current implementation, prefer APSD-011. RG-CS-013 Comments instead diagnoses comments compensating for *opaque executable code* whose naming or decomposition should be improved; use DO-001 when the principal issue is low-information documentation itself, including README or reference material. Do not issue several findings for one documentation failure.\n\n**Source-code comment check (Ousterhout, Chapter 13):** “initialize caret variables” beside obvious assignments offers little information; explaining what caret state *means*, why it is initialized there or which invariant must hold can be useful. Prefer higher-level intent over mechanical narration. Do not mandate comments on self-evident helpers or delete helpful training material solely because it seems simple to an expert.\n\n**Decision completeness check — Cover Your Assets (Brown et al., Chapter 6):** check whether a purported final requirements/design document lists incompatible options yet omits a selected approach, mandatory priorities or decision ownership. Confirm actual implementation ambiguity rather than penalizing a deliberately exploratory RFC.\n\n**Reader-purpose check (Software Engineering at Google, Ch. 10):** determine whether a reference page, tutorial, conceptual guide or landing page helps its intended consumer complete the relevant task. For example, a public API reference dominated by internal design deliberations can obscure the method's actual contract; a landing page that repeats long, independently maintained procedures can hide authoritative navigation. Compare the apparent audience and contents, and demonstrate a concrete retrieval or comprehension cost. A tutorial intentionally explaining basics to newcomers and a design document explaining rationale are not low-information merely because another audience would prefer shorter text.",
    remediation:
        'Delete or condense genuinely redundant passages only after identifying their audience and useful content. Replace noise with information readers cannot safely infer: purpose, non-obvious behavior, invariants, commands, prerequisites, trade-offs, rationale or references to authoritative decisions. Prefer concise block-level explanations over line-by-line narration; keep accessible onboarding explanations where they serve the intended audience. Recheck whether a representative reader can complete the task without the removed material, and avoid independently maintained copies of canonical contracts.\n\nFor implementation-facing specifications with unresolved alternatives, identify the decision owner, required versus optional behavior, and explicit status or next decision point. Do not silently interpret an exploratory RFC as an approved contract.',
    exceptions:
        'Basic explanations can be useful in learning-oriented documentation for its audience. Security/performance rationale, deliberate design trade-offs, validated public API documentation, licensing and warnings about surprising consequences are often valuable even when verbose.',
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-1e',
        'clean-code-2e',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [
    'software-engineering-at-google',
    'clean-code-1e',
    'clean-code-2e',
    'a-philosophy-of-software-design',
    'antipatterns-1998',
    'code-complete-2e',
];
export default signal;
