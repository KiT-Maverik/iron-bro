import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import candidate1 from './eas-build-archive-includes-gitignored-secrets.js';
import candidate2 from './release-workflow-runs-unreviewed-code-with-signing-credentials.js';
import candidate3 from './ota-update-targets-incompatible-native-runtime.js';
import candidate4 from './ota-channel-points-to-an-unintended-release-branch.js';
import candidate5 from './public-expo-environment-variable-contains-server-secret.js';
import candidate6 from './persisted-auth-state-redirects-before-hydration.js';
import candidate7 from './failed-mobile-save-discards-unsaved-input.js';
import candidate8 from './obsolete-network-response-overwrites-current-screen-data.js';
import candidate9 from './loading-state-is-mistaken-for-empty-results.js';
import candidate10 from './platform-specific-expo-ui-import-crashes-shared-screen.js';
import candidate11 from './unbounded-expo-ui-list-renders-every-record.js';
import candidate12 from './native-route-depends-on-web-only-loader.js';
import candidate13 from './static-export-exposes-per-user-web-loader-data.js';
import candidate14 from './expo-modules-migration-blocks-js-thread.js';
import candidate15 from './expo-module-renaming-breaks-autolinking.js';
import candidate16 from './brownfield-react-native-feature-depends-on-metro-in-release.js';
import candidate17 from './ported-native-screen-uses-relative-web-api-url.js';
import candidate18 from './gesture-animation-triggers-react-renders-every-frame.js';
import candidate19 from './native-interactive-control-lacks-accessible-name-or-state.js';
import candidate20 from './auth-token-stored-in-unprotected-mobile-key-value-storage.js';
import candidate21 from './keyboard-obscures-mobile-form-primary-action.js';
import candidate22 from './mobile-qa-runs-against-a-stale-release-binary.js';

/** Unregistered candidate collection; integration review owns all decisions. */
export const candidates = [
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
] satisfies PublishedSignalSeed[];

export default candidates;
