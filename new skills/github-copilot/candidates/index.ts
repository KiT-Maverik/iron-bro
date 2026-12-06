import type { PublishedSignalSeed } from "../../../db-migrations/types.js";
import candidate1 from "./agent-approval-not-bound-to-exact-action.js";
import candidate2 from "./agent-checkpoints-omit-side-effect-state.js";
import candidate3 from "./agent-generated-code-runs-with-host-privileges.js";
import candidate4 from "./behavior-changes-lack-targeted-regression-assertions.js";
import candidate5 from "./github-actions-token-granted-unused-write-scopes.js";
import candidate6 from "./github-actions-untrusted-event-data-in-shell-script.js";
import candidate7 from "./llm-evaluations-replace-model-with-deterministic-stub.js";
import candidate8 from "./mcp-tool-launcher-uses-mutable-package-selector.js";
import candidate9 from "./privileged-ci-executes-untrusted-build-artifacts.js";

/** Editorial staging only; no live registration or database import. */
export const candidateRegistry = [
  candidate1, // agent-approval-not-bound-to-exact-action
  candidate2, // agent-checkpoints-omit-side-effect-state
  candidate3, // agent-generated-code-runs-with-host-privileges
  candidate4, // behavior-changes-lack-targeted-regression-assertions
  candidate5, // github-actions-token-granted-unused-write-scopes
  candidate6, // github-actions-untrusted-event-data-in-shell-script
  candidate7, // llm-evaluations-replace-model-with-deterministic-stub
  candidate8, // mcp-tool-launcher-uses-mutable-package-selector
  candidate9, // privileged-ci-executes-untrusted-build-artifacts
] satisfies PublishedSignalSeed[];
