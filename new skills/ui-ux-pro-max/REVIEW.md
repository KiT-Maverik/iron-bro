# UI/UX Pro Max — candidate extraction review

## Status

**24 drafted, 0 accepted, 0 catalog-deduplicated, 0 imported.** Source: `nextlevelbuilder/ui-ux-pro-max-skill` at `10c940056cce709c05df020b40e7113d62b3a30e`. These are independently written engineering investigations motivated by the pinned community skill; no source author's endorsement or demonstrated bug in Iron Bro is implied. `supportingPublications` references the two pinned SKILL.md articles in `publications.ts`; granular source paths, including rule references, are preserved in each candidate's `provenance`.

## Candidate-by-source rationale

| Candidate | Original evidence | Separately testable mechanism |
|---|---|---|
| `icon-controls-without-accessible-names` | Accessibility / icon-context; native pro icon semantics | Unlabeled icon controls versus decorative icons |
| `modal-dialog-loses-keyboard-focus` | Forms / dialog-focus; shadcn accessibility dialog | Modal focus entry, trap and return |
| `focused-control-obscured-by-fixed-overlay` | Accessibility / focus-not-obscured | Keyboard focus covered by sticky elements |
| `custom-controls-inoperable-by-keyboard` | Accessibility / keyboard-nav; ui-styling | Custom click handler misses keyboard semantics |
| `drag-only-essential-interaction` | Accessibility / dragging-alternative; touch gestures | Essential drag flow lacks alternative |
| `touch-hit-areas-too-small-for-task` | Touch / touch-target-size; platform pro rules | Actual touch hitboxes too small |
| `form-purpose-visible-only-as-placeholder` | Forms / input-labels; ui-styling form labels | Placeholder disappears and accessible name missing |
| `form-errors-disconnected-from-invalid-fields` | Forms / error-placement/error-summary; ui-styling errors | No associated correction feedback |
| `ime-confirmation-accidentally-submits-form` | Forms / ime-composition-enter; docs/ime-composition.md | Enter shortcut submits active composition |
| `status-meaning-conveyed-by-color-alone` | Accessibility / color-not-only; charts | State needs non-color cue |
| `theme-foreground-background-contrast-failure` | Accessibility / color-contrast; pro theme contrast | Measured contrast failure on composed surface |
| `nonessential-motion-ignores-reduced-motion-setting` | Accessibility / reduced-motion; animation | Nonessential motion persists in reduced mode |
| `long-content-breaks-responsive-layout` | Layout / horizontal-scroll; Typography / long-token-wrapping | Unbreakable token forces overflow |
| `persistent-bars-cover-scrollable-actions` | Layout / fixed-element-offset; native safe area | Last scroll row or touch action hidden |
| `charts-without-accessible-data-equivalent` | Charts / data-table / screen-reader-summary | Data is visually encoded without text equivalence |
| `live-status-changes-are-not-announced` | Accessibility / contextual-live-badge-updates; forms toast accessibility | Async change lacks contextual announcement |
| `asynchronous-content-inserts-cause-layout-jumps` | Performance / image-dimension / content-jumping | Unreserved async content moves page geometry |
| `async-form-actions-allow-duplicate-submissions` | Forms / loading-buttons / submit-feedback / submit-not-pre-disabled | Pending mutation can run twice |
| `unsaved-editor-state-discarded-without-warning` | Forms / unsaved-changes-guard / sheet-dismiss-confirm | Dirty edits silently destroyed |
| `interrupted-transitions-revert-newer-ui-state` | Animation / cancellable-state-transitions | Stale animation completion overwrites latest intent |
| `essential-chip-labels-silently-truncated` | Layout / compact-label-overflow / chip-collection-reflow | Invisible active filter identity |
| `authentication-input-blocks-paste-or-autofill` | Accessibility / accessible-authentication; Forms / allow-paste | Legitimate input mechanism disabled |
| `map-popup-renders-untrusted-feature-html` | Charts & Data / map-popup-text | Untrusted feature string interpolated as HTML |
| `rtl-interface-controls-preserve-ltr-assumptions` | Main SKILL / RTL support; Layout / orientation | Direction-dependent control and gesture semantics |

## Internal overlap and editorial judgment

