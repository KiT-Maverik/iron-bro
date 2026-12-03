import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-008.md; original historical ID TY-008. */
const signal = {
    slug: 'unstructured-error-contracts',
    name: 'Unstructured Error Contracts',
    summary: 'Machine-consumed errors are arbitrary strings instead of reliably structured diagnostics.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'types'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A machine consumer uses free-form exception messages, substring matches or localized display text to decide which programmatic error occurred. A legitimate wording change can route a business rejection into an infrastructure-failure path or vice versa. The defect is a **missing stable classification contract at a consequential consumer boundary**, not prose-only messages used for human troubleshooting.',
    consequences:
        '- Changing or translating an exception message can alter retries, rollback, user feedback, authorization-sensitive decisions or monitoring without changing the intended error semantics.\n- A technical outage can be misclassified as an expected business condition, or a recoverable domain rejection can become a generic failure; either can corrupt workflow behavior.\n- Consumers become coupled to provider implementation wording and cannot reliably distinguish stable error kinds across versions.',
    detection:
        "1. Locate consumers that branch on `error.message`, `exception.toString()`, HTTP response text, log fragments or substring/regex matches; prioritize branches that change business outcome, retry, transaction handling or security decisions.\n2. Trace the producer's documented error categories and the consumer's intended reaction. In _Secure by Design_, Chapter 9, distinguishing a missing account from a database outage by searching `IllegalStateException` messages risks propagating one error through the wrong handler.\n3. Check whether a structured alternative already exists (distinct exception classes, discriminated result variants, error codes, typed status metadata) and whether the consumer uses it. An exception with a descriptive message alongside a stable type/code is legitimate.\n4. Change only message wording, locale or harmless implementation text in a controlled test while preserving the error kind. Confirm that a consequential consumer decision changes or would plausibly change. Do not report human-facing prose with no machine dependency.\n\n**Canonical error-contract selection:** Prefer TY-008 when an **existing consumer's code branches on message text** (or a localized display string) instead of stable type/code semantics, with a demonstrable consequential decision. Prefer API-006 when the **producer's exposed API contract itself** lacks the machine-readable distinctions that its supported callers need, even if no particular consumer is yet parsing strings. Prefer CC-030 when stable typed errors already exist but their granularity is misaligned with actual caller recovery actions. If one producer omission forces one text-parsing consumer and the remediation is a shared typed error contract, file **one canonical finding** and cite the related mechanism rather than reporting all three.",
    remediation:
        'Expose and consume stable, documented error classes or codes with explicit business/technical classification and optional safe structured details. Translate provider-specific failures at an appropriate boundary; preserve useful human-readable messages without using them as discriminants. Update consumers and tests to assert stable classifications, including localization, message changes and unexpected errors. Keep public details consistent with confidentiality policy; see SE-017 for sensitive error-response exposure.',
    exceptions:
        '- Human-only diagnostics, logs and messages that are never parsed for control flow can remain free-form text.\n- A closed internal integration with an explicitly versioned and validated structured text grammar may be appropriate; the grammar, not incidental display wording, must be the actual contract.\n- Catching broad exceptions for cleanup and rethrowing them without message-dependent decisions is not by itself this signal.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
