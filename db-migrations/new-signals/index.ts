import missingErrorBoundaries, {
    signalSetSlugs as missingErrorBoundariesSets,
} from './frontend/react/missing-error-boundaries.js';

import responsiveLayout, {
    signalSetSlugs as responsiveLayoutSets,
} from './frontend/responsive-layout-breaks-at-supported-viewports.js';
import repeatedUntokenizedDesignValues, {
    signalSetSlugs as repeatedUntokenizedDesignValuesSets,
} from './frontend/repeated-untokenized-design-values.js';
import textScalingBreaksUI, { signalSetSlugs as textScalingBreaksUISets } from './frontend/text-scaling-breaks-ui.js';

import unboundedTextOverflow, {
    signalSetSlugs as unboundedTextOverflowSets,
} from './frontend/unbounded-text-overflow-breaks-layout.js';

import incompleteAsyncUiStates, {
    signalSetSlugs as incompleteAsyncUiStatesSets,
} from './frontend/incomplete-async-ui-states.js';
import duplicateActionSubmission, {
    signalSetSlugs as duplicateActionSubmissionSets,
} from './frontend/duplicate-action-submission.js';
import formDataLostAfterFailedSubmission, {
    signalSetSlugs as formDataLostAfterFailedSubmissionSets,
} from './frontend/form-data-lost-after-failed-submission.js';
import unsavedChangesSilentlyDiscarded, {
    signalSetSlugs as unsavedChangesSilentlyDiscardedSets,
} from './frontend/unsaved-changes-silently-discarded.js';
import uncontrolledSearchRequestFrequency, {
    signalSetSlugs as uncontrolledSearchRequestFrequencySets,
} from './frontend/uncontrolled-search-request-frequency.js';
import insufficientInteractiveTargetSize, {
    signalSetSlugs as insufficientInteractiveTargetSizeSets,
} from './frontend/insufficient-interactive-target-size.js';
import brokenBrowserNavigationState, {
    signalSetSlugs as brokenBrowserNavigationStateSets,
} from './frontend/broken-browser-navigation-state.js';
import mainThreadBlockedByUiWork, {
    signalSetSlugs as mainThreadBlockedByUiWorkSets,
} from './frontend/main-thread-blocked-by-ui-work.js';
import focusLostAfterUiTransitions, {
    signalSetSlugs as focusLostAfterUiTransitionsSets,
} from './frontend/focus-lost-after-ui-transitions.js';
import dynamicStatusNotAnnounced, {
    signalSetSlugs as dynamicStatusNotAnnouncedSets,
} from './frontend/dynamic-status-not-announced.js';
import animationsIgnoreReducedMotion, {
    signalSetSlugs as animationsIgnoreReducedMotionSets,
} from './frontend/animations-ignore-reduced-motion.js';
import optimisticUiLacksFailureRecovery, {
    signalSetSlugs as optimisticUiLacksFailureRecoverySets,
} from './frontend/optimistic-ui-lacks-failure-recovery.js';
import thirdPartyScriptsDegradeInteractivity, {
    signalSetSlugs as thirdPartyScriptsDegradeInteractivitySets,
} from './frontend/third-party-scripts-degrade-interactivity.js';

import formattingAutofixDeferred, {
    signalSetSlugs as formattingAutofixDeferredSets,
} from './ci/formatting-autofix-deferred-until-after-merge.js';

import clientControlledPagination, {
    signalSetSlugs as clientControlledPaginationSets,
} from './api/client-controlled-pagination-size-without-server-cap.js';

import inconsistentSpacingAndSizingScale, {
    signalSetSlugs as inconsistentSpacingAndSizingScaleSets,
} from './frontend/inconsistent-spacing-and-sizing-scale.js';

