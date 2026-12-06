# Expo extraction — internal editorial review

**Status: candidate proposals, not approved or imported.** Source and pinned revision: `expo/skills@1223b9b2e3e2081f6728369472601990515d9c58`. 22 distinct self-contained candidate records and 13 canonical per-skill publication records. The source coverage and reference limits are in [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md).

## Candidate evidence map

Each source key below maps to its version-pinned original SKILL.md in `publications.ts`; each candidate separately records exact paths and SHA in `provenance`. Supporting skill URLs are attribution/evidence, not an endorsement by Expo.

| # | Candidate | Source skill key | Specific source-supported failure | Next decision |
| --- | --- | --- | --- | --- |
| 1 | `eas-build-archive-includes-gitignored-secrets` | stores | An EAS upload archive contains local credentials despite their absence from Git because its exclusion rules differ from the Git ignore rules. | Check applicability and overlap with catalog in integration stage |
| 2 | `release-workflow-runs-unreviewed-code-with-signing-credentials` | stores, workflows | An automated mobile release job exposes signing or deployment credentials while executing code from an untrusted ref or unreviewed pull request. | Check applicability and overlap with catalog in integration stage |
| 3 | `ota-update-targets-incompatible-native-runtime` | update | An over-the-air JavaScript update assumes native modules or configuration that the installed mobile binary does not provide. | Check applicability and overlap with catalog in integration stage |
| 4 | `ota-channel-points-to-an-unintended-release-branch` | update | An EAS channel-to-branch mapping or publishing target sends an update to the wrong population of installed apps. | Check applicability and overlap with catalog in integration stage |
| 5 | `public-expo-environment-variable-contains-server-secret` | fetching, hosting | A privileged token or database credential is embedded into a distributable Expo client bundle through an EXPO_PUBLIC_ environment variable. | Check applicability and overlap with catalog in integration stage |
| 6 | `persisted-auth-state-redirects-before-hydration` | fetching | Navigation makes a logged-in or logged-out decision before persisted authentication state has finished loading. | Check applicability and overlap with catalog in integration stage |
| 7 | `failed-mobile-save-discards-unsaved-input` | fetching, native | A form clears its draft or closes before an asynchronous save has been confirmed and cannot recover from failure. | Check applicability and overlap with catalog in integration stage |
| 8 | `obsolete-network-response-overwrites-current-screen-data` | fetching | A delayed response from an old route, search query or component lifecycle overwrites data for the user's current context. | Check applicability and overlap with catalog in integration stage |
| 9 | `loading-state-is-mistaken-for-empty-results` | fetching, design | A data screen displays a terminal empty state or removes cached content while its first request or background refresh is still unresolved. | Check applicability and overlap with catalog in integration stage |
| 10 | `platform-specific-expo-ui-import-crashes-shared-screen` | ui | A shared React Native screen imports an iOS-only or Android-only Expo UI component and executes that tree on the other platform. | Check applicability and overlap with catalog in integration stage |
| 11 | `unbounded-expo-ui-list-renders-every-record` | ui | A variable-length feed or search catalog uses @expo/ui List and eagerly creates every native row instead of virtualizing long content. | Check applicability and overlap with catalog in integration stage |
| 12 | `native-route-depends-on-web-only-loader` | fetching | An iOS or Android route assumes Expo Router web data loaders execute on native and therefore never obtains the required data. | Check applicability and overlap with catalog in integration stage |
| 13 | `static-export-exposes-per-user-web-loader-data` | fetching | A statically exported Expo web route embeds personalized or authorization-dependent loader data into a shared build artifact. | Check applicability and overlap with catalog in integration stage |
| 14 | `expo-modules-migration-blocks-js-thread` | migrate | A migrated Swift Expo Module performs blocking work on the JavaScript thread after conversion from the legacy asynchronous definition API. | Check applicability and overlap with catalog in integration stage |
| 15 | `expo-module-renaming-breaks-autolinking` | migrate | A native Expo module is renamed during a Swift API migration without updating the configured autolinking class list. | Check applicability and overlap with catalog in integration stage |
| 16 | `brownfield-react-native-feature-depends-on-metro-in-release` | brownfield | An Expo/React Native feature embedded in an existing native app works in development but cannot load after the host is distributed without Metro. | Check applicability and overlap with catalog in integration stage |
| 17 | `ported-native-screen-uses-relative-web-api-url` | webnative | A React web screen ported to native still fetches a relative /api path that has no browser origin on the device. | Check applicability and overlap with catalog in integration stage |
| 18 | `gesture-animation-triggers-react-renders-every-frame` | animation | A continuous gesture or scroll handler routes every position update through React state or repeated JS-runtime callbacks instead of animation-thread state. | Check applicability and overlap with catalog in integration stage |
| 19 | `native-interactive-control-lacks-accessible-name-or-state` | design, native | A custom mobile control cannot convey its purpose or current disabled, busy or selected state to assistive technology. | Check applicability and overlap with catalog in integration stage |
| 20 | `auth-token-stored-in-unprotected-mobile-key-value-storage` | native, webnative, fetching | Reusable authentication credentials are persisted in ordinary app key-value storage instead of storage designed for secrets. | Check applicability and overlap with catalog in integration stage |
| 21 | `keyboard-obscures-mobile-form-primary-action` | native, design | A mobile form's focused input or Save/Continue action is hidden behind the software keyboard with no reliable way to reach it. | Check applicability and overlap with catalog in integration stage |
| 22 | `mobile-qa-runs-against-a-stale-release-binary` | simulator | Mobile functional verification uses a previously installed static build that does not contain the source change under review. | Check applicability and overlap with catalog in integration stage |

