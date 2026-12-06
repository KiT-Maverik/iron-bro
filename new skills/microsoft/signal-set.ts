import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Draft-only proposal; requires a separate integration/dedup decision. */
export const microsoftSkillsSignalSetDraft = {
    slug: 'microsoft-engineering-skills',
    name: 'Microsoft — Engineering and Agent Skills',
    description: 'Independent Iron Bro engineering review candidates grounded in Microsoft Skills. No Microsoft endorsement implied.',
    type: 'big-tech' satisfies SignalSetType,
    editorialStatus: 'candidate' as const,
    sourceRepository: 'microsoft/skills',
    sourceCommit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    candidateSlugs,
} as const;
