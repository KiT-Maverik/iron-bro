import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Company-source proposal only; never registered or imported automatically. */
export const trailOfBitsCandidateSet = {
  slug: 'company-trail-of-bits',
  name: 'Trail of Bits — Security Engineering',
  description: 'Review signals derived from Trail of Bits public security engineering skills, without claiming endorsement or actual project findings.',
  type: 'other' satisfies SignalSetType,
  editorialStatus: 'proposal-only-not-registered' as const,
  sourceRelationship: 'official-company-source' as const,
  sourceRepository: 'trailofbits/skills',
  sourceCommit: '149d7b21f4067765b82e67029730b42d228ef4b4',
  candidateSlugs: [...new Set([...candidateSlugs, 'agent-executes-instructions-from-untrusted-observations'])],
} as const;
