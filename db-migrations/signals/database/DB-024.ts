import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-024.md. Historical DB-024 is not a database key. */
const signal = {
    slug: 'database-bulk-data-transformation-lacks-a-verified-target-scope',
    name: 'Bulk Data Transformation Lacks a Verified Target Scope',
    summary:
        'A consequential migration or correction script can modify an unintended set of rows because its targeting and postconditions are insufficiently controlled.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A versioned migration, backfill or exceptional repair performs a broad `UPDATE`, `DELETE` or `INSERT ... SELECT` whose selection rule is not reliably tied to the intended source population. The repository lacks sufficient evidence of which rows should change, which must remain untouched, and how consequential effects are verified. A missing `WHERE` is one clue; a syntactically present predicate can also be overbroad or omit required rows.',
    consequences:
        '- Valid records may be overwritten with values meant for a narrower subset, or required records remain unconverted.\n- Historical data can become difficult to reconstruct after later releases depend on transformed fields.',
    detection:
        "1. Find bulk-changing SQL in migrations, data corrections, seed scripts and deployment jobs. Establish the intended target from the domain/release requirement, rather than assuming the SQL's current predicate defines correctness.\n2. Inspect joins, tenant scoping, date/status filters, null handling, value provenance and rerun behavior. A blanket backfill of one country code into all null rows is suspicious only if multiple country values are possible.\n3. Compare eligible and affected row sets with safe previews, controlled fixtures or equivalent migration checks; consider counts, value semantics and relation mapping, not row counts alone.\n4. Report only when a material unintended change is credible and there are no adequate equivalent safeguards. SQLA-024 covers versioned reproducibility; DB-009 covers incomplete cutover backfill; API-019 covers an externally callable destructive API. Avoid duplicate findings.",
    remediation:
        'Define the target population and transformation contract; derive filters from authoritative data, isolate ambiguous records, and test positive, negative and boundary cases. For consequential changes, verify before/after population and values, make reruns idempotent or safely reject them, and use an appropriate atomic batching/recovery plan. Confirm both that every required row changed and that unrelated rows did not.',
    exceptions:
        'An intentionally global update may be correct when the entire table is the documented target. Small disposable test fixtures and generated migrations may have adequate alternative checks. Do not mandate a `WHERE` clause, arbitrary count threshold, or particular rollback method independently of business requirements and risk.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
