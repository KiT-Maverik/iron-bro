import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-011.md. Historical RI-OB-011 is not a database key. */
const signal = {
    slug: 'observability-operational-log-messages-obscure-required-operator-action',
    name: 'Operational Log Messages Obscure Required Operator Action',
    summary:
        'Critical runtime messages have misleading severity or ambiguous wording that prevents responders from identifying the condition and appropriate action.',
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
        'Production logs conflate normal validation or self-recovered events with operator-actionable failures, or describe required recovery in ambiguous language without actor, affected component or stable diagnostic identity. A responder can reasonably misread a routine automatic reset as a command to restart unrelated infrastructure.',
    consequences:
        '- Responders perform unnecessary, potentially disruptive recovery steps or miss truly actionable failures amid noise.\n- Operational runbooks and automated log analysis cannot reliably map events to the correct component or action.',
    detection:
        '- Inspect representative log messages emitted by actual important state transitions and incident/failure paths; verify severity semantics, component identity, stable code/type, recovery actor and contextual diagnosis.\n- Check whether operations has a discoverable mapping from critical messages to runbook actions, and reproduce the difference between self-healed versus operator-required events.\n- Do not demand a stable custom numeric code in every log line or ban exceptions at ERROR level; classify based on consequence and actual operator contract. This differs from RI-OB-003 (systemic false-alarm paging).',
    remediation:
        '- Use clear event names/codes and structured fields where appropriate; distinguish expected input failures, automatic recovery and action-required conditions.\n- Provide concise remediation context and link material incidents to a maintained runbook while avoiding private/customer data leakage.',
    exceptions:
        '- Debug-only developer diagnostics need not be written for on-call action as long as they are not presented as operational alerts; established structured logging can carry identifiers without message catalogs.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
