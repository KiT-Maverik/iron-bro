import type { PublishedSignalSeed } from "../../../db-migrations/types.js";
import candidate1 from "./agent-tool-authorization-entrusted-to-prompts.js";
import candidate2 from "./untrusted-agent-context-allowed-to-rewrite-goals.js";
import candidate3 from "./delegated-agents-inherit-excessive-privileges.js";
import candidate4 from "./agent-generated-code-runs-with-host-privileges.js";
import candidate5 from "./agent-approval-not-bound-to-exact-action.js";
import candidate6 from "./agent-checkpoints-omit-side-effect-state.js";
import candidate7 from "./agent-reports-success-without-verifying-effects.js";
import candidate8 from "./llm-evaluations-replace-model-with-deterministic-stub.js";
import candidate9 from "./mcp-tool-launcher-uses-mutable-package-selector.js";
import candidate10 from "./mcp-credentials-embedded-in-shareable-config.js";
import candidate11 from "./github-actions-untrusted-event-data-in-shell-script.js";
import candidate12 from "./privileged-ci-executes-untrusted-build-artifacts.js";
import candidate13 from "./github-actions-token-granted-unused-write-scopes.js";
import candidate14 from "./network-mcp-server-omits-requester-authorization.js";
import candidate15 from "./behavior-changes-lack-targeted-regression-assertions.js";
import candidate16 from "./published-docs-disagree-with-executable-behavior.js";
import candidate17 from "./api-client-model-no-longer-matches-server-contract.js";
import candidate18 from "./repeated-agent-failures-not-captured-as-enforceable-checks.js";

/** Editorial staging only; no live import. */
export const candidateRegistry = [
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
] satisfies PublishedSignalSeed[];
