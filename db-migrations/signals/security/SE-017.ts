import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-017.md; no stored identity authored. */
const signal = {
    slug: 'security-excessive-error-information-exposure',
    name: 'Excessive Error Information Exposure',
    summary: 'Public-facing errors reveal stack traces, SQL details, or other sensitive diagnostics.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Internal stack traces and diagnostic data leak through user-facing error responses.',
    consequences: '- Public responses reveal data useful for exploitation or unintended disclosure.',
    detection:
        '**Verbatim invalid input in public failures (Secure by Design, Chapter 9):** Check whether domain validators or global exception mappers include raw or partially cleaned attacker-controlled values in public HTML, API JSON, redirect messages or client-visible logs. Establish the actual output context and encoding: returning safe structured validation details may be appropriate, but blind reflection can permit XSS or information disclosure after downstream decoding. Trace sensitive account/customer objects carried by technical exception payloads into default error responses.\nInspect production-visible error paths through API handlers and intermediary components with controlled invalid inputs. Confirm whether stack traces, SQL errors, internal file paths, credentials or other sensitive diagnostics appear in responses; separate them from restricted logs and local debugging tools.\n\nDistinguish internal query diagnostics needed by authorized maintainers from SQL statements, bound parameters and database error details returned to public clients.',
    remediation:
        'Return a stable public error code, appropriate HTTP status and non-sensitive explanation; keep full exception and SQL context in access-controlled diagnostics, correlated by a trace or incident ID. Redact credentials and parameter values, and check proxies/framework defaults that may serialize exceptions automatically. Verify production-mode responses for representative query and connection failures, without weakening internal observability or disclosing private details.',
    exceptions:
        '- Authorized operators and developers can receive detailed diagnostics through separately access-controlled development consoles, observability systems or authenticated administrative interfaces with appropriate redaction and audit.\n- Stable public error identifiers, human-readable explanations and documented validation details are not inherently excessive. The finding requires an actual disclosure of sensitive implementation or user data to a caller not authorized for it.',
    supportingPublications: ['secure-by-design', 'zalando-restful-api-event-guidelines', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'company-zalando',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
