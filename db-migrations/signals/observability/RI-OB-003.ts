import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-003.md. Historical RI-OB-003 is not a database key. */
const signal = {
    slug: 'observability-noisy-alerts-desensitize-operators-to-real-failures',
    name: 'Noisy Alerts Desensitize Operators to Real Failures',
    summary:
        'Actionable incidents are obscured by chronic false positives or misclassified low-risk alerts with the same urgency.',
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
        'Monitoring rules or severity labels routinely page operators for expected transient events or low-impact conditions. Repeated false alarms teach responders to ignore, silence or automatically dismiss notifications, allowing a later consequential failure to pass unnoticed.',
    consequences:
        '- Critical alarms are missed or handled slowly despite formally configured monitoring coverage.\n- Operational responders waste time investigating routine messages and may apply inappropriate manual recovery actions.',
    detection:
        '- Inspect alert rule definitions, destinations, deduplication, severity and historical notification volume against incident records and known baseline behavior.\n- Confirm a pattern of non-actionable paging and a credible high-impact event sharing the same channel; distinguish incidental false positives from an alert stream that meaningfully harms response.\n- Investigate actual policy, escalation and service ownership; do not infer operator negligence from a single unacknowledged notification.',
    remediation:
        '- Make alerts actionable and severity specific; tune thresholds against representative historical traffic, separate warning telemetry from paging and suppress correlated duplicates.\n- Validate that a real sustained failure triggers timely escalation and that temporary suppression does not permanently hide critical conditions.',
    exceptions:
        '- High-sensitivity signals may tolerate a justified false-positive rate when the consequences of misses are severe and on-call policy supports it.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
