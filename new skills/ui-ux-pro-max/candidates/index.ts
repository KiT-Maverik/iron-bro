import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

import candidate1 from './icon-controls-without-accessible-names.js';
import candidate2 from './modal-dialog-loses-keyboard-focus.js';
import candidate3 from './focused-control-obscured-by-fixed-overlay.js';
import candidate4 from './custom-controls-inoperable-by-keyboard.js';
import candidate5 from './drag-only-essential-interaction.js';
import candidate6 from './touch-hit-areas-too-small-for-task.js';
import candidate7 from './form-purpose-visible-only-as-placeholder.js';
import candidate8 from './form-errors-disconnected-from-invalid-fields.js';
import candidate9 from './ime-confirmation-accidentally-submits-form.js';
import candidate10 from './status-meaning-conveyed-by-color-alone.js';
import candidate11 from './theme-foreground-background-contrast-failure.js';
import candidate12 from './nonessential-motion-ignores-reduced-motion-setting.js';
import candidate13 from './long-content-breaks-responsive-layout.js';
import candidate14 from './persistent-bars-cover-scrollable-actions.js';
import candidate15 from './charts-without-accessible-data-equivalent.js';
import candidate16 from './live-status-changes-are-not-announced.js';
import candidate17 from './asynchronous-content-inserts-cause-layout-jumps.js';
import candidate18 from './async-form-actions-allow-duplicate-submissions.js';
import candidate19 from './unsaved-editor-state-discarded-without-warning.js';
import candidate20 from './interrupted-transitions-revert-newer-ui-state.js';
import candidate21 from './essential-chip-labels-silently-truncated.js';
import candidate22 from './authentication-input-blocks-paste-or-autofill.js';
import candidate23 from './map-popup-renders-untrusted-feature-html.js';
import candidate24 from './rtl-interface-controls-preserve-ltr-assumptions.js';

/** Source-scoped, unregistered staging collection; never imported by the live catalog. */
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
  candidate23,
  candidate24,
] as const satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
