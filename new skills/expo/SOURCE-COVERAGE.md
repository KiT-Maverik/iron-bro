# Expo source coverage (pinned)

- Repository: https://github.com/expo/skills
- Actual inspected commit: `1223b9b2e3e2081f6728369472601990515d9c58` (default branch `main`; pinned tree verified, not a moving HEAD)
- Review date: 2026-12-06; original observed HEAD: `1223b9b2e3e2081f6728369472601990515d9c58`
- Tree inventory: **25 SKILL.md** (23 standard + 2 experimental), **78 Markdown references**, **3 license files**. All 25 SKILL.md read for topical screening; 13 of the 78 Markdown references plus 1 independent animation recipe inspected (listed below). Other 65 reference Markdown files were discovered but **not fully read**. No inaccessible SKILL.md among the 25.
- Copyright and license: repository root and `plugins/expo/LICENSE` are MIT (650 Industries/Expo); `plugins/expo/skills/expo-animation/LICENSE` is MIT with distinct author credit (Emil Kowalski). Experiments have no additional discovered LICENSE in their subtrees and appear covered by repository root MIT; confirm this treatment if distributing upstream text. This PR contains original interpretations, not copies of source skill text.
- Scope: source-local candidate generation only; catalog and other PR comparison intentionally deferred to integration reviewer.

| Skill (version-pinned) | Disposition | Why |
| --- | --- | --- |
| [eas-app-stores](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-app-stores/SKILL.md) | Evidence-producing | candidate source: release secrets, archive, credential use |
| [eas-hosting](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-hosting/SKILL.md) | Evidence-producing | candidate source: public/server variable boundary |
| [eas-observe](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-observe/SKILL.md) | Context-only | context-only: telemetry query/how-to, no distinct verifiable defect extracted |
| [eas-simulator](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-simulator/SKILL.md) | Evidence-producing | candidate source: testing correct static or development binary |
| [eas-update-insights](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-update-insights/SKILL.md) | Context-only | context-only: monitoring commands and metrics, insufficient defect criteria without project-specific rollout policy |
| [eas-update](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-update/SKILL.md) | Evidence-producing | candidate source: OTA runtime and channel routing |
| [eas-workflows](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-workflows/SKILL.md) | Evidence-producing | candidate source: trust boundary in release jobs |
| [expo-animation](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-animation/SKILL.md) | Evidence-producing | candidate source: frame-driven JS work |
| [expo-app-clip](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-app-clip/SKILL.md) | Context-only | context-only: domain/AASA deployment steps are configuration guidance; no standalone candidate retained |
| [expo-brownfield](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-brownfield/SKILL.md) | Evidence-producing | candidate source: host release without Metro |
| [expo-data-fetching](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-data-fetching/SKILL.md) | Evidence-producing | candidate source: async state, loader behavior, credentials |
| [expo-design-system](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-design-system/SKILL.md) | Evidence-producing | candidate source: accessibility and keyboard context; aesthetic preferences not treated as bugs |
| [expo-dev-client](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-dev-client/SKILL.md) | Context-only | context-only: build/client workflow and installation advice |
| [expo-dom](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-dom/SKILL.md) | Context-only | context-only: DOM embedding and cross-context constraints, overlaps with migration/fetch source without additional candidate |
| [expo-examples](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-examples/SKILL.md) | Context-only | context-only: example discovery and non-destructive scaffolding guidance |
| [expo-module](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-module/SKILL.md) | Context-only | context-only: module scaffolding overview; concrete migration hazards in experimental skill |
| [expo-native-ui](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-native-ui/SKILL.md) | Evidence-producing | candidate source: secrets, forms and accessible controls |
| [expo-overview](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-overview/SKILL.md) | Context-only | context-only: routing/index skill with no unique defect |
| [expo-project-structure](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-project-structure/SKILL.md) | Context-only | context-only: explicitly only for new projects, not a defect rule for existing apps |
| [expo-router](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-router/SKILL.md) | Context-only | context-only: route ergonomics, candidate-specific facts covered by data fetching source |
| [expo-ui](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-ui/SKILL.md) | Evidence-producing | candidate source: incompatible platform views, nonvirtualized list |
| [expo-upgrade](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-upgrade/SKILL.md) | Context-only | context-only: SDK migration checklist and version-sensitive caveats, not universal defect |
| [expo-web-to-native](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-web-to-native/SKILL.md) | Evidence-producing | candidate source: native networking and storage migration |
| [expo-mascot](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo-experiments/skills/expo-mascot/SKILL.md) | Not applicable | ignored as candidate source: art/Rive mascot generation workflow, no evidence of independent code-quality failure |
| [expo-migrate-module](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo-experiments/skills/expo-migrate-module/SKILL.md) | Evidence-producing | candidate source: experimental macro/JS threading and autolinking migration |

## Additional reference and recipe files inspected
- [plugins/expo/skills/expo-data-fetching/references/offline-and-cancellation.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-data-fetching/references/offline-and-cancellation.md)
- [plugins/expo/skills/expo-data-fetching/references/expo-router-loaders.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-data-fetching/references/expo-router-loaders.md)
- [plugins/expo/skills/expo-web-to-native/references/false-friends.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-web-to-native/references/false-friends.md)
- [plugins/expo/skills/expo-design-system/references/native-slop.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-design-system/references/native-slop.md)
- [plugins/expo/skills/expo-design-system/references/audit.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-design-system/references/audit.md)
- [plugins/expo/skills/expo-brownfield/references/comparison.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-brownfield/references/comparison.md)
- [plugins/expo/skills/expo-brownfield/references/version-compatibility.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-brownfield/references/version-compatibility.md)
- [plugins/expo/skills/expo-upgrade/references/new-architecture.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-upgrade/references/new-architecture.md)
- [plugins/expo/skills/expo-router/references/route-structure.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-router/references/route-structure.md)
- [plugins/expo/skills/expo-ui/references/universal.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-ui/references/universal.md)
- [plugins/expo/skills/expo-native-ui/references/storage.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-native-ui/references/storage.md)
- [plugins/expo/skills/expo-animation/RECIPES.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-animation/RECIPES.md)
- [plugins/expo-experiments/skills/expo-migrate-module/references/compatibility.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo-experiments/skills/expo-migrate-module/references/compatibility.md)
- [plugins/expo/skills/eas-app-stores/references/workflows.md](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-app-stores/references/workflows.md)

## Coverage limits

The source tree also contains examples, CI scripts, plugin configuration, a git submodule and image assets. These were inventoried at the path/tree level but not audited as independent SKILL.md documents. The 65 other reference Markdown documents were not exhaustively examined, so this review makes no claim to exhaustive reference-level coverage or to comprehensive Expo defect coverage. SDK-specific requirements and experimental APIs can change after this pinned snapshot.

## Integration review boundary

The source branch screening of 25/25 primary SKILL.md files and 13/78 reference Markdown documents remains the actual inspection scope; 65 reference files were only inventoried. Source `main` was observed at the same pinned SHA at review completion. Candidate and cross-source semantic review now completed against integrated GitHub candidates; this did not inspect the PostgreSQL catalog or other open child PRs.
