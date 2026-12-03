# Frontend, browser and engineering-design source bibliography

**Research date:** 1 December 2026 (conversation record, not a claim that all articles were published on this date).

**Scope:** Articles, first-party engineering posts and official technical guides examined or explicitly discussed during the Iron Bro frontend/browser research conversation. Compiled from the source links in [frontend signals PR #33](https://github.com/KiT-Maverik/iron-bro/pull/33), [architecture signals PR #35](https://github.com/KiT-Maverik/iron-bro/pull/35), and additional publications considered during discussion but deliberately **not** converted to signals.

**Purpose:** Preserve a navigable source inventory for future editorial review. This bibliography is **not** an Iron Bro signal, a defect tracker, a set of mandatory lint rules, or evidence that any specific user repository contains the described problem.

**Usage labels:**

- **#33** — cited in a signal document or enrichment in frontend PR #33.
- **#35** — cited in a signal document or enrichment in the architecture/types PR #35.
- **Both** — cited in both PRs.
- **Discussed only** — analyzed or proposed as a source, but not necessarily converted to an Iron Bro signal. Treat as a lead for future investigation.
- **#33 + discussion** / **#35 + discussion** — direct article citation plus other subtopics that were considered but not promoted.

Each publication is listed once by its canonical article URL; important within-page sections are summarized in the topic note rather than repeated as separate articles. These usage labels describe this conversation's research trail, **not** publication endorsement or verification of a defect.

**Attribution policy:** A named author's company affiliation, a first-party company's documented engineering case, and an actual defect observed in a third-party repository are different claims. Do not infer one from another. Where employer and incident provenance matter, inspect the corresponding signal's end-of-document attribution note and the publication byline, including the publication date and any later job changes.

## Publications by topic

### React, component state and rendering

| Publication                                                                                                                                      | Use            | Topic considered                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- | ---------------------------------------------------------------------- |
| [Dan Abramov — Writing Resilient Components](https://overreacted.io/writing-resilient-components/)                                               | Discussed only | Component identity, interrupted renders and resilient design           |
| [React — Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies)                                                     | #33            | Stale closures, unstable object/function dependencies                  |
| [React — Separating Events from Effects](https://react.dev/learn/separating-events-from-effects)                                                 | #33            | Event-owned actions versus external synchronization                    |
| [React — Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)                                                         | #33            | Effect ownership, cleanup and stale asynchronous completions           |
| [React — Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)                                                   | #33            | Reactive Effect lifecycles                                             |
| [React — You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)                                                     | #33            | Derived state, identity resets, external subscriptions and event logic |
| [React — Rendering Lists](https://react.dev/learn/rendering-lists)                                                                               | #33            | Stable list keys and identity                                          |
| [React — Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)                                                 | #33            | Resetting component state across logical entities                      |
| [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)                                                     | Both           | Impossible state combinations; FE-002 and TY-006                       |
| [React — Components and Hooks Must Be Pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)                                 | #33            | Side effects during render                                             |
| [React — Keeping Components Pure](https://react.dev/learn/keeping-components-pure)                                                               | #33            | Render purity and repeatability                                        |
| [TkDodo — Hooks, Dependencies and Stale Closures](https://tkdodo.eu/blog/hooks-dependencies-and-stale-closures)                                  | #33            | Stale closure code smells                                              |
| [Kent C. Dodds — Fix the Slow Render Before You Fix the Re-render](https://kentcdodds.com/blog/fix-the-slow-render-before-you-fix-the-re-render) | #33            | Unnecessary memoization and correct optimization target                |

### Angular and RxJS

| Publication                                                                                                                         | Use            | Topic considered                                             |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------ |
| [Angular — Effects / Side Effects for Non-reactive APIs](https://angular.dev/guide/signals/effect)                                  | #33            | Computed versus effects; lifecycle cleanup and manualCleanup |
| [Angular — Unsubscribing with takeUntilDestroyed](https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed)                  | #33            | Subscription ownership                                       |
| [Angular — Slow Computations](https://angular.dev/best-practices/slow-computations)                                                 | #33            | Repeated template and lifecycle costs                        |
| [Angular — Control Flow](https://angular.dev/guide/templates/control-flow)                                                          | #33            | Collection tracking identity                                 |
| [Angular — Security Best Practices](https://angular.dev/best-practices/security)                                                    | #33            | Sanitizer bypasses and unsafe direct DOM sinks               |
| [Angular — Hydration](https://angular.dev/guide/hydration)                                                                          | #33            | SSR DOM mismatch                                             |
| [Angular — Resolving Zone Pollution](https://angular.dev/best-practices/zone-pollution)                                             | #33            | Redundant Zone.js change-detection triggers                  |
| [Angular — Performance Overview](https://angular.dev/best-practices/performance)                                                    | #33            | Change detection and profiling                               |
| [Decoded Frontend — Tackling Angular Subscriptions with RxJS](https://decodedfrontend.io/tackling-angular-subscriptions-with-rxjs/) | #33            | Higher-order RxJS teardown and inner subscriptions           |
| [Angular Blog — Latest Updates to effect() in Angular](https://blog.angular.dev/latest-updates-to-effect-in-angular-f2d2648defcd)   | Discussed only | Version-specific timing and behavior of effects              |

### Vue and composables

| Publication                                                                                                 | Use              | Topic considered                                                                 |
| ----------------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------- |
| [Vue — Computed Properties](https://vuejs.org/guide/essentials/computed)                                    | #33              | Computed purity and derived state                                                |
| [Vue — Watchers](https://vuejs.org/guide/essentials/watchers)                                               | #33              | Async dependency tracking, cleanup, deep watchers, asynchronous watcher creation |
| [Vue — Component Props](https://vuejs.org/guide/components/props)                                           | #33              | One-way ownership, prop mutation and reactive destructuring caveats              |
| [Vue — Performance Best Practices](https://vuejs.org/guide/best-practices/performance)                      | #33              | Deep-reactivity overhead, stable props, virtualized lists                        |
| [Vue — Essential Style Guide](https://vuejs.org/style-guide/rules-essential.html)                           | #33 + discussion | Stable keyed v-for; v-if with v-for discussed but not promoted                   |
| [Vue — List Rendering](https://vuejs.org/guide/essentials/list)                                             | #33              | Maintaining list item identity with key                                          |
| [Vue — Composables](https://vuejs.org/guide/reusability/composables)                                        | #33              | Return refs instead of losing reactivity through destructuring                   |
| [Vue — Security Best Practices](https://vuejs.org/guide/best-practices/security)                            | #33              | Untrusted executable Vue templates                                               |
| [Michael Thiessen — Bulletproof Watchers in Vue](https://michaelnthiessen.com/bulletproof-watchers-in-vue/) | #33              | Watcher invalidation and cleanup                                                 |
| [Anthony Fu — Composable Vue (VueDay 2021)](https://antfu.me/posts/composable-vue-vueday-2021)              | #33              | Composable design and reactive return values                                     |

### TanStack Query and server state

| Publication                                                                                                                     | Use            | Topic considered                                                |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------- |
| [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)                         | #33            | Cache keys must identify result-shaping inputs                  |
| [TanStack Query — Initial Query Data](https://tanstack.com/query/latest/docs/framework/react/guides/initial-query-data)         | #33            | Authoritative seed data versus placeholders                     |
| [TanStack Query — Placeholder Query Data](https://tanstack.com/query/latest/docs/framework/react/guides/placeholder-query-data) | #33            | Placeholder content is not authoritative cache data             |
| [TanStack Query — Optimistic Updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)         | #33            | Concurrent optimistic writes and invalidation                   |
| [TanStack Query — Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)     | #33            | Tracked query-result properties; existing lint-covered patterns |
| [TkDodo — React Query FAQs](https://tkdodo.eu/blog/react-query-fa-qs)                                                           | #33            | Cache identity and query-key contracts                          |
| [TkDodo — Placeholder and Initial Data in React Query](https://tkdodo.eu/blog/placeholder-and-initial-data-in-react-query)      | #33            | Cache semantics of preview data                                 |
| [TkDodo — Status Checks in React Query](https://tkdodo.eu/status-checks-in-react-query)                                         | #33            | Background error with usable cached data                        |
| [TkDodo — React Query Error Handling](https://tkdodo.eu/blog/react-query-error-handling)                                        | #33            | Error presentation choices                                      |
| [TkDodo — Concurrent Optimistic Updates in React Query](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query)    | #33            | Mutation/refetch interleavings                                  |
| [TkDodo — React Query and Forms](https://tkdodo.eu/react-query-and-forms)                                                       | Discussed only | Editable drafts versus synchronized server state                |

### Next.js, Vercel and server rendering

| Publication                                                                                                                                                    | Use            | Topic considered                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Lee Robinson / Vercel — Common Mistakes with the Next.js App Router](https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them) | #33            | Client boundaries, self-HTTP calls, redirection and historical caching defaults                                  |
| [Next.js — Fetching Data](https://nextjs.org/docs/app/getting-started/fetching-data)                                                                           | #33            | Server Component data access and parallel requests                                                               |
| [Next.js Learn — Fetching Data](https://nextjs.org/learn/dashboard-app/fetching-data)                                                                          | #33            | Sequential versus parallel fetch waterfalls                                                                      |
| [Next.js — Revalidating](https://nextjs.org/docs/app/getting-started/revalidating)                                                                             | #33            | Cached data after mutations                                                                                      |
| [Next.js — updateTag API](https://nextjs.org/docs/app/api-reference/functions/updateTag)                                                                       | #33            | Version-dependent read-your-writes cache behavior                                                                |
| [Next.js — redirect API](https://nextjs.org/docs/app/api-reference/functions/redirect)                                                                         | #33            | Redirect control signal and try/catch behavior                                                                   |
| [Next.js — unstable_rethrow API](https://nextjs.org/docs/app/api-reference/functions/unstable_rethrow)                                                         | #33            | Re-throwing framework control exceptions                                                                         |
| [Next.js — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)                                             | #33            | Overbroad use client boundaries                                                                                  |
| [Next.js — React Hydration Error](https://nextjs.org/docs/messages/react-hydration-error)                                                                      | #33            | Server/initial-client markup divergence                                                                          |
| [Next.js — Data Security](https://nextjs.org/docs/app/guides/data-security)                                                                                    | Discussed only | Server Component data exposure and Server Action authorization; possible enrichment of existing security signals |
| [Airbnb Tech — Improving Performance with HTTP Streaming](https://airbnb.tech/web/improving-performance-with-http-streaming/)                                  | #33            | Buffered SSR and early resource discovery                                                                        |

### CSS, browser performance and published company engineering cases

| Publication                                                                                                                                                                                    | Use | Topic considered                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --------------------------------------------------- |
| [Josh W. Comeau — What the Heck, z-index?](https://www.joshwcomeau.com/css/stacking-contexts/)                                                                                                 | #33 | Nested stacking contexts and overlays               |
| [web.dev — Avoid Large, Complex Layouts and Layout Thrashing](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing)                                                       | #33 | Forced synchronous browser layout                   |
| [web.dev — Optimize Largest Contentful Paint](https://web.dev/articles/optimize-lcp)                                                                                                           | #33 | Late discovery of critical visual resources         |
| [web.dev — Optimize Cumulative Layout Shift](https://web.dev/articles/optimize-cls)                                                                                                            | #33 | Unreserved layout shifts                            |
| [Meta Engineering — Tech Stack Rebuild for a New Facebook.com](https://engineering.fb.com/2020/05/08/web/facebook-redesign/)                                                                   | #33 | Resource loading tiers and early discovery          |
| [Meta Engineering — MemLab: JavaScript Memory Leaks](https://engineering.fb.com/2022/09/12/open-source/memlab/)                                                                                | #33 | Detached DOM and retained UI graphs                 |
| [GitHub Engineering — Improving Site Performance by Shipping More CSS](https://github.blog/engineering/architecture-optimization/improving-site-performance-by-shipping-more-css/)             | #33 | Measured runtime CSS generation cost                |
| [GitHub Engineering — Rendering Huge Pull Requests in the GitHub Copilot App](https://github.blog/engineering/user-experience/rendering-huge-pull-requests-in-the-github-copilot-app/)         | #33 | Dynamic-height virtualization and scroll continuity |
| [Adrian Roselli — CSS-only Widgets Are Inaccessible](https://adrianroselli.com/2023/03/css-only-widgets-are-inaccessible.html)                                                                 | #33 | Accessible semantics and keyboard behaviors         |
| [GitHub Engineering — Accessible Sortable List / Drag-and-Drop](https://github.blog/engineering/exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop/)               | #33 | Non-pointer reordering                              |
| [GitHub Engineering — Alt Text Passes Automated Checks, But Is It Good?](https://github.blog/engineering/user-experience/your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good/) | #33 | Contextually useful alternative text                |
| [GitHub Engineering — Design System Annotations, Part 1](https://github.blog/engineering/user-experience/design-system-annotations-part-1-how-accessibility-gets-left-out-of-components/)      | #33 | Accessibility lost during page-level composition    |

### Browser lifecycle, BFCache, service workers and data durability

| Publication                                                                                                                         | Use              | Topic considered                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------- |
| [Philip Walton — Page Lifecycle API (Chrome for Developers)](https://developer.chrome.com/docs/web-platform/page-lifecycle-api)     | #35              | Shutdown events cannot guarantee durable persistence                                        |
| [web.dev — Back/Forward Cache](https://web.dev/articles/bfcache)                                                                    | #35 + discussion | Frozen/restored page state, resources and lifecycle correctness                             |
| [Jake Archibald — The Service Worker Lifecycle](https://web.dev/articles/service-worker-lifecycle)                                  | #35              | Old/new worker-client version coexistence                                                   |
| [web.dev — Updating PWAs](https://web.dev/learn/pwa/update)                                                                         | #35              | Activation, skipWaiting, client update coordination                                         |
| [web.dev — Service Worker Mindset](https://web.dev/articles/service-worker-mindset)                                                 | Discussed only   | Versioned caches and resilient offline behavior                                             |
| [web.dev — Web Vitals Field Measurement Best Practices](https://web.dev/articles/vitals-field-measurement-best-practices)           | Discussed only   | Lifecycle and field measurement implications                                                |
| [Chrome for Developers — BFCache NotRestoredReasons API](https://developer.chrome.com/docs/web-platform/bfcache-notrestoredreasons) | Discussed only   | Diagnosing BFCache ineligibility rather than recording a bug pattern as a standalone signal |

## Editorial notes and non-promoted browser examples

The later discussion narrowed the definition of a useful Iron Bro signal to **a questionable engineering decision in code**, not every observable browser, framework or API defect.

- A BFCache restore showing stale information is a possible consequence of an unclear freshness/authorization contract; it is **not automatically a standalone code-quality signal**.
- A Service Worker update breaking an open tab is evidence to investigate the **runtime compatibility contract**, not a blanket ban on `skipWaiting()`.
- A browser that drops an `unload` event illustrates the risk of **shutdown-only persistence**, not a universal rule to avoid every lifecycle callback.
- A pair of mutually exclusive React status booleans is an example under **TY-006 — Invalid States Representable**, not a new framework-specific pattern.
- Simple API misuse such as swallowing Next.js `redirect()` may be a narrower bug pattern even if retained in an earlier draft catalog. Its inclusion in the bibliography is **not** an endorsement of separate signal granularity.
- The links here intentionally include some proposals we decided _not_ to implement because their engineering-decision boundary was too broad or overlapped existing signals.

**Counts:** 7 topical groups, 74 distinct linked publications/guide pages. This is a snapshot of material traceable to the conversation and both PRs; newer sources should be added rather than silently replacing historically reviewed links.

## Related pull requests

- [PR #33 — Frontend signals](https://github.com/KiT-Maverik/iron-bro/pull/33) — framework-specific sources and web performance/accessibility case studies; created in this conversation, currently a separate draft.
- [PR #35 — Engineering signals: durability and runtime compatibility](https://github.com/KiT-Maverik/iron-bro/pull/35) — broad engineering-decision signals and the TY-006 enrichment; this bibliography is maintained here.
