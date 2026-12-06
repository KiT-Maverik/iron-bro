# Vercel agent-skills — candidate editorial handoff

**Source:** [vercel-labs/agent-skills at 5a37a6329fba](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills). **Status:** awaiting cross-source/catalog integration review; **36 proposals, 7 canonical skill publications**, none accepted or imported.

## Candidate-to-evidence map

Each TypeScript file carries the exact pinned `provenance.sourcePaths`, mandatory detection and false-positive checks, scoped consequences, remediation and exceptions. This table is a source-coverage index, **not** a finding that the source author identified a defect in any particular project.

| Candidate | Examined source rule or reference | Integration decision |
| --- | --- | --- |
| [`boolean-prop-combinations-create-ambiguous-ui-modes`](candidates/boolean-prop-combinations-create-ambiguous-ui-modes.ts) | composition-patterns: architecture-avoid-boolean-props + patterns-explicit-variants | **HOLD — not yet evaluated** |
| [`browser-storage-data-without-schema-boundary`](candidates/browser-storage-data-without-schema-boundary.ts) | react-best-practices: client-localstorage-schema | **HOLD — not yet evaluated** |
| [`clickable-nonsemantic-element-without-keyboard-operation`](candidates/clickable-nonsemantic-element-without-keyboard-operation.ts) | web-design-guidelines: references/command.md accessibility | **HOLD — not yet evaluated** |
| [`deployment-token-exposed-in-command-arguments`](candidates/deployment-token-exposed-in-command-arguments.ts) | vercel-cli-with-tokens: SKILL.md environment authentication | **HOLD — not yet evaluated** |
| [`derived-react-value-replicated-in-effect-state`](candidates/derived-react-value-replicated-in-effect-state.ts) | react-best-practices: rerender-derived-state-no-effect | **HOLD — not yet evaluated** |
| [`duplicate-view-transition-name-mounted-simultaneously`](candidates/duplicate-view-transition-name-mounted-simultaneously.ts) | react-view-transitions: SKILL.md + troubleshooting | **HOLD — not yet evaluated** |
| [`edge-route-imports-node-only-or-heavy-dependencies`](candidates/edge-route-imports-node-only-or-heavy-dependencies.ts) | vercel-optimize: scanner-patterns edge-heavy-import | **HOLD — not yet evaluated** |
| [`full-resolution-images-downloaded-for-small-list-cells`](candidates/full-resolution-images-downloaded-for-small-list-cells.ts) | react-native-skills: list-performance-images | **HOLD — not yet evaluated** |
| [`function-region-misaligned-with-latency-critical-data`](candidates/function-region-misaligned-with-latency-critical-data.ts) | vercel-optimize: function-region-misconfiguration-ttfb | **HOLD — not yet evaluated** |
| [`high-volume-invalid-routes-invoke-server-functions`](candidates/high-volume-invalid-routes-invoke-server-functions.ts) | vercel-optimize: not-found-catchall-request-waste | **HOLD — not yet evaluated** |
| [`independent-async-work-executed-sequentially`](candidates/independent-async-work-executed-sequentially.ts) | react-best-practices: async-parallel + server-parallel-fetching | **HOLD — not yet evaluated** |
| [`interactive-controls-without-accessible-names`](candidates/interactive-controls-without-accessible-names.ts) | web-design-guidelines: references/command.md accessibility | **HOLD — not yet evaluated** |
| [`interface-animation-ignores-reduced-motion`](candidates/interface-animation-ignores-reduced-motion.ts) | react-view-transitions: css-recipes + web-design-guidelines: command | **HOLD — not yet evaluated** |
| [`keyboard-focus-indicator-removed-without-replacement`](candidates/keyboard-focus-indicator-removed-without-replacement.ts) | web-design-guidelines: references/command.md focus | **HOLD — not yet evaluated** |
| [`large-above-fold-images-without-layout-reservation`](candidates/large-above-fold-images-without-layout-reservation.ts) | web-design-guidelines: references/command.md images | **HOLD — not yet evaluated** |
| [`large-barrel-import-pulls-unneeded-modules`](candidates/large-barrel-import-pulls-unneeded-modules.ts) | react-best-practices: bundle-barrel-imports | **HOLD — not yet evaluated** |
| [`layout-recalculation-on-every-animation-frame`](candidates/layout-recalculation-on-every-animation-frame.ts) | react-native-skills: animation-gpu-properties | **HOLD — not yet evaluated** |
| [`middleware-intercepts-irrelevant-static-requests`](candidates/middleware-intercepts-irrelevant-static-requests.ts) | vercel-optimize: middleware-proxy-edge-cost | **HOLD — not yet evaluated** |
| [`multiple-native-module-versions-in-one-app-bundle`](candidates/multiple-native-module-versions-in-one-app-bundle.ts) | react-native-skills: monorepo-single-dependency-versions + monorepo-native-deps-in-app | **HOLD — not yet evaluated** |
| [`nested-component-definition-remounts-on-parent-update`](candidates/nested-component-definition-remounts-on-parent-update.ts) | react-best-practices: rerender-no-inline-components | **HOLD — not yet evaluated** |
| [`nonboolean-falsy-expression-leaks-into-jsx`](candidates/nonboolean-falsy-expression-leaks-into-jsx.ts) | react-best-practices: rendering-conditional-render + react-native-skills: rendering-no-falsy-and | **HOLD — not yet evaluated** |
| [`nonvirtualized-large-react-native-feed`](candidates/nonvirtualized-large-react-native-feed.ts) | react-native-skills: list-performance-virtualize | **HOLD — not yet evaluated** |
| [`optional-heavy-ui-loaded-on-first-render`](candidates/optional-heavy-ui-loaded-on-first-render.ts) | react-best-practices: bundle-dynamic-imports + bundle-conditional | **HOLD — not yet evaluated** |
| [`raw-text-rendered-outside-react-native-text`](candidates/raw-text-rendered-outside-react-native-text.ts) | react-native-skills: rendering-text-in-text-component | **HOLD — not yet evaluated** |
| [`repeated-global-listeners-from-reusable-hooks`](candidates/repeated-global-listeners-from-reusable-hooks.ts) | react-best-practices: client-event-listeners | **HOLD — not yet evaluated** |
| [`request-scoped-data-held-in-server-module-state`](candidates/request-scoped-data-held-in-server-module-state.ts) | react-best-practices: server-no-shared-module-state | **HOLD — not yet evaluated** |
| [`server-action-mutation-without-object-authorization`](candidates/server-action-mutation-without-object-authorization.ts) | react-best-practices: server-auth-actions | **HOLD — not yet evaluated** |
| [`shareable-ui-state-kept-only-in-local-memory`](candidates/shareable-ui-state-kept-only-in-local-memory.ts) | web-design-guidelines: references/command.md navigation | **HOLD — not yet evaluated** |
| [`sibling-views-maintain-divergent-copies-of-shared-state`](candidates/sibling-views-maintain-divergent-copies-of-shared-state.ts) | composition-patterns: state-lift-state | **HOLD — not yet evaluated** |
| [`unnecessary-dynamic-rendering-of-public-page`](candidates/unnecessary-dynamic-rendering-of-public-page.ts) | vercel-optimize: scanner-patterns force-dynamic/headers-in-page | **HOLD — not yet evaluated** |
| [`unneeded-server-data-serialized-to-client`](candidates/unneeded-server-data-serialized-to-client.ts) | react-best-practices: server-serialization | **HOLD — not yet evaluated** |
| [`unsaved-form-state-lost-on-navigation`](candidates/unsaved-form-state-lost-on-navigation.ts) | web-design-guidelines: references/command.md forms | **HOLD — not yet evaluated** |
| [`unused-branch-blocked-by-eager-async-call`](candidates/unused-branch-blocked-by-eager-async-call.ts) | react-best-practices: async-defer-await | **HOLD — not yet evaluated** |
| [`user-specific-response-served-through-shared-cache`](candidates/user-specific-response-served-through-shared-cache.ts) | vercel-optimize: cdn-cache-auth-safety | **HOLD — not yet evaluated** |
| [`view-transition-update-not-triggered-as-transition`](candidates/view-transition-update-not-triggered-as-transition.ts) | react-view-transitions: SKILL.md + troubleshooting | **HOLD — not yet evaluated** |
| [`volatile-render-values-amplify-cache-regeneration`](candidates/volatile-render-values-amplify-cache-regeneration.ts) | vercel-optimize: use-cache-date-stamp-isr-write-amplifier | **HOLD — not yet evaluated** |

