---
id: FE-NG-006
name: 'Angular RxJS Teardown Fails Across Higher-Order Operators'
summary: "A stream's destroy notifier completes only its outer observable while a higher-order operator retains a live inner subscription."
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Decoded Frontend — Tackling Angular Subscriptions with RxJS (Michał Grzegorczyk)'
      link: https://decodedfrontend.io/tackling-angular-subscriptions-with-rxjs/
    - title: 'Angular — Unsubscribing with takeUntilDestroyed'
      link: https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed
reporter: null
---

# Angular RxJS Teardown Fails Across Higher-Order Operators

## Problem

An Angular component or service uses a teardown operator such as `takeUntil` or `takeUntilDestroyed`, but places it _before_ a higher-order flattening operator such as `switchMap` or `mergeMap`. Completion of the outer observable does not in general mean a still-active inner stream is unsubscribed; subsequent inner emissions can survive the owner's destruction.

## Consequences

A component that appears protected by a destroy notifier keeps receiving interval, event or socket emissions. The retained inner work may update dead UI, call services and hold memory. A reviewer can incorrectly pronounce a chain safe merely because it contains a teardown operator.

## Detection

Inspect the entire pipe from source to final subscriber, especially flattening and resubscription operators. Determine which subscriptions still exist after the destroy notification and reproduce teardown with a long-lived inner observable; use a teardown spy or subscription log. Verify that the problem is an active _inner_ observable after the outer completes. FE-NG-002 covers ownership without an effective teardown; use this more specific ID when operator placement causes an apparently protected chain to leak.

## Remediation

Place `takeUntilDestroyed`/`takeUntil` where it terminates the intended chain after the relevant higher-order operator, subject to the semantics of all later operators. Consider a scoped cancellation operator inside an inner observable if distinct inner lifetimes require it. Do not blindly make every teardown operator the last operator: operators like `finalize` can follow for legitimate teardown processing. Add a regression test asserting the inner stream is unsubscribed on destruction.

## Exceptions

Some flattening chains contain only finite inner streams that complete immediately, or have an independent cancellation contract. An upstream teardown may be intentional if current inner work is required to finish after the outer source stops. Evaluate the business lifetime and observable semantics, not the mere ordering pattern.
