import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/RI-SE-004.md, not a verified production incident. */
const signal = {
    slug: 'security-sensitive-process-memory-exposed-through-uncontrolled-crash-dumps',
    name: 'Sensitive Process Memory Exposed Through Uncontrolled Crash Dumps',
    summary:
        'Production crash/core dumps can be generated, stored or exported with credentials and sensitive application state without appropriate restrictions.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A production application holds credentials or confidential customer data in memory, while its crash/core dump mechanism writes that memory to a broadly readable path or includes it in unrestricted support uploads. A dump can outlive the process and bypass the application's normal data access controls.",
    consequences:
        '- Credentials and personal or confidential data may become available to operators, support vendors or attackers with dump storage access.\n- Incident artifacts can continue exposing secrets after application rollback or normal process termination.',
    detection:
        '- Identify core dump settings, crash reporters, minidumps, systemd coredump policies, container dump volumes and support upload workflows; trace actual dump storage and access/retention policies.\n- Determine whether sensitive values are present in retained memory and could be captured, and whether dumps are sanitized, encrypted or access-controlled. Do not infer exposure merely because diagnostic dumps can be enabled in a secure incident procedure.\n- Contrast SE-004 (sensitive diagnostic log output), which covers logs/reports; this signal targets raw process memory snapshots that can include secrets even when logging is scrubbed.',
    remediation:
        '- Restrict or disable nonessential production dumps; protect intentional debugging artifacts through encryption, short retention, audit and tightly scoped access; minimize secret residency where practical.\n- Rotate credentials confirmed exposed through previously collected crash artifacts and review related backup/support distribution.',
    exceptions:
        '- High-assurance incident response may require temporary secure memory dumps for severe failures; a blanket ban can damage diagnosis. Apply safeguards proportional to data sensitivity.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
