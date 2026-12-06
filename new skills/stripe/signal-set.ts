import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Editorial suggestion only; never registered in the DB or importer. */
export const stripeIntegrationSignalsDraft = {
  slug: 'stripe-integration-engineering',
  name: 'Stripe — Payment Integration Failure Modes',
  description: 'Candidate-only Stripe payments, Connect, billing, apps and agent-tool risks; no source endorsement is implied.',
  type: 'other' satisfies SignalSetType,
  editorialStatus: 'candidate' as const,
  sourceRepository: 'stripe/ai',
  sourceCommit: '6a71a48307fbae89b1b8dc414c2e040a9e633606',
  candidateSlugs,
} as const;
