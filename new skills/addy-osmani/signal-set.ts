import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/**
 * Source-local editorial proposal ONLY; no new set or membership is registered.
 * Addy Osmani's independent books and engineering work support Legends consideration.
 * Approval requires a separate explicit curator decision.
 */
export const draftSignalSet = {
  slug: 'legend-addy-osmani',
  name: 'Addy Osmani — Engineering Signals',
  description: 'Independent technical publications and engineering leadership associated with Addy Osmani.',
  type: 'legend' satisfies SignalSetType,
  candidateSlugs: [...new Set([...candidateSlugs, 'unreproduced-regression-fix', 'lossy-agent-handoff', 'internal-collaborator-mocking', 'missing-automated-quality-guardrails', 'clickable-nonsemantic-element-without-keyboard-operation'])],
  status: 'proposal-only-pending-approval',
  evidenceUrls: [
    'https://www.oreilly.com/library/view/learning-javascript-design/9781098139865/colophon01.html',
    'https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/LICENSE'
  ],
} as const;
