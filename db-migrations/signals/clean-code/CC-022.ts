import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-022.md; database identity is allocated on import. */
const signal = {
    slug: 'identifiers-conceal-the-concept-they-represent',
    name: 'Identifiers Conceal the Concept They Represent',
    summary:
        'Names require non-obvious mental translation because they omit the domain concept, units or role needed to understand their use.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Important names such as `d`, `data2`, `tmp`, cryptic abbreviations or stale type-encoded identifiers conceal the concept, responsibility or units that readers need to understand a nontrivial operation. In a large scope, a name that once made sense locally may become ambiguous; a redundant type prefix can also actively mislead when the underlying type changes. The issue is **material loss or distortion of meaning**, not the number of characters in a variable name. Chapter 5 of the second edition contrasts a vague benefit-eligibility conditional plus explanatory comment with an intention-revealing predicate, and shows how named intermediate values can clarify a subsystem-dependency check; these support renaming/extraction when it genuinely improves understanding, not generating single-use variables or wrapper functions indiscriminately. In Chapter 4 of the second edition, examples distinguish opaque `d` from names that identify elapsed days, warn against container-type names that misstate representation (`accountList` when it is not a list), and show when contextual grouping can clarify names more effectively than long prefixes. These examples support checking actual reader confusion, not a minimum identifier length.',
    consequences:
        '- Reviewers must repeatedly trace assignments and implementations to infer the same domain idea.\n- Similar-looking identifiers can be interchanged or misconstrued, especially across distant call sites.\n- Names tied to an outdated representation can persist after a type or behavior change.',
    detection:
        "Chapter 7 of the second edition distinguishes a function name that accurately states its abstract contract from one that merely narrates its low-level arithmetic. Judge the function name against its **scope and frequency of use**: widely reused public operations favor concise established vocabulary, whereas narrowly scoped private functions can need more detailed names. Do not turn the author's inverse scope/length heuristic into a compulsory naming formula. \nIdentify the scope, actual use, type and domain role of the suspect identifier. Ask what a maintainer who understands the surrounding module can infer without inspecting distant definitions, and whether a concrete incorrect interpretation is plausible. Check for units, lifecycle meaning, contradictory encoded type prefixes and misleading near-duplicates. In Chapter 16, `SerialDate` exposes a storage representation even though the abstraction models day dates, and the author questions whether `addDays` misleadingly implies mutation when it returns a new date (pp. 271 and 279–281). Treat these as real naming/contract concerns only if a reasonable consumer can infer the wrong abstraction or effect.  From Chapter 2, check whether names are meaningfully searchable where used widely, require mental translation, or add irrelevant project-wide prefixes that drown autocomplete. Confirm that a name reveals relevant domain context without falsely implying a different type, ownership or invariant. Compare established domain vocabulary and approved local abbreviations. **Confirm** a real readability or correctness cost; short conventional loop indices and standard mathematical symbols in tiny scopes are valid. Distinguish from RG-RT-017, which focuses on **operation names that actively misstate observable behavior**, and AR-006, which focuses on cross-module inconsistency.\n\n**Type-level domain language check (Effective TypeScript, Item 41):** compare public interfaces, types, alias names and important properties with the terms actually used by the application and its subject-matter experts. Names like `AnimalInfo`, `Entity` or a generic `status` can obscure conservation status, genus/species or another meaningful domain concept; more elaborate domain-specific names are justified when they distinguish genuinely different meanings. Show a consequential misreading or divergent vocabulary at a real use site before flagging. Do not demand that every generic infrastructure utility use domain terminology or prohibit well-established short names.\n\n**Variable-name meaning check (Code Complete, Ch. 11 §§11.1–11.2):** distinguish a count from an index, a unit from a generic numeric value, and the positive condition represented by a boolean. Inspect vague `flag` names and compound negations only where they make an important branch or state transition genuinely ambiguous; trace the actual values and callers rather than requiring every boolean name to be affirmative. Local `i`/`j` indices and conventional short mathematical names remain legitimate in narrow, unambiguous scopes.",
    remediation:
        "Choose an intention-revealing name appropriate to the symbol's scope and stable domain abstraction, including units when ambiguity affects correctness. Prefer domain vocabulary when it actually communicates the underlying concept; add a meaningful owning type or scope when that is clearer than prefixing every local identifier. Keep short conventional names for narrow loops and small algorithmic scopes. Rename related callers and tests consistently. Where an operation returns a new immutable value, prefer existing project vocabulary that makes its non-mutating contract clear; test real callers or preserve compatibility aliases when the old name is public. Remove obsolete type/scope encoding when it creates misleading duplication of type information; preserve explicit representation cues when they actually distinguish meaningful domain objects.",
    exceptions:
        'In the second-edition debate, Martin prefers highly descriptive names for very small-scope helpers while Ousterhout argues that excessively long, hard-to-parse names may convey **less useful information** than a short name plus an accurate interface comment. Neither position is established as a universal rule. A long, parseable domain term is not a defect just for its length; neither is a concise conventional name made unclear solely because it relies on documented context. Diagnose reader misunderstanding of the *actual concept*, not a naming style preference.\nTiny local variables, well-known domain terms and conventional notation can be clearer with short names. Public protocol identifiers, externally mandated schemas and established shared terminology may not be freely renamed. Do not demand verbose names for one-line local transformations or treat every abbreviation as a defect.',
    supportingPublications: [
        'clean-code-1e',
        'clean-code-2e',
        'ub-mode-guide-rev-3da62bf',
        'a-philosophy-of-software-design',
        'effective-typescript-2e',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'a-philosophy-of-software-design',
    'effective-typescript-2e',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
