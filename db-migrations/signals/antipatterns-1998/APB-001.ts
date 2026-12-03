import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-001.md; source document remains immutable. */
const signal = {
    slug: 'ad-hoc-input-parser-does-not-implement-its-claimed-grammar',
    name: 'Ad Hoc Input Parser Does Not Implement Its Claimed Grammar',
    summary:
        "A homegrown parser accepts structured or free-form input using heuristics that fail to implement the input format's actual syntax and rejection rules.",
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Production input is parsed with ad hoc splits, substring searches, regular expressions or character-by-character rules whose supported grammar is more complex than those checks can reliably recognize. This may misinterpret legal values, silently truncate input or accept malformed structures. The concern is an implementation mismatch, not the mere existence of a custom parser or regular expression.',
    consequences:
        '- Equivalent inputs can be interpreted differently across components or fail unexpectedly at a downstream boundary.\n- Invalid or ambiguous data can be accepted without the intended validation, producing incorrect state or bypassing format-specific constraints.\n- Each new escape sequence, delimiter, nesting level or optional field forces fragile, locally inconsistent changes.',
    detection:
        '1. Identify the **actual input contract**: accepted syntax, delimiters, quoting/escaping, nesting, character encoding, optional values, size limits and error behavior. Use a formal specification where one exists.\n2. Trace parsing and validation from the untrusted input boundary to business logic. Compare each operation against the grammar it purports to support: look for unescaped delimiter splits, ad hoc token extraction, inconsistent canonicalization, incomplete parse consumption and default success on unexpected tokens.\n3. Construct representative valid, invalid and boundary cases grounded in that grammar, then inspect code or tests for correct handling. **Confirm** a contract mismatch or credible ambiguity before reporting; a complex input format without exhaustive code evidence is a research lead, not a confirmed flaw.\n4. Check existing standard parsers and framework validation, including whether the parser is intentionally limited to a documented, narrow subset.',
    remediation:
        "Use a maintained parser appropriate to the defined language or format, or implement an explicit small grammar with well-defined error handling when scope warrants it. Validate the entire input and reject unsupported forms predictably; preserve domain-specific restrictions after parsing. Add grammar-derived boundary and malformed-input tests, including quoting, escaping and size limits actually relevant to the format. The book's suggestion of lex/yacc is historical guidance, **not** a requirement to adopt parser generators for simple formats.",
    exceptions:
        'A small and intentionally constrained input language may be parsed safely with straightforward logic; a regular expression can be the correct complete implementation of a regular grammar. Framework-provided parsing may already satisfy the contract. The book also discusses conflicting sequences of UI actions; that variation concerns state-transition invariants, not proof of an incorrect input grammar. Do not require a generic parser or treat all input-validation bugs as this structural signal. Distinguish it from API-032 (a published contract diverges from a handler), and API-034 (duplicate JSON members interpreted differently across parsers).',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