## Internal overlap evaluation

- **Async:** independent-work waterfall and eager work on skipped branches have different triggers. Neither mandates parallelizing dependent, auth-gated or rate-limited operations.
- **React state:** derived state updated in an effect, nested component identity/remount, duplicated sibling state and redundant listeners have distinct observed symptoms and fixes.
- **React Native rendering:** falsy JSX operands may produce host-invalid text only at boundary values; unconditional raw text under View is a separate host-contract violation. Confirm these are not already covered by a single canonical published signal before acceptance.
- **Bundle:** broad package barrel imports create import-graph costs; optional heavy UI in initial chunks creates demand-timing costs. Both require actual build/network evidence.
- **Transition:** a duplicate name prevents correct pairing; an update outside the transition mechanism prevents activation; reduced-motion is an independent accessibility obligation. Do not demand animation where it is intentionally absent.
- **Caching:** user-specific data in shared caches is a confidentiality problem; public content forced dynamic is an efficiency problem; volatile values in cached output is a regeneration problem. All depend on exact deployed cache semantics, current framework version and measurements.
- **Navigation/UX:** loss of unsaved edits differs from shareable view state missing in URLs. Not every private or transient UI state belongs in the URL.

## Omissions and caveats

Deployment mechanics and writing-style advice are not automatically problems. Pure micro-optimization tips, aesthetic layout preferences and unmeasured cost-saving suggestions were omitted. Vercel Optimize requires metric-backed conclusions, so its candidates explicitly instruct investigators to prove load, affected traffic, framework version and impact; none represents a known defect in Iron Bro itself. The React Native source advocates virtualization even for short lists, but the candidate requires a genuinely large/measured workload to avoid a blanket false positive. Version-sensitive React ViewTransition claims require checking the installed framework and testing runtime behavior. Inherit no upstream empirical performance percentages as universal guarantees.

