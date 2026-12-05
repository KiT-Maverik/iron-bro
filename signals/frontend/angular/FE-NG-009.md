---
id: FE-NG-009
name: 'Zone.js Triggers Change Detection for Non-State Tasks'
summary: 'A zone-based Angular app repeatedly runs change detection for external timers/events that never update relevant application state.'
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Angular — Resolving zone pollution'
      link: https://angular.dev/best-practices/zone-pollution
    - title: 'Angular — Performance overview'
      link: https://angular.dev/best-practices/performance
reporter: null
---

# Zone.js Triggers Change Detection for Non-State Tasks

## Problem

In an Angular application using Zone.js-based change detection, third-party libraries, animation callbacks, timers or DOM listeners registered within the Angular zone can schedule global change detection even when they do not modify application state. A continuous animation or high-frequency listener can thus repeatedly wake the framework for work that has no corresponding UI effect.

## Consequences

The browser spends CPU on redundant change-detection passes, especially in large trees, reducing input responsiveness and frame rate. Profiling may show frequent change detection caused by setInterval, requestAnimationFrame or third-party event callbacks rather than meaningful state updates.

## Detection

First verify the app uses Zone.js/zone-based change detection: zoneless Angular apps have a different triggering model, and new Angular versions may default to zoneless. Profile in Angular DevTools to correlate repeated change-detection ticks with timers, event handlers and third-party libraries. Confirm the triggering callback is not changing relevant state and that the cycles materially cost time. FE-NG-003 concerns expensive work _inside_ change detection; use this signal for excessive _unnecessary triggers_, not both for one indistinguishable symptom.

## Remediation

For work that does not need to notify Angular, initialize third-party libraries or schedule recurring non-state tasks outside the Angular zone with NgZone.runOutsideAngular as appropriate. When the operation genuinely produces a UI update, re-enter the zone or use the supported signal/change-detection notification mechanism. Consider supported zoneless migration only within the project's version and architectural constraints. Profile again for reduced ticks without lost UI updates.

## Exceptions

State-changing callbacks must still notify Angular. Low-frequency tasks may not justify additional zone coordination. This signal does not apply unchanged to a zoneless app; do not flag ordinary timers without observing redundant change detection.
