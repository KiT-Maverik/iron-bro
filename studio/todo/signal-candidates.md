# Signal candidates — TODO

Unreviewed engineering-problem ideas for future Iron Bro signal curation. These are **not published signals or confirmed findings**. Before authoring a signal, check for duplicates and follow `studio/skills/signal-requirements.md` and `studio/skills/working-with-signals.md`.

## Redundant development-script aliases that preserve obsolete workflows

- [ ] **Investigate as a signal candidate.** Multiple package-manager scripts or compatibility aliases provide overlapping entry points, but some still invoke a legacy setup/build pipeline even though the project has a separate canonical dependency-build step.
  - **Example / motivation:** In `@iron-bro/web`, `app:start:dev → npm run dev → npm run deps:build && next dev` rebuilt shared packages after the developer had already run the root `app:build:dependencies` command (see PR #265).
  - **What to investigate:** Script call graphs in `package.json` files, workspace scripts, CI and IDE run configurations. Determine whether redundant aliases or obsolete wrappers cause duplicate builds, unnecessarily slow startup, inconsistent execution paths, or hidden maintenance costs.
  - **Potential consequences:** Extra work on every dev startup, more sources of truth for startup behavior, and surprising differences between otherwise equivalent commands.
  - **False positives / exceptions:** Aliases that are actively used as stable external entry points, intentionally perform different initialization, or are necessary for supported backward compatibility are not automatically a problem.
  - **Possible recommendation:** Prefer a documented canonical development command per workflow; remove unused compatibility aliases and ensure shared dependencies are rebuilt only when the chosen workflow requires it.
  - **Status:** Idea only; assess generality and deduplicate against existing catalog signals before implementation.

## Reactive validation of preventable invalid interactions (UXP)

- [ ] **Investigate as a signal candidate.** The UI permits an action that is deterministically invalid in its current state, then displays a validation error instead of preventing that action.
  - **Examples:** An email field remains editable after a destination-bound OTP is requested, even though verification cannot use another address; a numeric-only OTP field accepts letters and reports an avoidable error.
  - **What to investigate:** State-dependent control availability, constrained input semantics and input handling (including paste, mobile keyboards and composition), and whether invalid interactions can be safely prevented without concealing meaningful choices.
  - **Potential consequences:** Avoidable errors, frustration, unnecessary recovery steps, and confusing state transitions.
  - **Possible recommendation:** Make impossible actions unavailable in the current state; provide an explicit recovery action when needed (e.g., Reset to unlock the address). Where appropriate, constrain input to the accepted character set. Retain authoritative server validation and accessible feedback for failures that cannot be prevented.
  - **False positives / exceptions:** Inputs that need intermediate editing states, localized number formats, assistive technology or composition support; constraints that are asynchronous or unknown to the client; overly restrictive filtering that silently alters meaningful input. Disabling a control must not prevent a legitimate recovery path.
  - **Status:** Idea only; deduplicate and assess scope before authoring.

## Missing or unnecessarily concealed live input requirements (UXP)

- [ ] **Investigate as a signal candidate.** A field has non-obvious constraints but does not make those requirements and their current satisfaction readily available while the user is entering a value.
  - **Potential variants to assess separately:** (1) requirements are absent or only shown after submission fails; (2) requirements exist but are unnecessarily hidden behind a tooltip, hover, disclosure, spoiler or other extra interaction; (3) requirements are visible but their satisfaction status is not updated as the value changes.
  - **Example:** A password with minimum/maximum length, uppercase, lowercase, digit and special-character requirements. A persistent checklist with live satisfied/unsatisfied states lets the user see exactly what remains to be done without trial and error.
  - **Additional example:** A length-constrained title or description field should expose the maximum length and current length together, such as a persistent `0 / 100` counter next to its label that updates on typing, paste and deletion. Missing or hidden limits are instances of the existing missing/concealed field-constraint problem, not a separate signal. The count must use the same units as authoritative validation (characters, graphemes, UTF-16 code units, UTF-8 bytes or words); identify the unit where ambiguous.
  - **What to investigate:** Visibility before and during input, real-time per-constraint feedback, consistency with server-side constraints, accessible status semantics, and keyboard/touch access. Determine whether these variants warrant separate atomic signals.
  - **Potential consequences:** Repeated failed attempts, increased cognitive load, unnecessary interactions, and reduced completion rates.
  - **Possible recommendation:** Show relevant non-obvious requirements near the field when the user needs them, with live status where useful, including a current/maximum length counter for meaningful length limits. Avoid relying on hover or color alone; preserve server validation.
  - **False positives / exceptions:** Simple self-evident constraints, optional advanced guidance, excessive checklist noise, or checks that cannot be evaluated locally (e.g., breached-password checks). Progressive disclosure can be appropriate for secondary information. Length counters may be unnecessary for fixed-format inputs with evident limits or where they introduce disproportionate visual noise.
  - **Status:** Idea only; deduplicate and assess scope before authoring.

## Missing recognizable visual cues for common actions (UXP)

- [ ] **Investigate as a signal candidate.** Common UI actions rely exclusively on textual labels even where a well-established, unambiguous pictogram could improve recognition and scanning across languages.
  - **Examples:** Unlock (padlock), search (magnifying glass), close (cross), and show/hide password (eye). An icon can supplement the visible label; for highly familiar, contextually unambiguous actions, an accessible icon-only button may be appropriate.
  - **Potential variants to assess separately:** Missing useful visual cues on text actions; unnecessarily verbose controls for well-established actions where a compact icon-only control is demonstrably understandable. Do not treat every one-word verb as suitable for replacement.
  - **Potential consequences:** Slower visual scanning, greater dependence on reading localized labels, and avoidable layout pressure from long translations. These are hypotheses to validate, not established universal effects.
  - **Research TODO:** Investigate HCI evidence on icon recognition versus word recognition, icon familiarity, semantic distance, cultural differences, task completion time, error rates, and icon-only versus icon-plus-text controls. Check whether benefits hold across languages and experience levels; do not assume images are always processed faster than text or universally understood.
  - **Possible recommendation:** Use familiar, semantically appropriate icons with consistent action mappings; retain visible text for ambiguous, unfamiliar, consequential or context-dependent actions. Consider icon-only controls when recognition is established and space is genuinely constrained. Provide a localized accessible name, keyboard operation, visible focus, adequate target size, and discoverable assistance where necessary; a hover tooltip alone is insufficient.
  - **False positives / exceptions:** Text-only actions that are clear, familiar or better suited to the audience; unfamiliar or culturally ambiguous symbols; excessive decorative icon use; destructive actions that benefit from explicit text. Icon-only controls reduce visible-label localization and layout pressure but still require localization of accessible names and any tooltips.
  - **Status:** Idea only; research evidence, deduplicate against existing UX/accessibility signals, and assess atomic scope before authoring.
