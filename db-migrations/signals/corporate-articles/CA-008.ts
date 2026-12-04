import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-008.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-improper-structured-data-parsing',
    name: 'Improper Structured Data Parsing',
    summary:
        'Ad-hoc text matching is used to parse structured input despite meaningful grammar, escaping or nesting requirements.',
    source: 'ai',
    category: 'CRS',
    areas: ['tooling'],
    problem:
        'A coding agent uses regex/string splitting as a general parser for YAML or similar structured formats. The approach breaks on legal nested structures, quoting, multiline fields or escape sequences.',
    consequences:
        '- Valid inputs are misread or silently corrupted.\n- Ad-hoc exception handling proliferates instead of honoring the format contract.',
    detection:
        '- Find handwritten pattern matching or naive splits used to decode general-purpose structured formats.\n- Compare accepted input forms to the official grammar; test nested, quoted, escaped, empty and multiline values.\n- Confirm whether the parser is intentionally limited to a strictly specified subset rather than assuming every regex is harmful.',
    remediation:
        '- Use a maintained parser for the target format, then validate the resulting shape.\n- If a restricted subset is intentional, document and reject unsupported constructs explicitly.',
    exceptions:
        '- Regex is appropriate for a narrow, well-defined, line-oriented format when no general parser semantics are promised.',
    supportingPublications: ['jlevy-lessons-spec-driven-agent-coding'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
