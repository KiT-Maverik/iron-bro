import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-022.md; source-only identifier not persisted. */
const signal = {
    slug: 'untrusted-data-interpreted-as-sql-syntax',
    name: 'Untrusted Data Interpreted as SQL Syntax',
    summary:
        'Untrusted values can enter executable SQL syntax rather than remaining bound data or approved query structure.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Dynamic SQL is assembled from untrusted data through string concatenation, interpolation or unsafe raw-query APIs. An ORM, stored procedure or earlier safe persistence operation does not automatically make later dynamic execution safe.',
    consequences:
        "Query behavior can diverge from its intended authorization or data-access contract, risking disclosure, corruption or unauthorized operations under the database principal's permissions.",
    detection:
        'Trace data from requests, imported records, stored text and external systems to SQL execution sinks, including raw ORM methods and stored procedures. Inspect driver binding and dynamic identifier/order selection. Confirm that a nontrusted value can change query structure rather than merely its bound value; use isolated, authorized tests with synthetic data and avoid testing production without permission. Input validation alone does not establish separation of code and data.',
    remediation:
        'Use parameterized queries or safe query-builder APIs for all data values. Map structural choices that cannot be parameterized to fixed, application-owned allowlists, and use supported identifier handling where necessary. Identifier quoting protects syntax but does not authorize selection of an arbitrary table or column: review the allowed target set and the privileges of the executing principal. Apply least-privilege database access and regression tests of both value and structural inputs. Avoid custom escaping and do not treat generic filtering as the primary security boundary.',
    exceptions:
        'Dynamic SQL assembled entirely from trusted fixed fragments with correctly bound values can be safe. No legitimate exception for permitting untrusted input to alter executable SQL structure. SE-002 addresses general input validation, not a substitute for query parameterization.',
    supportingPublications: ['sql-antipatterns', 'source-owasp-sql-injection-prevention-cheat-sheet'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
