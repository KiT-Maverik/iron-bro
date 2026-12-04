import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/RI-TL-004.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-critical-routine-administration-is-manual-ui-only',
    name: 'Critical Routine Administration Is Manual-UI Only',
    summary:
        'An essential repeated operational workflow cannot be scripted or safely automated and requires fragile per-instance GUI interactions.',
    source: 'ai',
    category: 'EFC',
    areas: ['tooling'],
    problem:
        'Common operations such as draining, enabling maintenance, resetting a worker or deploying a configuration change are exposed only through a click sequence on each machine. The service offers no documented, authorized automation contract for the repeated action.',
    consequences:
        '- Routine maintenance requires lengthy error-prone operator work, consuming short change windows and encouraging forced termination or unsafe shortcuts.\n- Consistent repeatability, auditability and rollback across multiple nodes become difficult.',
    detection:
        "- When an operational CLI/API can change live configuration, verify whether a setter updates effective behavior immediately or only after component restart. Observe the runtime state and required reinitialization explicitly; a successful command that changes only an inactive property must not be mistaken for a completed recovery action.\n- Inspect whether an operator can collect the same necessary diagnostic indicators across every replica using a single authorized script or query rather than manually opening each server's GUI. The book's screen-scraping workaround is evidence of the need for automation, not a recommended modern implementation.\n- Identify essential recurring operations and current administrative entrypoints. Inspect available CLIs, authenticated APIs, orchestration commands and automation hooks; verify whether they can accomplish the same task safely.\n- Determine repetition frequency, number of nodes and consequences of interrupted/manual execution. A GUI is not a defect merely because one exists; confirm a **required repeatable workflow** cannot be automated.\n- Do not conflate an operator-facing UI with public unauthenticated endpoints. Any automation capability must maintain equivalent authentication, authorization and audit controls.",
    remediation:
        '- Provide a supported, scriptable command or authenticated API for repeated operations, with clear exit status, idempotency or safe conflict behavior and adequate audit events.\n- Keep a GUI as a user-friendly frontend to the same protected operational contract when useful, and test the automated path against multi-node failures.',
    exceptions:
        '- Rarely used destructive actions can properly require explicit human approval or additional interactive confirmation; automation can remain gated even when the underlying operation is scriptable.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
