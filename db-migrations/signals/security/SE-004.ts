import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-004.md. Database identities are server-owned. */
const signal = {
    slug: 'security-sensitive-diagnostic-output',
    name: 'Sensitive Diagnostic Output',
    summary: 'Logs and reports expose secrets, personal data, or confidential implementation details.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['backend', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Application logs, exception diagnostics, traces, query logging or generic object formatting retain sensitive values in a diagnostic channel whose audience, retention or onward export exceeds the approved confidentiality contract. A field added to a domain object can start leaking through an existing implicit `toString` or error-serialization path without any new explicit logging call. The issue is **effective exposure to an unauthorized diagnostic audience**, not the mere presence of a confidential value in every access-controlled audit record.',
    consequences:
        '- Developers, operators, log aggregators or support vendors may receive credentials, financial identifiers or personal data beyond their authorized purpose, increasing disclosure and account-compromise risk.\n- Broad retention, replicated indexes and exported troubleshooting bundles can preserve sensitive records after the primary data should have expired or been restricted.\n- A model or exception-handler change can silently widen what existing debug statements emit, making conventional reviews of explicit log calls insufficient.',
    detection:
        '**Domain-oriented log confidentiality (Secure by Design, Chapters 12–13):** Review implicit `toString` of domain objects as their fields evolve, and classify resulting diagnostic/audit events by _actual sensitivity_, not DEBUG/INFO/ERROR severity. Where audit, operational and error logs share a backend, verify that access policies and every exposed view cannot leak protected category records to general observers. Separate storage/streams can reduce risk but are not mandatory if verified field/category-level authorization and retention are equally effective. For a log _forgery_ rather than confidentiality failure, see SBD-SE-005.\n\n**Technical exception payloads (Secure by Design, Chapter 9):** Inspect exceptions that traverse a domain-to-infrastructure boundary and are captured by global handlers. Account numbers, full customer objects and other business identifiers can be accidentally interpolated into exception messages and then logged or exposed via generic exception serializers. Determine effective redaction and restricted access; prefer technical context and correlation references rather than copying raw domain objects. The book also distinguishes confidentiality of the log store from whether the data should be included at all.\nInspect logging configuration and controlled synthetic request traces for credentials, private identifiers and confidential payloads. Trace sensitive domain objects through exception construction, interpolation, generic debug helpers and `toString`/inspection paths; a raw secret may leak even when no explicit log statement names that field. Check whether safe redacted representations or deliberately limited accessors prevent accidental disclosure without breaking legitimate security workflows. Include database statement logging, ORM debug output, bound parameter capture and authentication/reset paths; check whether restricted diagnostic artifacts still exceed the approved access scope. Avoid collecting real passwords during review.\n\nFor generated SQL diagnostics, retain enough safe context to reproduce a failing query while preventing raw credentials or sensitive parameter values from leaking. Restrict access and use synthetic reproduction where possible.',
    remediation:
        'Redact secret and personal fields in diagnostics and constrain log access/retention. Prefer safe diagnostic representations that cannot stringify a credential by default. A read-once or non-stringifiable sensitive wrapper can be useful where it catches repeated or accidental access, but is not a blanket requirement and must not prevent necessary authentication or secure storage operations. Disable or sanitize credential-bearing SQL parameter logs and avoid passing raw login passwords into SQL where local verification is possible. SQLA-021 covers the separate storage/verifier mechanism.',
    exceptions:
        '- A purpose-specific audit trail may legitimately preserve sensitive values when the applicable law or domain policy requires them and access, integrity, minimization and retention are controlled.\n- Restricted incident-response environments may retain carefully selected diagnostic details under approval and appropriate confidentiality protections.\n- A redacted object representation or diagnostic event that does not expose the protected value is not a finding merely because the underlying object contains sensitive fields.',
    supportingPublications: ['secure-by-design', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design', 'sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
