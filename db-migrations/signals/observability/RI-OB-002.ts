import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-002.md. Historical RI-OB-002 is not a database key. */
const signal = {
    slug: 'observability-missing-completion-of-required-scheduled-work-goes-undetected',
    name: 'Missing Completion of Required Scheduled Work Goes Undetected',
    summary:
        'A required feed or batch job can miss its expected execution window without any failure or absence alert.',
    source: 'ai',
    category: SignalCategoryCode.OBS,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A system reports errors _during_ scheduled work but does not track whether mandatory executions ever started, completed, processed the expected units or exceeded a deadline. A silent scheduler failure or missed feed leaves business data stale while process health remains green.',
    consequences:
        '- Missing inventory updates, exports, synchronization or settlements remain unnoticed for days despite healthy infrastructure.\n- Downstream functions continue operating on old information with no reliable indication of its age or expected update deadline.',
    detection:
        '- Identify business-critical recurring jobs, file deliveries and feeds with actual expected frequency and completion criteria. Inspect scheduler state, start/finish/abort events, last-success time, units processed and deadline checks. Verify whether a success event means the required delivery or durable update happened, not merely that the scheduler invoked a worker.\n- Simulate a missed trigger, stalled job or nominally successful run with zero required output; verify that an independent monitor detects _non-occurrence_ or incomplete results, not only thrown exceptions or job-process crashes.\n- Do not demand absence alerts for optional or best-effort jobs without a stated freshness obligation; a managed scheduler may already provide effective completion monitoring.',
    remediation:
        '- Record per-run start, failure, committed completion and processed counts against a stable job identity; publish success only after the promised delivery or data update is durable. Independently evaluate last-success age and missing runs against time-zone/holiday-aware schedules, required output and accepted grace windows.\n- Alert a responsible owner with the affected business capability and safe retry/replay guidance, rather than treating process uptime as proof of batch health.',
    exceptions:
        '- On-demand and deliberately noncritical jobs may not need a hard completion deadline; late-but-valid jobs can use configurable grace windows.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
