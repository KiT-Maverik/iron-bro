import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import candidate0 from './auth-token-stored-in-unprotected-mobile-key-value-storage.js';
import candidate1 from './brownfield-react-native-feature-depends-on-metro-in-release.js';
import candidate2 from './eas-build-archive-includes-gitignored-secrets.js';
import candidate3 from './expo-module-renaming-breaks-autolinking.js';
import candidate4 from './expo-modules-migration-blocks-js-thread.js';
import candidate5 from './keyboard-obscures-mobile-form-primary-action.js';
import candidate6 from './loading-state-is-mistaken-for-empty-results.js';
import candidate7 from './mobile-qa-runs-against-a-stale-release-binary.js';
import candidate8 from './native-route-depends-on-web-only-loader.js';
import candidate9 from './obsolete-network-response-overwrites-current-screen-data.js';
import candidate10 from './ota-channel-points-to-an-unintended-release-branch.js';
import candidate11 from './ota-update-targets-incompatible-native-runtime.js';
import candidate12 from './persisted-auth-state-redirects-before-hydration.js';
import candidate13 from './platform-specific-expo-ui-import-crashes-shared-screen.js';
import candidate14 from './ported-native-screen-uses-relative-web-api-url.js';

/** Reviewed editorial staging only; not imported by the runtime catalog. */
export const candidates = [
  candidate0, // auth-token-stored-in-unprotected-mobile-key-value-storage
  candidate1, // brownfield-react-native-feature-depends-on-metro-in-release
  candidate2, // eas-build-archive-includes-gitignored-secrets
  candidate3, // expo-module-renaming-breaks-autolinking
  candidate4, // expo-modules-migration-blocks-js-thread
  candidate5, // keyboard-obscures-mobile-form-primary-action
  candidate6, // loading-state-is-mistaken-for-empty-results
  candidate7, // mobile-qa-runs-against-a-stale-release-binary
  candidate8, // native-route-depends-on-web-only-loader
  candidate9, // obsolete-network-response-overwrites-current-screen-data
  candidate10, // ota-channel-points-to-an-unintended-release-branch
  candidate11, // ota-update-targets-incompatible-native-runtime
  candidate12, // persisted-auth-state-redirects-before-hydration
  candidate13, // platform-specific-expo-ui-import-crashes-shared-screen
  candidate14, // ported-native-screen-uses-relative-web-api-url
] satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
