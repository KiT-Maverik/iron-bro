import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

import candidate0 from './boolean-prop-combinations-create-ambiguous-ui-modes.js';
import candidate1 from './browser-storage-data-without-schema-boundary.js';
import candidate2 from './browser-storage-unavailability-crashes-ui.js';
import candidate3 from './clickable-nonsemantic-element-without-keyboard-operation.js';
import candidate4 from './deployment-token-exposed-in-command-arguments.js';
import candidate5 from './derived-react-value-replicated-in-effect-state.js';
import candidate6 from './duplicate-view-transition-name-mounted-simultaneously.js';
import candidate7 from './edge-route-imports-node-only-or-heavy-dependencies.js';
import candidate8 from './full-resolution-images-downloaded-for-small-list-cells.js';
import candidate9 from './function-region-misaligned-with-latency-critical-data.js';
import candidate10 from './high-volume-invalid-routes-invoke-server-functions.js';
import candidate11 from './independent-async-work-executed-sequentially.js';
import candidate12 from './interactive-controls-without-accessible-names.js';
import candidate13 from './interface-animation-ignores-reduced-motion.js';
import candidate14 from './keyboard-focus-indicator-removed-without-replacement.js';
import candidate15 from './keyboard-focus-obscured-by-sticky-ui.js';
import candidate16 from './large-above-fold-images-without-layout-reservation.js';
import candidate17 from './large-barrel-import-pulls-unneeded-modules.js';
import candidate18 from './layout-recalculation-on-every-animation-frame.js';
import candidate19 from './middleware-intercepts-irrelevant-static-requests.js';
import candidate20 from './multiple-native-module-versions-in-one-app-bundle.js';
import candidate21 from './native-dependency-missing-from-app-manifest.js';
import candidate22 from './nested-component-definition-remounts-on-parent-update.js';
import candidate23 from './nonboolean-falsy-expression-leaks-into-jsx.js';
import candidate24 from './nonvirtualized-large-react-native-feed.js';
import candidate25 from './optional-heavy-ui-loaded-on-first-render.js';
import candidate26 from './raw-text-rendered-outside-react-native-text.js';
import candidate27 from './repeated-global-listeners-from-reusable-hooks.js';
import candidate28 from './request-scoped-data-held-in-server-module-state.js';
import candidate29 from './sensitive-browser-storage-retains-unneeded-user-data.js';
import candidate30 from './server-action-mutation-without-object-authorization.js';
import candidate31 from './shareable-ui-state-kept-only-in-local-memory.js';
import candidate32 from './sibling-views-maintain-divergent-copies-of-shared-state.js';
import candidate33 from './unnecessary-dynamic-rendering-of-public-page.js';
import candidate34 from './unneeded-server-data-serialized-to-client.js';
import candidate35 from './unsaved-form-state-lost-on-navigation.js';
import candidate36 from './unused-branch-blocked-by-eager-async-call.js';
import candidate37 from './user-specific-response-served-through-shared-cache.js';
import candidate38 from './view-transition-update-not-triggered-as-transition.js';
import candidate39 from './volatile-render-values-amplify-cache-regeneration.js';

/** Editorial-only registry. No live DB importer or global signal registry uses this array. */
export const candidates = [
    candidate0,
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
    candidate25,
    candidate26,
    candidate27,
    candidate28,
    candidate29,
    candidate30,
    candidate31,
    candidate32,
    candidate33,
    candidate34,
    candidate35,
    candidate36,
    candidate37,
    candidate38,
    candidate39,
] as const satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
