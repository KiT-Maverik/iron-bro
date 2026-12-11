# Task: Multi-select filters in the public Signals catalog

**Status:** implementation in progress in this PR. The approved URL representation uses comma-separated values in one parameter.
**Dependency:** PR #112 (`feat/signals-catalog-filters-cards`) introduces the catalog dropdowns, technology SQL predicates and the manual **Apply filters** workflow. Implement this task against the final merged version of #112; rebase the task branch onto `develop` after #112 merges. Do not modify or merge #112 as part of this task.

## Outcome

Replace each _single-value_ Signals catalog filter control with an accessible, styled multi-select while preserving the manual Apply/Clear workflow. A user should be able to choose multiple categories, review areas, languages, frameworks and secondary technology facets **without generating any catalog API request until Apply is pressed**.

## Filter scope

- **Category**: multi-select across canonical category codes (e.g. `AIE`, `ARC`).
- **Review area**: multi-select across canonical area slugs (e.g. `frontend`, `ci-cd`).
- **Technology facets**: `architectureStyles`, `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`.
- Keep `setId` as a single independent set selection. Don't change MCP delivery, report or review-profile behavior.
- Preserve `limit`, `cursor`, public signal projection, deterministic ordering and signal detail navigation.

## Exact matching semantics (mandatory)

1. **OR within a facet**: category `AIE` + `ARC` means either category; languages `typescript` + `python` means either language.
2. **AND across facets**: category, area, languages, frameworks, etc. narrow the same result set together; a setId, when present, intersects with them.
3. **All/none selected**: no SQL restriction for that facet, not `agnostic` and not `[]` applicability.
4. **Language/framework/architectureStyle concrete selection**: match any selected technology **OR explicitly `agnostic` signals**; empty signal metadata arrays are unclassified and do **not** qualify. Example: `typescript` + `python` matches either specific tag plus `agnostic`.
5. **Agnostic only**: exact `agnostic` match, not “All”; keep it mutually exclusive with specific values to avoid a misleading redundant selection. Selecting one concrete option should unselect “Agnostic only” and vice versa.
6. **Other technology facets** (`runtimes`, `ecosystems`, `tools`, `agentEnvironments`): match any explicitly selected value; do not auto-include `agnostic` unless the canonical domain semantics are explicitly extended by a separate decision.
7. No filter should interpret an empty DB applicability array as universal.
8. Deduplicate repeated values and stabilize order, without changing the OR/AND semantics.

## URL and API contract

- Support bookmarked/reloadable multi-value searches, e.g.:
  `/signals?category=AIE&category=ARC&area=backend&languages=typescript&languages=python&frameworks=react`.
- Use one comma-separated query parameter per facet for multiple values and deterministic canonical encoding (dedupe and sort consistently); this supersedes the original repeated-key proposal. Keep single-value existing URLs valid, as well as `/signals` (server default AIE) and explicit `?category=all` (browse all).
- Do **not** treat an omitted `category` as AIE when the request intentionally selects another facet, an explicit `category=all` or a set; keep existing server defaults consistent with #112.
- Multi-value parameters must be deliberately parsed and normalized at the HTTP boundary. Reject malformed inputs, unknown category/area tokens, mixed `all` + concrete selections, overly long values, and excess selections; sanitize/dedupe where appropriate. Never silently take only the first repeated value.
- Update `ListSignals_Input_Schema`, public client query serialization, route validation and server-side URL parsing together. A scalar from an old consumer should become a singleton selection, without breaking existing links.
- Bind the **entire normalized multi-facet selection** to the TanStack Query key and opaque pagination cursor. Changing any selected value must invalidate previous cursors. Consider explicit cursor format/version migration; do not accept a cursor from a different filter combination.
- SQL remains parameterized and efficient (PostgreSQL `ANY` / array overlap / condition builders), no client-side filtering of the current page, no query interpolated as raw SQL. Pagination must be correct _after filtering_, not filter a fetched page.
- Align the development MSW mock handler and real backend predicates exactly; keep tests for both.
- Do not modify the MCP schema or its XOR patch semantics as a side effect of this public-catalog task.

