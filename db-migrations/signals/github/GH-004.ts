import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-004.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-missing-execution-decision-trail',
    name: 'Missing Execution Decision Trail',
    summary:
        'Important completed work, decisions, rationale and verification evidence are not recorded in durable task history.',
    source: 'human',
    category: 'EFC',
    areas: ['repository', 'agent-workflows'],
    problem:
        'A material implementation decision, rejected alternative, known limitation, migration consideration or verification result is needed to understand or continue the work, but it exists only in a transient chat or was never recorded. The issue is missing **decision evidence**, not the absence of a diary of every command. A commit, linked issue, check artifact or other accessible durable record may already satisfy the need.',
    consequences:
        '- A future agent or maintainer must reverse-engineer the rationale and can unknowingly undo a deliberate trade-off.\n- An unrecorded failed check, skipped validation or unresolved blocker may be mistaken for completed verification.\n- Repeated discovery work and contradictory follow-up decisions increase review and handoff cost.',
    detection:
        'Select a consequential completed change or design choice and inspect the canonical PR/issue, commit messages, linked decisions and available check artifacts. Determine whether a successor can identify **what changed, why it was chosen, what was verified, and what remains unresolved**, without relying on unavailable chat history. Confirm a specific material gap that cannot reasonably be recovered from the existing durable record. Distinguish **GH-003**, which is about current stage/progress checkpoints, from missing decision rationale. Do not infer a defect merely from the absence of a PR comment if that information is already reliably recorded elsewhere.\n\n**Change-history rationale check (Software Engineering at Google, Ch. 9):** inspect the durable change description for a substantive patch. Can a future maintainer establish what behavior was intentionally changed, why, and which non-obvious decision emerged in review? A title such as "Bug fix" plus a self-evident diff may not preserve crucial assumptions if no issue, test, commit message or design note does so. Confirm a material unexplained choice before reporting. The book values change descriptions as history; it does not mandate a special format or exhaustive running diary.',
    remediation:
        'Record a concise decision-and-evidence summary at the canonical location: the chosen approach and relevant alternative, verification commands and actual results, meaningful limitations, and links to supporting commits or checks. Prefer durable links over pasted logs, and update an existing summary rather than creating competing records. Keep it proportionate to the risk and complexity; avoid redundant narration (**GH-007**) and avoid exposing subjective prior reviews to an independent reviewer (**SK-015**).',
    exceptions:
        'A self-explanatory small change may need no separate rationale. Existing commit messages, design records, issue discussions and CI results may already provide a sufficient trail. Confidential or personal details should not be copied into public task history; record only appropriate decisions and safe evidence. Minor conversational preferences are not automatically permanent project policy.',
    supportingPublications: ['software-engineering-at-google', 'ub-mode-guide-rev-3da62bf', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
