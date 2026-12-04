import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-026.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-query-dataset-selection-ignores-the-available-semantic-contract',
    name: 'Query Dataset Selection Ignores the Available Semantic Contract',
    summary:
        'A query-generation or dataset-routing workflow selects sources by names or column matches while bypassing applicable population, grain, freshness or ownership constraints.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'tests', 'agent-workflows'],
    problem:
        'An analytics query-generation workflow, query template library or dataset router selects a source because its table name or columns look relevant while ignoring available **semantic selection criteria** for the requested population, grain, freshness, ownership or business definition. This is a repeatable implementation/agent-orchestration weakness when a repository-visible query builder, prompt, mapping or validated-query contract fails to apply the relevant constraints. One isolated model answer using the wrong dataset, without an inspectable recurring selection mechanism, is a task-level mistake rather than an Iron Bro code signal.',
    consequences:
        '- Analytics may be plausible but materially misleading for decisions.\n- Semantic drift can persist undetected because performance and schema tests still pass.',
    detection:
        "- Establish the business question's required population, granularity, time interval, eligibility and freshness using an authoritative specification or accessible semantic catalog; do not invent a business definition.\n- Inspect the actual query-selection implementation or durable agent instructions, dataset registry, query-generation prompt, SQL macros and fallback behavior. Identify where available dataset descriptions, lineage, population filters or test/legacy labels are ignored, replaced by name/column similarity, or never checked.\n- Trace a representative generated query to its selected dataset and verify a **specific contract mismatch** against a curated reference query, known totals or semantic acceptance fixture. Test a deliberately confusable alternative dataset (for example, all accounts versus currently active accounts) when a safe fixture is available.\n- If the only evidence is one wrong SQL answer, or the repository lacks the stated dataset contract and query-generation workflow, report the isolated error or **insufficient evidence** rather than confirming this signal. CA-022 concerns old-to-new *field meaning in migrations*; CA-024 concerns *intermediate alias identity*; do not duplicate findings for those mechanisms.",
    remediation:
        '- Make the relevant semantic dataset criteria discoverable and enforceable at the query-selection boundary, such as versioned dataset definitions, approved source mappings, explicit grain/freshness/eligibility rules, or validated query templates.\n- Require query producers to verify selected population and field meaning against authoritative definitions, and test confusing alternatives with known-answer fixtures before treating an output as a business result.\n- For legitimately ambiguous questions, request a definition or mark the answer as provisional; do not silently choose a convenient table. Avoid building a heavyweight semantic platform for a single simple query.',
    exceptions:
        '- Exploratory or approximate analysis may intentionally use a proxy dataset when the scope and limitation are explicit.\n- Different teams can have legitimate parallel definitions, provided the intended one is selected and documented.\n- A single mistaken model completion with no repository-visible workflow defect does not qualify as this signal; address it as a task-level bug or evaluation failure.',
    supportingPublications: [
        'article-atspotify-06-encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-spotify'] as const satisfies readonly SignalSetSlug[];
export default signal;
