import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-001.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-unnecessary-ast-parsing',
    name: 'Unnecessary AST Parsing',
    summary:
        'Custom AST processing is introduced for tasks that standard tooling or simpler text-level operations already handle.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling'],
    problem:
        'A repository task calls for validating, formatting or transforming data already supported by existing language and build tooling, but an agent introduces a custom syntax parser and AST reconstruction path without a syntax-dependent requirement. The extra parser duplicates proven functionality and creates new compatibility, maintenance and error-reporting boundaries.',
    consequences:
        '- The parser creates new failure modes for syntax variants and increases maintenance and dependencies.',
    detection:
        'Locate the custom AST parse/visitor/serialization code and the stated requirement. Trace whether the operation truly depends on syntax semantics, source positions, safe rewrite of nested language constructs, or whether it only checks generated TS validity, formats files, or extracts an already-typed configuration. Compare supported TypeScript compiler, typechecker, formatter and existing codemod behavior with actual input variations; demonstrate unnecessary parsing or failure modes before flagging. The existence of an AST is not itself evidence of waste.',
    remediation:
        'Prefer an existing TypeScript check, validator, formatter, codemod or direct structured-data transformation for requirements they actually satisfy. If syntax-aware edits remain necessary, use the maintained AST API with regression tests for imports, comments, strings and nested syntax rather than an ad hoc parser. Verify the replacement preserves outputs and diagnostics.',
    exceptions:
        'AST parsing is appropriate for syntax-aware edits or analysis that genuinely require an AST. The concern is unnecessary custom parsing, not legitimate use of the TypeScript compiler API or established codemods.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
