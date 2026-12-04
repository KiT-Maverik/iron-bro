import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-008.md; provenance in adjacent notes. */
const signal = {
    slug: 'tooling-non-actionable-error-output',
    name: 'Non-Actionable Error Output',
    summary: 'Errors omit entity, location, violated contract, or safe details needed for diagnosis.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling', 'agent-workflows', 'types'],
    description:
        'An exception states only a generic failure without identifying its input, violated rule, or safe context.',
    problem:
        'An operation reports a generic failure without identifying the affected operation, resource or violated input contract. The diagnostic may discard safe contextual data already known at the error boundary, forcing developers to reproduce the failure merely to find its origin. Richer messages are useful only if they support a concrete next diagnostic step; this is **missing actionable context**, not a requirement to print every input or internal detail.',
    consequences:
        '- Maintainers cannot distinguish invalid input, unavailable dependencies, authorization failure and internal faults from the surfaced message.\n- Agents must repeat expensive runs or search broad logs to reconstruct the missing entity, expected value and failing stage.\n- Generic replacement errors erase causal chains, making recovery decisions and incident correlation unreliable.',
    detection:
        'Follow a representative validation or failure path from origin to caller, CLI output, API response or authorized log. Trigger a safe invalid case and check whether the intended audience can identify the operation, affected entity/path, failed contract and an actionable correction without exposing secrets. Verify that intermediate wrappers preserve the original cause and structured validation details; inspect whether trace/correlation identifiers allow sensitive context to be found in authorized logs. Test at least two distinguishable failure mechanisms to see whether messages permit a meaningful different response. **Confirm** a concrete investigation or recovery obstacle, not merely a short message; user-facing APIs may intentionally disclose less than operator logs.\n\n**Static-diagnostic clarity check (Software Engineering at Google, Chapter 20):** take a technically correct analyzer warning that its intended reviewer repeatedly dismisses as incorrect. Trace whether the warning names the exact violation, relevant language/API semantics and a proportionate correction. Validate its accuracy independently before rewriting the message, and distinguish a confusing _single_ diagnostic from a broad pattern of noisy or irrelevant findings (SEG-011). Helpful suggested fixes and a feedback path can make valid warnings actionable without mandating a one-click autofix for every rule.',
    remediation:
        'Preserve structured error codes, a safe resource identifier or path, violated constraint, expected format and a redacted actual value when needed to diagnose the problem. Attach a causal chain and correlation ID across boundaries, with richer private diagnostics in access-controlled logs and an appropriate minimal public message. Prefer existing schema-validator errors or language-native error causes over manually rebuilding the same context. Verify representative failure outputs and ensure sanitization, log volume and stable public error contracts remain acceptable.',
    exceptions:
        'Security-sensitive endpoints may intentionally avoid confirming account existence, internal resource names or authorization details. Secrets, personal data, tokens and full payloads must not leak to public responses or general logs. Some failure mechanisms are already unambiguous from a concise typed code; do not expand them into verbose messages when no new action becomes possible.',
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-1e',
        'agent05-blog-11-building-ai-agents-in-kotlin-part-1-a-minimal-coding-agent-1g0x0lz',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'clean-code-1e',
    'company-jetbrains',
] as const satisfies readonly SignalSetSlug[];
export default signal;
