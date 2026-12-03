import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-006.md; frozen source remains intact. */
const signal = {
    slug: 'underspecified-machine-readable-api-errors',
    name: 'Underspecified Machine-Readable API Errors',
    summary: 'A service exposes distinct expected failures without a stable documented error representation.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Important business failure cases return ad hoc messages/status combinations instead of a defined contract clients can branch on. Consumers must parse prose, inspect undocumented properties or infer failure types from transient wording.',
    consequences:
        '- Clients become brittle and error handling differs across endpoints.\n- Operational troubleshooting is more difficult and breaking error changes go unnoticed.',
    detection:
        '- For dependency failures versus invalid client input, check that callers can distinguish the outcomes without parsing wording. Misclassifying validation errors as infrastructure failure can trigger unnecessary retries or circuit-breaker trips.\n- Compare documented error schemas with representative validation, conflict and dependency-failure responses.\n- Determine whether callers require machine-actionable branching; check for stable codes/types and status semantics.\n- Do not require custom error objects for generic HTTP errors whose standard status is sufficient.',
    remediation:
        '- Document expected error conditions and stable machine-readable identifiers; prefer consistent structured responses where useful.\n- Keep diagnostic internals out of public messages and consider backward compatibility of published error codes.',
    exceptions:
        '- Small internal services with intentionally simple status-only contracts may not need elaborate error taxonomies.',
    supportingPublications: ['zalando-restful-api-guidelines', 'google-aip-193', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-google',
    'company-zalando',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
