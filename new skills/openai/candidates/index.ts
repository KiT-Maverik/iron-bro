import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import signal1 from './overbroad-skill-trigger-routes-unrelated-tasks.js';
import signal2 from './cli-exposes-credentials-in-arguments-logs-or-fixtures.js';
import signal3 from './cli-json-contract-breaks-on-error-paths.js';
import signal4 from './installed-cli-depends-on-source-repository-directory.js';
import signal5 from './browser-agent-acts-on-stale-element-snapshot.js';
import signal6 from './browser-qa-signoff-skips-visible-state-coverage.js';
import signal7 from './critical-widget-state-exists-only-in-client-memory.js';
import signal8 from './side-effecting-agent-tools-are-not-retry-safe.js';
import signal9 from './mcp-tool-metadata-misrepresents-side-effects.js';
import signal10 from './deployment-binds-loopback-instead-of-platform-interface.js';
import signal11 from './sensitive-code-has-no-current-knowledgeable-owner.js';
import signal12 from './security-threat-model-omits-runtime-trust-boundary.js';
import signal13 from './agent-platform-migration-silently-drops-behavior.js';
import signal14 from './ci-fix-proposed-without-failing-job-evidence.js';

/** Staging list only; deliberately not connected to a live importer. */
export const openaiSkillCandidates = [
  signal1,
  signal2,
  signal3,
  signal4,
  signal5,
  signal6,
  signal7,
  signal8,
  signal9,
  signal10,
  signal11,
  signal12,
  signal13,
  signal14,
] satisfies PublishedSignalSeed[];

export default openaiSkillCandidates;
