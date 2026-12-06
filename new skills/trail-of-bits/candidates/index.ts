import candidate0 from './privileged-ai-agent-reviews-untrusted-pr-head.js';
import candidate1 from './untrusted-issue-content-controls-privileged-ai-task.js';
import candidate2 from './ai-output-passed-to-shell-evaluation.js';
import candidate3 from './wildcard-ai-action-actor-authorization.js';
import candidate4 from './token-verifier-trusts-attacker-selected-algorithm.js';
import candidate5 from './security-config-invalid-value-disables-protection.js';
import candidate6 from './cryptographic-timing-depends-on-secret.js';
import candidate7 from './compiler-removes-sensitive-memory-wipe.js';
import candidate8 from './secret-copies-bypass-zeroization-lifecycle.js';
import candidate9 from './dependency-install-hooks-run-with-excess-build-privilege.js';
import candidate10 from './security-fix-tested-only-against-original-payload.js';
import candidate11 from './algorand-logic-signature-allows-unexpected-rekey.js';
import candidate12 from './algorand-payment-unchecked-close-remainder.js';
import candidate13 from './solana-cpi-target-is-not-authenticated.js';
import candidate14 from './solana-role-pda-accepts-unverified-bump.js';
import candidate15 from './starknet-l1-handler-does-not-validate-origin.js';
import candidate16 from './cosmos-consensus-logic-has-nondeterministic-iteration.js';
import candidate17 from './substrate-variable-work-is-undercharged.js';
import candidate18 from './ton-jetton-notification-accepts-fake-wallet.js';
import candidate19 from './ton-forwarded-value-not-covered-by-message.js';
import candidate20 from './fee-charging-token-credited-at-nominal-amount.js';
import candidate21 from './fuzz-harness-does-not-reach-deeper-parser.js';

/** Staging registry only; not part of the published import catalog. */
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
] as const;
export const candidateSlugs = candidates.map(candidate => candidate.slug);
