import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "connected-account-capabilities-not-verified-before-transfers",
  "name": "Connected Account Capabilities Are Not Verified Before Money Movement",
  "category": "RLB",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "Connect charges or transfers are initiated using accounts whose required merchant or recipient capabilities have not been confirmed active.",
  "problem": "A connected account can exist yet still lack verified permissions for card payments or Stripe balance transfers. Account configuration and compliance status change after onboarding, so an account ID or a past successful transaction does not prove readiness for a new transfer.",
  "consequences": "Operations can fail at checkout or payout time, funds can remain untransferred, and sellers can face delays or confusing onboarding failures.",
  "detection": "Trace account creation, onboarding, account webhooks and the last readiness check before money movement. For Accounts v2 direct charges inspect configuration.merchant.capabilities.card_payments.status; for recipient transfers inspect configuration.recipient.capabilities.stripe_balance.stripe_transfers.status. Verify how pending, restricted and inactive statuses are handled and retest after an account status webhook.",
  "remediation": "Gate the relevant charge or transfer on the capability required for that particular pattern, persist/react to account state changes, and provide a remediation path for incomplete onboarding. Retry only when capability is restored and distinguish capability failures from transient API errors. Test active, pending and revoked capability fixtures.",
  "exceptions": "Only check capabilities actually required by the operation. A read-only integration or recipient awaiting onboarding need not have active payment capabilities until the relevant action is attempted.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-stripe-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-best-practices/SKILL.md",
    "skills/stripe-best-practices/references/connect.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
