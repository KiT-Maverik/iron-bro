import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';

/** Source-scoped proposals only. Neither set is registered in the canonical DB migrations. */
export const proposedSignalSet = {
  slug: 'expo-mobile-engineering-failure-modes',
  name: 'Expo and React Native Engineering Failure Modes',
  type: 'other' satisfies SignalSetType,
  status: 'reviewed-proposal-not-approved',
  sourceRepository: 'expo/skills',
  sourceCommit: '1223b9b2e3e2081f6728369472601990515d9c58',
  canonicalSlugs: [
  "auth-token-stored-in-unprotected-mobile-key-value-storage",
  "brownfield-react-native-feature-depends-on-metro-in-release",
  "eas-build-archive-includes-gitignored-secrets",
  "expo-module-renaming-breaks-autolinking",
  "expo-modules-migration-blocks-js-thread",
  "unsaved-form-state-lost-on-navigation",
  "react-updates-rerender-unrelated-subtrees",
  "keyboard-obscures-mobile-form-primary-action",
  "loading-state-is-mistaken-for-empty-results",
  "mobile-qa-runs-against-a-stale-release-binary",
  "interactive-controls-without-accessible-names",
  "native-route-depends-on-web-only-loader",
  "obsolete-network-response-overwrites-current-screen-data",
  "ota-channel-points-to-an-unintended-release-branch",
  "ota-update-targets-incompatible-native-runtime",
  "persisted-auth-state-redirects-before-hydration",
  "platform-specific-expo-ui-import-crashes-shared-screen",
  "ported-native-screen-uses-relative-web-api-url",
  "worker-credentials-embedded-in-source-or-public-configuration",
  "privileged-ci-executes-untrusted-build-artifacts",
  "user-specific-response-served-through-shared-cache",
  "nonvirtualized-large-react-native-feed"
]
} as const;

/** Expo is a verified source publisher, but company-expo does not yet exist as an approved set. */
export const proposedCompanySet = {
  slug: 'company-expo',
  name: 'Expo',
  type: 'other' satisfies SignalSetType,
  status: 'reviewed-proposal-not-approved',
  sourceRepository: 'expo/skills',
  sourceCommit: '1223b9b2e3e2081f6728369472601990515d9c58',
  canonicalSlugs: proposedSignalSet.canonicalSlugs
} as const;