/** Native post-migration seeds. Creator attribution is editorial metadata, not a DB identity. */
export const newSignalSeeds = [
    {
        signal: missingErrorBoundaries,
        setSlugs: missingErrorBoundariesSets,
        sourcePath: 'db-migrations/new-signals/frontend/react/missing-error-boundaries.ts',
        contributor: 'mikurlov',
    },
    {
        signal: responsiveLayout,
        setSlugs: responsiveLayoutSets,
        sourcePath: 'db-migrations/new-signals/frontend/responsive-layout-breaks-at-supported-viewports.ts',
        contributor: 'mikurlov',
    },
    {
        signal: repeatedUntokenizedDesignValues,
        setSlugs: repeatedUntokenizedDesignValuesSets,
        sourcePath: 'db-migrations/new-signals/frontend/repeated-untokenized-design-values.ts',
        contributor: 'mikurlov',
    },
    {
        signal: textScalingBreaksUI,
        setSlugs: textScalingBreaksUISets,
        sourcePath: 'db-migrations/new-signals/frontend/text-scaling-breaks-ui.ts',
        contributor: 'mikurlov',
    },
    {
        signal: unboundedTextOverflow,
        setSlugs: unboundedTextOverflowSets,
        sourcePath: 'db-migrations/new-signals/frontend/unbounded-text-overflow-breaks-layout.ts',
        contributor: 'mikurlov',
    },
    {
        signal: incompleteAsyncUiStates,
        setSlugs: incompleteAsyncUiStatesSets,
        sourcePath: 'db-migrations/new-signals/frontend/incomplete-async-ui-states.ts',
        contributor: 'mikurlov',
    },
    {
        signal: duplicateActionSubmission,
        setSlugs: duplicateActionSubmissionSets,
        sourcePath: 'db-migrations/new-signals/frontend/duplicate-action-submission.ts',
        contributor: 'mikurlov',
    },
    {
        signal: formDataLostAfterFailedSubmission,
        setSlugs: formDataLostAfterFailedSubmissionSets,
        sourcePath: 'db-migrations/new-signals/frontend/form-data-lost-after-failed-submission.ts',
        contributor: 'mikurlov',
    },
    {
        signal: unsavedChangesSilentlyDiscarded,
        setSlugs: unsavedChangesSilentlyDiscardedSets,
        sourcePath: 'db-migrations/new-signals/frontend/unsaved-changes-silently-discarded.ts',
        contributor: 'mikurlov',
    },
    {
        signal: uncontrolledSearchRequestFrequency,
        setSlugs: uncontrolledSearchRequestFrequencySets,
        sourcePath: 'db-migrations/new-signals/frontend/uncontrolled-search-request-frequency.ts',
        contributor: 'mikurlov',
    },
    {
        signal: insufficientInteractiveTargetSize,
        setSlugs: insufficientInteractiveTargetSizeSets,
        sourcePath: 'db-migrations/new-signals/frontend/insufficient-interactive-target-size.ts',
        contributor: 'mikurlov',
    },
    {
        signal: brokenBrowserNavigationState,
        setSlugs: brokenBrowserNavigationStateSets,
        sourcePath: 'db-migrations/new-signals/frontend/broken-browser-navigation-state.ts',
        contributor: null,
    },
    {
        signal: mainThreadBlockedByUiWork,
        setSlugs: mainThreadBlockedByUiWorkSets,
        sourcePath: 'db-migrations/new-signals/frontend/main-thread-blocked-by-ui-work.ts',
        contributor: null,
    },
    {
        signal: focusLostAfterUiTransitions,
        setSlugs: focusLostAfterUiTransitionsSets,
        sourcePath: 'db-migrations/new-signals/frontend/focus-lost-after-ui-transitions.ts',
        contributor: null,
    },
    {
        signal: dynamicStatusNotAnnounced,
        setSlugs: dynamicStatusNotAnnouncedSets,
        sourcePath: 'db-migrations/new-signals/frontend/dynamic-status-not-announced.ts',
        contributor: null,
    },
    {
        signal: animationsIgnoreReducedMotion,
        setSlugs: animationsIgnoreReducedMotionSets,
        sourcePath: 'db-migrations/new-signals/frontend/animations-ignore-reduced-motion.ts',
        contributor: null,
    },
    {
        signal: optimisticUiLacksFailureRecovery,
        setSlugs: optimisticUiLacksFailureRecoverySets,
        sourcePath: 'db-migrations/new-signals/frontend/optimistic-ui-lacks-failure-recovery.ts',
        contributor: null,
    },
    {
        signal: thirdPartyScriptsDegradeInteractivity,
        setSlugs: thirdPartyScriptsDegradeInteractivitySets,
        sourcePath: 'db-migrations/new-signals/frontend/third-party-scripts-degrade-interactivity.ts',
        contributor: null,
    },
    {
        signal: formattingAutofixDeferred,
        setSlugs: formattingAutofixDeferredSets,
        sourcePath: 'db-migrations/new-signals/ci/formatting-autofix-deferred-until-after-merge.ts',
        contributor: 'mikurlov',
    },
    {
        signal: clientControlledPagination,
        setSlugs: clientControlledPaginationSets,
        sourcePath: 'db-migrations/new-signals/api/client-controlled-pagination-size-without-server-cap.ts',
        contributor: 'mikurlov',
    },
    {
        signal: inconsistentSpacingAndSizingScale,
        setSlugs: inconsistentSpacingAndSizingScaleSets,
        sourcePath: 'db-migrations/new-signals/frontend/inconsistent-spacing-and-sizing-scale.ts',
        contributor: 'mikurlov',
    },
] as const;
