import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Proposed editorial set only: no live membership or database registration. */
export const superpowersDraftSet = {
    slug: 'superpowers-agent-engineering',
    name: 'Superpowers — Agent Engineering & Test Quality',
    description: 'Independent candidate review signals extracted from version-pinned obra/superpowers agent skills; not an upstream endorsement.',
    type: 'community' satisfies SignalSetType,
    editorialStatus: 'candidate',
    sourceRepository: 'obra/superpowers',
    sourceCommit: '22f0b463e7a5e579904dd6211a520321035526f7',
    candidateSlugs: [...new Set([...candidateSlugs, "agent-skill-changed-without-representative-execution-tests", "lossy-agent-handoff", "vague-agent-completion-criteria", "internal-collaborator-mocking", "non-independent-test-oracle", "destructive-operation-uses-untrusted-target-path"])],
} as const;