## Standalone QA

Every candidate supplies a problem mechanism and applicability context, a causal consequence, a concrete inspection/reproduction procedure, false-positive exceptions, and a scoped corrective action with verification. Internal overlap was checked **within this source only**. In particular: runtime compatibility is not channel routing; a client-bundled secret is not a leaked EAS build archive; auth hydration is not generic empty-data state; cross-platform native view crashes are not list virtualization; module threading and module discovery are separate failure mechanisms. No candidate mentions a DB-generated ID or depends on another signal's text.

**Rejected as independent signals:** blanket animation timing/visual style preferences, all-purpose use-native-UI mandates, default source-tree structure for existing projects, general advice to upgrade SDK or use a dev client, mascot-generation procedures, ordinary EAS CLI/Observe queries, and generic 'monitor every deployment' advice without a falsifiable project-specific acceptance criterion. App Clip setup is retained as context, not automatically labeled a defect.

## License, version and uncertainty

Repo and main plugin are MIT under Expo; the animation skill has a distinct MIT copyright attribution to Emil Kowalski. Experimental Expo Modules API 2.0 is explicitly version sensitive: validate availability and threading against the actual installed SDK, not these source notes alone. Future Expo changes may alter the correctness of narrow caveats (e.g. web loaders, @expo/ui platform APIs). No upstream content is copied into this proposal.

## Structural validation and unavailable checks

- Source snapshot tree resolved at the exact pinned 40-character SHA; default branch confirmed `main`.
- Pre-push local authoring structural checks: unique lowercase candidate slugs, allowed category/area values, nonempty semantic fields, all six technology facet keys plus architectureStyles, reporter null, publication resolution, publication URL uniqueness and exact provenance for every candidate — **passed**.
- TypeScript compiler, database schema/Zod runtime checks and project test suite: **not run** in this environment (no checked-out repository/dependency installation; the local container cannot resolve github.com). These remain required on a fully provisioned checkout or GitHub CI. No claim of passing `tsc`, Zod or application tests.
- No cross-source semantic deduplication was performed; NEW/DUPLICATE/ENRICH/REJECT/HOLD are for the integration reviewer to decide. No database writes, migrations or live registry changes.
