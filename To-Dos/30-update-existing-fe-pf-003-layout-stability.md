# Task: Enrich existing FE-PF-003 signal — conditional UI and pagination layout stability

> **Documentation / implementation brief only.** Do not run this task against a database as part of PR #115. A separate, explicitly authorized database-content update is required. Do not create a new signal.

## Target: one existing, persisted signal

| Attribute                        | Value                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| Existing catalog reference       | `FE-PF-003` (editorial identifier)                                                          |
| Canonical DB lookup              | `slug = 'frontend-performance-dynamically-inserted-content-causes-unreserved-layout-shift'` |
| Current name                     | Dynamically Inserted Content Causes Unreserved Layout Shift                                 |
| Primary category                 | `UXP`                                                                                       |
| Review area                      | `frontend`                                                                                  |
| Current source                   | `ai`                                                                                        |
| Supporting publication to retain | `web-articles-optimize-cls` (web.dev — Optimize Cumulative Layout Shift)                    |

The catalog item already exists in the **database**. Its markdown authoring record is `signals/frontend/performance/FE-PF-003.md`; its historical/initial import definition is `db-migrations/signals/frontend/performance/FE-PF-003.ts`. **Editing a seed or the Markdown file alone does not apply an update to a previously populated database.** Do not use a new slug, new index, new UUID, new insert, or a duplicated `new-signals` entry.

## Why this enhancement is needed

The current FE-PF-003 addresses unreserved space for images, embeds, fonts, banners and asynchronous content. A real UI implementation exposed a related condition: **pagination is conditionally removed when no additional pages exist**, causing the layout's height or browser scrollbar to change as filters, loading states, and result counts change. Users see nearby content or the footer move, and, with classic scrollbars, the whole page may jump horizontally. This belongs to the _same mechanism_ as FE-PF-003 and should be an enrichment, not another finding.

## Proposed new editorial values

Replace the following six _content_ fields on the existing row after an editorial review. The proposed text extends rather than removes the previous signal's coverage.

### `summary`

Visible content or controls unexpectedly move when conditional UI, asynchronous content, media, or scrollbar changes are rendered without stable layout space.

### `problem`

An image without meaningful dimensions, ad/embed with uncertain height, dynamically inserted banner or asynchronously expanded block changes geometry after nearby content is already visible. Conditional interface controls can have the same defect: pagination, filter actions, toolbars, feedback rows or loading/empty states may mount only when data is available, so the surrounding content moves when those controls appear or disappear. Changes in page height can also add or remove the browser's vertical scrollbar and shift the entire layout horizontally when the viewport has no reserved scrollbar gutter. Some font swaps or layout-affecting animations similarly shift existing content. The cause is missing stable layout space or positioning for a state transition, not the mere presence of conditional rendering.

### `consequences`

Readers lose their place, content and controls jump between states, and interactive targets can move under the pointer, sometimes causing a click on the wrong target. A disappearing pager may move the footer up and down; a changing vertical scrollbar may visibly shift the page left or right. Repeated unexpected shifts can worsen Cumulative Layout Shift (CLS) and perceived stability, particularly with slower networks, filters, asynchronous data and different viewport sizes. Not every disturbing movement necessarily contributes to the measured CLS metric.

### `detection`

Inspect CLS attribution and layout-shift records in browser traces plus field data where available, and reproduce transitions with realistic loading, populated, empty, single-page and multi-page states. Locate conditional branches that remove or insert visible controls (for example, rendering pagination only for a nonempty result) and check whether their footprint disappears, shifts following content, or changes browser scrollbar presence. Check for missing media dimensions, aspect-ratio, stable min-height or placeholder slots, and missing scrollbar-gutter behavior where conventional scrollbars cause horizontal jumps. Test desktop and narrow viewports; inspect layout, focus and accessibility when controls are hidden but mounted. Distinguish unexpected movement from intentionally expanded content following explicit user input. Do not infer a defect solely from a conditional render, a metric, or the absence of a particular CSS declaration.

### `remediation`

Provide width/height or aspect-ratio for responsive media; use realistic placeholders or appropriately bounded slots for ads, asynchronously loaded content and controls whose presence changes between expected states. For a pager that should not be usable on a single page, keep a stable-height wrapper and toggle visibility instead of removing the wrapper; ensure hidden controls are unfocusable and absent from the accessibility tree (for example, with inert and appropriate visibility semantics). A stable browser scrollbar gutter can prevent left/right jumps when the document's scrollability changes. Where appropriate, use transforms for visual transitions without changing document flow, avoid unrequested insertions above existing content, and validate at multiple viewport sizes. Reserve only the space actually needed; excessive permanent blank space can itself harm UX. Verify the result in browser traces and practical interaction tests.

### `exceptions`

Some user-initiated expansion intentionally changes the page. Responsive layout naturally responds to viewport changes, and reserved slots must not create worse blank-space experiences. A paginator may legitimately be removed in a layout where it cannot shift any meaningful content, or where the page is expected to collapse. Native overlay scrollbars may not require explicit gutter reservation. CLS excludes certain shifts shortly after qualifying user input, but that exemption alone is not proof of good UX.

## Safe implementation procedure (separate task)

1. **Read the actual target DB**, using an explicitly approved connection. Query `signals` by the exact canonical `slug`; verify exactly one match and inspect current `id`, `index`, `category`, `areas`, six content fields, and its existing publication and set relationships. Stop and report if absent or ambiguous. Do not infer the production row from seed files alone.
2. Review the proposed content against that live record and any intervening edits; retain newer valid editorial improvements. Preserve existing illustrations (media, font, embeds) and avoid narrowing the problem to pagination alone.
3. Apply an **UPDATE of the existing `signals` row**, preferably in an explicit transaction through the existing trusted DB/Drizzle infrastructure. Match by the verified slug and/or the returned DB-owned UUID and change only `summary`, `problem`, `consequences`, `detection`, `remediation`, `exceptions` (plus the standard `updated_at`). Require exactly one affected row. Fail and roll back if that condition is not met.
4. **Do not modify identity or attribution:** `id`, `slug`, DB-generated `index`, `name`, `source`, `category`, `areas`, technology facets, `reporter`, `reporter_user_id`, `created_at`, publication links, signal-set memberships, review statistics, and existing reports all remain unchanged. In particular, do not reset or relink any aggregates.
5. Verify the updated row with the application's existing read path and ensure the public signal detail renders the expanded fields. Run any relevant tests and check that the signal count and relationships did not change.
6. **Prevent reimport regressions.** After the DB update is approved and verified, reconcile the canonical Markdown and historical/editorial seed with the accepted wording in the dedicated implementation work, so future _explicit_ catalog imports do not revert the live text. Do not run a bulk re-import merely to update this one signal. Confirm the importer's actual upsert semantics before any sync; the source file updates are not the DB update itself.

## Acceptance criteria

- Exactly one existing FE-PF-003 DB row is updated; no duplicate or replacement record.
- The signal explicitly covers conditional UI (pagination/filter controls), stable layout footprint, browser scrollbar gutter, loading/empty/single/multi-page states, and keyboard/accessibility treatment of hidden controls.
- Existing coverage (images, fonts, embeds, asynchronous content), caveats about CLS versus perceived movement, direct user interactions, and legitimate exceptions remain.
- Existing references, public identity, provenance, set memberships, reporter associations and review/statistics history remain identical.
- A before/after snapshot or reviewable migration/update evidence demonstrates the content change; the publicly readable signal reflects it.
- PR #115 contains only the UI implementation and **this task brief**, not a pretend database migration via changing an existing seed.