- **Modal focus** is not the same as **keyboard-inoperable custom controls**, **sticky focus occlusion**, or **dynamic status announcements**; the required repro and fixes differ.
- **Sticky focus occlusion** concerns a focused item behind UI; **persistent bars covering content** concerns the final scrollable item or safe-area touch action, even with no focus. Integration may consolidate if a canonical signal already covers both.
- **Contrast failure** requires measured foreground/background contrast; **color-only state** concerns loss of meaning when hue is removed. Both can occur separately.
- **Form label absence**, **disconnected field errors**, **duplicate pending submits**, **IME Enter misfire**, **paste suppression** and **lost unsaved edits** are separate event/data paths and must not be conflated as 'bad forms'.
- **Responsive overflow**, **inaccessible clipped chip identities** and **late-loading layout shifts** require distinct evidence (unbreakable tokens, hidden selection identities and changed element geometry respectively).
- **Charts without text equivalence** and **live status not announced** both affect screen-reader output but have separate data access and asynchronous-notification contracts.
- **Map popup injection** is a security failure, not a statement that all maps require a specific visual style. It must be verified against input trust and actual escaping.

## Excluded / not independently promoted

Visual taste (trendy palette, 'one hero CTA', icon-family purity, fixed 8px rhythm, every icon as SVG, forced motion durations, universal 16px text, arbitrary maximum navigation items), conversion advice, brand/style matching and 'must use Tailwind' were **not** treated as objective defects. A per-platform rule is only a signal when there is an observable task failure, accepted standard, or explicit product requirement. Generic image formats, performance budgets, chart preferences, carousel aesthetics and design-system tokens were not multiplied into shallow candidates. No cross-source or full-catalog comparison was attempted: semantic dedup belongs to the integration reviewer.

## Per-candidate self-review and validation

For every draft, a standalone reader can identify the affected files/flows, distinguish a false positive, reproduce the symptom, see a conditional consequence and verify a constrained correction; each entry carries an explicit exception. All 24 use `source: 'ai'`, `reporter: null`, supported category codes, nonempty area lists, six technology facet arrays, architectureStyles, nonempty publication slugs and source-specific pinned provenance. No cross-signal IDs, DB IDs or direct imports into the catalog are used.

**Execution environment:** Work was authored via the connected GitHub repository API. A local checkout, installed repo dependencies and `tsc` against that checkout were not available. Accordingly, do **not** interpret this as a successful TypeScript compile or Zod runtime parse. Repository `db-migrations/tsconfig.json` includes only `db-migrations/**` and `shared/db/**`, so `npm run catalog:check-types` alone would *not* typecheck this source folder.

Suggested author-side checks in a checkout: `npm exec -- tsc --noEmit -p 'new skills/ui-ux-pro-max/tsconfig.json'` and `node 'new skills/ui-ux-pro-max/validate.mjs'`; run repository formatting/CI as applicable. Final reviewer must perform selective canonical-signal dedup and assign NEW / DUPLICATE / ENRICH / REJECT / HOLD per candidate before any import or integration.

**Checks actually performed (2026-12-06):** Four connector-assisted validation batches inspected the complete text of all **24** candidate files. All passed field-presence, `satisfies PublishedSignalSeed` declaration, `source: 'ai'`, `reporter: null`, committed provenance SHA and in-scope publication-slug checks; the source registry has **24 distinct** ESM candidate imports and there are **2 unique** pinned publication URLs. The PR diff contains **32 files**, all under `new skills/ui-ux-pro-max/`. These are source-shape/provenance checks, **not** a TypeScript or Zod execution. GitHub reported no check runs at the inspected commit; a local checkout is still needed to execute the provided compiler and validator commands.

## Follow-up authoring-contract audit (2026-12-06)

Reviewed all 24 complete candidate records against the actual `studio/skills/writing-signal/SKILL.md` in integration PR #160, including standalone applicability, causal consequences, explicit detection evidence, false-positive exceptions, bounded remediation, title/slug precision, category/areas, facets and bibliography. The following edits address substantive inconsistencies instead of merely checking field presence:

- Renamed the reduced-motion candidate slug/file and name to **nonessential** motion (the original `essential-motion` slug contradicted its scope). Updated the isolated ESM registry and this mapping.
- Narrowed the authentication candidate to blocked paste/autofill and removed a separate cognitive-challenge mechanism.
- Narrowed the form-error candidate to error-to-field discoverability, leaving stale error state and value retention to separate failure mechanisms.
- Removed the incidental `ui-styling` Tailwind reference from the chip signal provenance because the main skill's specific chip rules already provide the direct evidence and no second publication was claimed.
- Made the IME remediation event-order, default-cancellation, repeat-key, modifier and verification instructions explicit; differentiated native accessibility focus from DOM focus in the modal signal.
- Added `api` to duplicate-submission areas because that signal explicitly requires verifying server mutation/idempotency behavior.

None of these changes assigns integration decisions or claims catalog deduplication. Actual `tsc` and Zod runtime execution remain pending in a dependency-installed checkout; structural revalidation after edits is recorded separately.

Additional naming precision: clarified asynchronous content/CLS, touch-target and authentication titles; renamed the supporting UI Styling publication to match its own skill identity rather than implying it is the primary UI/UX Pro Max skill.
