import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "payment-agent-executes-transfer-without-explicit-approval",
  "name": "Payment Agent Sends Money Without Confirming the Exact Transfer",
  "category": "AIE",
  "areas": [
    "agent-workflows",
    "tooling"
  ],
  "summary": "An agent with financial-action tools executes a Stripe transfer based on inferred intent, unresolved recipient or amount, or a directory recommendation without an explicit approval of the actual transaction.",
  "problem": "Looking up a merchant or discovering a payment route does not authorize sending funds. A transfer command may affect a real funded financial account; reused defaults, guesses or an automatic -y confirmation can bypass the user's control of recipient, amount, currency and fees.",
  "consequences": "Funds can be sent to an unintended destination or with the wrong terms, and the agent may falsely report a payment when it only opened a payment link or submitted an approval request.",
  "detection": "Inspect the agent's prompts, payment tool wrapper and conversation-to-action state machine. Identify whether it resolves exact recipient, purpose, amount, currency and account before a transfer and whether the exact command/fee preview is shown for explicit user confirmation. Simulate an ambiguous recipient, dry-run, pending approval and payment-link fallback; confirm none are reported as a completed transfer. Check any pre-existing delegation or standing approval for an enforced recipient, amount, currency, fee or spending limit before deciding that per-transfer confirmation was required.",
  "remediation": "Require a dry-run or equivalent read-only preview, bind a human approval to the exact recipient, amount, currency and material constraints, and issue the transfer only after that approval. Treat pending approvals and returned payment links as incomplete, and verify execution status from the payment tool response. Add tests for changed amounts, missing consent and fallback flows.",
  "exceptions": "A user may delegate an explicitly bounded preapproved payment workflow if the system genuinely enforces those limits and authorization. Nonfinancial lookup actions and previews need no transfer approval.",
  "tools": [],
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-stripe-pay",
    "stripe-skill-stripe-directory"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-pay/SKILL.md",
    "skills/stripe-directory/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
