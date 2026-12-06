import { candidateSlugs } from './candidates/index.js';

/** Editorial proposal only; NOT a registered or imported signal set. */
export const proposedCloudflareSignalSet = {
  slug: 'cloudflare-skills-engineering-problems',
  name: 'Cloudflare Skills — Engineering Problems',
  description: 'Draft, evidence-based problems in Workers, Durable Objects, Queues, Workflow, Gateway, identity and developer tooling extracted from version-pinned Cloudflare agent skills.',
  // Vendor-authored skills do not fit the community or book set types.
  type: 'other',
  candidateSlugs,
  status: 'draft-awaiting-integration-review',
} as const;
