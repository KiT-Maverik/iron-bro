import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

import candidate0 from './asynchronous-checkout-fulfilled-before-payment-settles.js';
import candidate1 from './checkout-fulfillment-depends-on-browser-return.js';
import candidate2 from './connect-charge-pattern-conflicts-with-merchant-of-record.js';
import candidate3 from './connect-disputes-fail-to-recover-connected-transfers.js';
import candidate4 from './connect-pricing-tool-overridden-by-explicit-application-fee.js';
import candidate5 from './connect-separate-charges-use-unsupported-application-fees.js';
import candidate6 from './connected-account-capabilities-not-verified-before-transfers.js';
import candidate7 from './directory-tool-output-overrides-agent-safety-boundaries.js';
import candidate8 from './metronome-concurrent-contracts-rate-same-usage.js';
import candidate9 from './metronome-invoice-sync-runs-concurrently-per-customer.js';
import candidate10 from './metronome-payment-reconciliation-uses-pre-tax-invoice-total.js';
import candidate11 from './metronome-usage-ingested-after-invoice-grace-period.js';
import candidate12 from './metronome-usage-retries-generate-new-transaction-ids.js';
import candidate13 from './metronome-usd-amounts-use-wrong-unit-scale.js';
import candidate14 from './payment-agent-executes-transfer-without-explicit-approval.js';
import candidate15 from './stripe-api-credentials-have-excessive-privileges.js';
import candidate16 from './stripe-api-keys-exposed-to-untrusted-code.js';
import candidate17 from './stripe-app-webhooks-lose-merchant-account-context.js';
import candidate18 from './stripe-automatic-tax-enabled-without-active-registration.js';
import candidate19 from './stripe-oauth-callback-lacks-state-verification.js';
import candidate20 from './stripe-webhooks-processed-without-signature-verification.js';
import candidate21 from './subscription-refund-and-dispute-events-ignored.js';
import candidate22 from './subscription-state-ignores-renewal-and-cancellation-events.js';

/** Unregistered editorial candidates, not live published signals. */
export const candidates = [
  candidate0,
  candidate1,
  candidate2,
  candidate3,
  candidate4,
  candidate5,
  candidate6,
  candidate7,
  candidate8,
  candidate9,
  candidate10,
  candidate11,
  candidate12,
  candidate13,
  candidate14,
  candidate15,
  candidate16,
  candidate17,
  candidate18,
  candidate19,
  candidate20,
  candidate21,
  candidate22,
] as const satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
