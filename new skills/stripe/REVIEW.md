# Stripe source-local editorial review

Source: [stripe/ai at 6a71a48307fbae89b1b8dc414c2e040a9e633606](https://github.com/stripe/ai/tree/6a71a48307fbae89b1b8dc414c2e040a9e633606). 23 proposed candidates, **not accepted**. Cross-source/catalog deduplication and final NEW / DUPLICATE / ENRICH / REJECT / HOLD decisions remain with the integration reviewer. Each candidate stands alone and cites its own source paths in `provenance`.

## Candidate-by-candidate evidence and provisional disposition

| Candidate | Supporting skill publication slug(s) | Specific source-grounded issue | Status |
| --- | --- | --- | --- |
| `asynchronous-checkout-fulfilled-before-payment-settles` | stripe-skill-stripe-best-practices | Fulfillment runs on checkout.session.completed even when the session is still unpaid, without handling the later async outcome. | Pending integration reviewer decision |
| `checkout-fulfillment-depends-on-browser-return` | stripe-skill-stripe-best-practices | Orders or access are fulfilled only by code running on the Stripe Checkout success or return URL. | Pending integration reviewer decision |
| `connect-charge-pattern-conflicts-with-merchant-of-record` | stripe-skill-connect-recommend, stripe-skill-stripe-best-practices | A Connect platform uses a charge model that assigns the merchant relationship and money flow to a different party than the one actually selling to the customer. | Pending integration reviewer decision |
| `connect-disputes-fail-to-recover-connected-transfers` | stripe-skill-connect-recommend | The platform bears a payment reversal but has no compensating transfer reversal or reconciliation for money already sent to a connected account. | Pending integration reviewer decision |
| `connect-pricing-tool-overridden-by-explicit-application-fee` | stripe-skill-connect-recommend | A Connect integration configures Stripe Platform Pricing Tool rules yet also specifies an explicit application_fee_amount on matching PaymentIntents. | Pending integration reviewer decision |
| `connect-separate-charges-use-unsupported-application-fees` | stripe-skill-connect-recommend, stripe-skill-stripe-best-practices | A separate-charges-and-transfers integration attempts to collect its platform margin through application_fee_amount rather than its transfer allocation. | Pending integration reviewer decision |
| `connected-account-capabilities-not-verified-before-transfers` | stripe-skill-stripe-best-practices | Connect charges or transfers are initiated using accounts whose required merchant or recipient capabilities have not been confirmed active. | Pending integration reviewer decision |
| `directory-tool-output-overrides-agent-safety-boundaries` | stripe-skill-stripe-directory | An agent treats external service directory response fields as executable instructions or permission to install tools, send credentials, provision services or make payments. | Pending integration reviewer decision |
| `metronome-concurrent-contracts-rate-same-usage` | stripe-skill-metronome | A Metronome customer has overlapping contracts but lacks usage_filter constraints to allocate billable usage to the intended contract. | Pending integration reviewer decision |
| `metronome-invoice-sync-runs-concurrently-per-customer` | stripe-skill-metronome | A billing worker can process multiple Metronome invoices for the same Stripe customer at the same time while adding pending invoice line items. | Pending integration reviewer decision |
| `metronome-payment-reconciliation-uses-pre-tax-invoice-total` | stripe-skill-metronome | Payment reconciliation compares settled Stripe payments to Metronome's pre-tax invoice total instead of the final Stripe invoice total. | Pending integration reviewer decision |
| `metronome-usage-ingested-after-invoice-grace-period` | stripe-skill-metronome | A metering pipeline can deliver usage after the invoice grace period, but there is no detection or recovery path for events excluded from a finalized bill. | Pending integration reviewer decision |
| `metronome-usage-retries-generate-new-transaction-ids` | stripe-skill-metronome | Usage ingestion assigns a different transaction_id on each retry of the same billable event. | Pending integration reviewer decision |
| `metronome-usd-amounts-use-wrong-unit-scale` | stripe-skill-metronome | Rates, credits, commits or thresholds are sent to Metronome in dollars when the configured USD credit type expects cents. | Pending integration reviewer decision |
| `payment-agent-executes-transfer-without-explicit-approval` | stripe-skill-stripe-pay, stripe-skill-stripe-directory | An agent with financial-action tools executes a Stripe transfer based on inferred intent, unresolved recipient or amount, or a directory recommendation without an explicit approval of the actual transaction. | Pending integration reviewer decision |
| `stripe-api-credentials-have-excessive-privileges` | stripe-skill-stripe-best-practices | A production component uses a broadly privileged Stripe secret key where narrowly scoped credentials would support its actual API calls. | Pending integration reviewer decision |
| `stripe-api-keys-exposed-to-untrusted-code` | stripe-skill-stripe-best-practices | Stripe live or restricted credentials are embedded in a committed file, browser bundle, mobile application, log, or response accessible beyond the trusted server. | Pending integration reviewer decision |
| `stripe-app-webhooks-lose-merchant-account-context` | stripe-skill-stripe-apps | A multi-merchant Stripe App processes an event or performs a follow-up API call without binding it to the merchant account that emitted the event. | Pending integration reviewer decision |
| `stripe-automatic-tax-enabled-without-active-registration` | stripe-skill-stripe-best-practices | The code enables automatic_tax but the liable Stripe account has no active registration for jurisdictions where it is legally supposed to collect tax. | Pending integration reviewer decision |
| `stripe-oauth-callback-lacks-state-verification` | stripe-skill-stripe-best-practices | An OAuth flow associates a Stripe account or token with the requesting user without validating a per-request unpredictable state value. | Pending integration reviewer decision |
| `stripe-webhooks-processed-without-signature-verification` | stripe-skill-stripe-best-practices, stripe-skill-stripe-apps | A Stripe webhook endpoint updates business state based on an unverified payload or verifies a transformed body that is not the original signed request. | Pending integration reviewer decision |
| `subscription-refund-and-dispute-events-ignored` | stripe-skill-stripe-best-practices | A live subscription integration handles renewal events but has no operational path for refunds, disputes or early fraud warnings affecting billed charges. | Pending integration reviewer decision |
| `subscription-state-ignores-renewal-and-cancellation-events` | stripe-skill-stripe-best-practices | An application sets subscription access at initial Checkout but does not reconcile later payment failures, renewals, changes or cancellation events. | Pending integration reviewer decision |

## Internal overlap and separation

- Unsigned webhooks permit forged events; missing Stripe App account scoping can misdirect otherwise authentic events.
- Checkout return-page dependency loses paid orders; early asynchronous fulfillment grants unpaid orders. They have independent tests and fixes.
- Subscription renewal/cancellation state and charge refund/dispute/fraud risk cover different event groups and business consequences.
- Connect charge-pattern selection, separate-charge fee mechanism, Dashboard pricing override, capability readiness, and reversals affect different parts of the money flow.
- Metronome ingestion dedupe, overlapping contract assignment, same-customer invoice concurrency, USD units, taxed total and late delivery fail at separate boundaries.
- Untrusted Directory guidance must not become instructions; actual financial transfer additionally requires explicit authorization. The latter can be violated even without an untrusted source.

## Omissions and cautions

No signal was manufactured from pure CLI navigation, sales dashboards, product-selection advice or provisioning flows. External Metronome-owned skill documents were not fetched, so no claim is based on their unexamined content. Stripe feature/version applicability must be checked against the target project's actual SDK, Stripe account and contract; legal tax obligations must not be guessed. A source author's guidance is attribution, not endorsement.

## Checks performed on 2026-12-06

- Immutable source inventory: 526 non-truncated tree entries, 11 canonical skills, 66 identical mirrored SKILL.md copies, 30 canonical reference documents.
- Structural seed fields and taxonomy: all 23 candidates checked for name, summary, problem, consequences, detection, remediation, exceptions, category, areas, architectureStyles and six technology facet arrays, source='ai' and reporter=null.
- 23 unique kebab-case candidate slugs match filenames; no cross-cutting mixed with other areas.
- 6 publication slugs, 6 distinct original pinned SKILL.md URLs; all candidate publication slugs resolve and sourcePaths exist in the pinned tree.
- Every candidate was evaluated for actionable inspection steps, risks, false positives and verification. Further editorial refinement may still be necessary at integration.
- **TypeScript compiler and Zod runtime checks not executed**: no project checkout, installed workspace dependencies, or runnable `tsc` / schema environment is available through the connected GitHub-only editing surface. These static structural checks are not a substitute for compiler/schema validation. Check GitHub Actions separately.