## UI behavior

- Replace native one-value `select` controls with an accessible **custom multi-select** control: a button-like field opens a checkable list (e.g., checkbox popover/listbox pattern appropriate to actual keyboard behavior). Avoid an awkward native `<select multiple>` that requires Ctrl/Cmd on desktop.
- Match the Iron Bro dark/green styling used in PR #112, including hover, focus, adequate chevron padding, mobile layout, scroll containment and useful labels.
- Closed field summarizes selected values (“TypeScript, Python”, or “3 selected” when long); zero selected reads “All languages/frameworks/etc.” No visual clipping/overlap.
- Keyboard: Tab to control; Enter/Space open; checked items operable by keyboard; Escape closes and restores focus; visible focus; reasonable screen-reader labels and selection announcement. Prevent focus in visually collapsed dropdown panels.
- Changes only update **local draft state**. **Apply filters** submits the full selection once by navigating to its canonical URL, resetting pagination to page 1. **Clear filters** resets the draft to no restrictions but **does not submit** until Apply. Existing applied results remain visible while editing draft state.
- Apply disabled when the normalized draft equals applied filters; Clear disabled only when the draft has no active filters; provide pending/unapplied indication. Preserve choices across expand/collapse of More filters. Browser back/forward, reload, direct links and SSR hydration restore **applied** selections without flicker.
- Show meaningful breadcrumb and list heading when one or several categories are selected (avoid pretending only the first selected category applies). Keep full-card signal navigation and back-link preserving the **applied** selections.
- Limit very large selections; avoid popover rendering off-screen. Honor `prefers-reduced-motion` for motion.
- Do not add debounce or auto-apply. Manual Apply is a product requirement.

## Suggested touch points (verify on current develop)

- `frontend/web/app/signals/_components/SignalCatalog.tsx` and a reusable multi-select component/CSS.
- `frontend/web/app/signals/_utils/catalog.ts` plus `catalog.test.ts`.
- `frontend/web/app/signals/page.tsx` + detail/back-link URL state.
- `shared/contracts/api/signals/listSignals.ts`.
- `shared/api/visitor/signals/listSignals.ts`.
- `shared/api-hooks/types/query.types.ts`, `shared/api-hooks/queries/public.ts`.
- `backend/server/services/signals/signal.service.ts`, route validation/tests.
- `frontend/web/mocks/handlers.ts` and mock tests.

## Acceptance / test matrix

- AIE + ARC returns union; selected review areas are union within area; other facets intersect.
- TypeScript + Python also includes explicitly language-agnostic signals, excludes Java-only and unclassified `[]`.
- Agnostic only matches explicit agnostic; switching between agnostic and concrete clears the conflicting selection; All removes restriction.
- Multi-framework, multi-runtime, multi-tool and mixed category/area/technology cases; empty-match cases.
- Multiple local checkbox selections produce **zero** catalog HTTP requests until Apply; one Apply produces a single logical list fetch (allowing normal server/client hydration caching), not one per checkbox.
- Clear draft leaves existing results/URL untouched, then Apply produces `category=all`; default `/signals` still server-selects AIE.
- Reload, share URL, back/forward, keyboard, mobile and focus behavior.
- Cursor invalid on any addition/removal/reordering after canonicalization; stable pagination without duplicates or omissions.
- Real SQL results match mock filter behavior for the same normalized request.
- CI type-check, lint, unit tests, backend smoke, production builds and formatting green. Do not weaken validations or silently change unrelated API contracts.

## Completion requirements

The agent must implement this work in **this PR** after reconciling its base with the merged #112, provide a concise test report, and explain any deliberate compatibility decisions. The current draft contains only this specification: no feature code has been implemented.
