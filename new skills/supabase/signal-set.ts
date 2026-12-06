import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Editorial proposal only; no live set registration or database IDs. */
export const supabaseProposedSignalSet = {
  slug: 'supabase-agent-skills',
  name: 'Supabase — Database and Application Guardrails',
  description: 'Candidate checks derived from the pinned Supabase Agent Skills source. Independently interpreted; not Supabase endorsement or an imported production set.',
  type: 'other' satisfies SignalSetType,
  editorialStatus: 'candidate' as const,
  sourceRepository: 'supabase/agent-skills',
  sourceCommit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  candidateSlugs,
} as const;
