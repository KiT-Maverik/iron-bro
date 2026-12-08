import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

import candidate1 from './async-form-actions-allow-duplicate-submissions.js';
import candidate2 from './asynchronous-content-inserts-cause-layout-jumps.js';
import candidate3 from './authentication-input-blocks-paste-or-autofill.js';
import candidate4 from './charts-without-accessible-data-equivalent.js';
import candidate5 from './drag-only-essential-interaction.js';
import candidate6 from './essential-chip-labels-silently-truncated.js';
import candidate7 from './form-errors-disconnected-from-invalid-fields.js';
import candidate8 from './form-purpose-visible-only-as-placeholder.js';
import candidate9 from './ime-confirmation-accidentally-submits-form.js';
import candidate10 from './interrupted-transitions-revert-newer-ui-state.js';
import candidate11 from './long-content-breaks-responsive-layout.js';
import candidate12 from './map-popup-renders-untrusted-feature-html.js';
import candidate13 from './modal-dialog-loses-keyboard-focus.js';
import candidate14 from './persistent-bars-cover-scrollable-actions.js';
import candidate15 from './rtl-interface-controls-preserve-ltr-assumptions.js';
import candidate16 from './status-meaning-conveyed-by-color-alone.js';
import candidate17 from './theme-foreground-background-contrast-failure.js';
import candidate18 from './touch-hit-areas-too-small-for-task.js';

/** Reviewed candidate collection; no live database registration. */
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
] as const satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