## Acceptance checklist applied to each proposed record

- Distinct title and slug describe a concrete negative state rather than a slogan or a solution.
- `problem` names mechanism and applicability; `detection` asks for project-specific evidence and a false-positive check.
- `consequences` states conditional causal risks and `remediation` includes proportionate changes and verification.
- `exceptions` preserves safe alternatives and explicit tradeoffs.
- Each source link resolves to this commit's original SKILL.md; field `supportingPublications` contains only local canonical publication slugs; `provenance.sourcePaths` identifies actual detailed evidence.
- `source: 'ai'`, `reporter: null`, no generated DB identity, no cross-signal references, and all six technology facets plus architecture styles are present.

## Verification

- Checked source tree against pinned SHA: **445 blobs, 9 SKILL.md entrypoints, 114 rules**; source includes 3 compiled rule documents and selectively examined 40 individual supporting files.
- Per-file generated record audit: **36/36** unique slugs match filenames and pinned provenance; all required textual fields are nonempty, no publication slugs are guessed, no candidate has reporter attribution. Public bibliography has **7** unique canonical URLs; all link directly to pinned SKILL.md paths from that tree.
- Repo-local TypeScript command: `npm run catalog:check-types` (not run: no network-accessible repository checkout or installed workspace dependencies in this execution environment). For the source-local structural checks, run `node 'new skills/vercel/validate.mjs'` after checkout. **Do not interpret this as a TypeScript pass.**
- No published signal files, migrations, global registries, other source folders or database were changed. Cross-source deduplication is **unperformed** and belongs to the owner of this integration PR.
