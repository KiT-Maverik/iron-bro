import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "metronome-payment-reconciliation-uses-pre-tax-invoice-total",
  "name": "Metronome Invoice Total Used as Final Stripe Payment Amount",
  "category": "CRS",
  "areas": [
    "backend",
    "data-pipelines"
  ],
  "summary": "Payment reconciliation compares settled Stripe payments to Metronome's pre-tax invoice total instead of the final Stripe invoice total.",
  "problem": "Metronome sends usage line items to Stripe, while Stripe may add tax during finalization and apply rounding differences. Metronome's computed total can therefore differ from the payment amount on the actual issued Stripe invoice even when both systems are behaving correctly.",
  "consequences": "Valid paid invoices can be incorrectly marked short-paid or overpaid, triggering false dunning, customer disputes or manual adjustment entries.",
  "detection": "Trace the sync process from Metronome invoice to finalized Stripe invoice, tax provider completion, payment event and reconciliation job. Find which total is used as the expected collected amount and check representative taxed and untaxed invoices and rounding scenarios.",
  "remediation": "Use the finalized Stripe invoice amount and payment state as the settlement reconciliation source, recording Metronome's total only for upstream usage validation. Wait for tax calculation before finalization, store both invoice identifiers and document expected differences. Test taxed, zero-tax and fractional-rounding examples.",
  "exceptions": "If Stripe is not the invoicing/collection provider, reconcile against the actual billing provider's final receivable. A pre-tax comparison remains useful for verifying usage line items, but not for asserting cash settlement.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-metronome"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/metronome/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
