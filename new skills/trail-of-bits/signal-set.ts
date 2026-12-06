import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Proposed set; never registered or imported automatically. */
export const trailOfBitsCandidateSet = {
  slug: 'trail-of-bits-security-skills',
  name: 'Trail of Bits — Security Skills',
  description: 'Unreviewed candidate signals based on version-pinned source skills, without author endorsement.',
  type: 'company' satisfies SignalSetType,
  editorialStatus: 'candidate' as const,
  sourceRepository: 'trailofbits/skills',
  sourceCommit: '149d7b21f4067765b82e67029730b42d228ef4b4',
  candidateSlugs,
} as const;
