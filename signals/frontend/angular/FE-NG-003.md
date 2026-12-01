---
id: FE-NG-003
name: "Angular Template Performs Repeated Expensive Work"
summary: "A template binding repeatedly invokes expensive calculation during change detection and creates a demonstrated performance problem."
source: ai
categories: ["frontend", "code-quality"]
languages: ["javascript", "typescript"]
frameworks: ["angular"]
supportingPublications:
  - title: "Angular — Slow computations"
    link: https://angular.dev/best-practices/slow-computations
reporter: null
---

# Angular Template Performs Repeated Expensive Work

## Problem
A template calls a method, getter or expression that sorts large collections, parses substantial data, builds complex objects or performs otherwise costly work whenever its binding is evaluated. Angular may evaluate template expressions repeatedly during change detection, even if the inputs are unchanged.

## Consequences
Input responsiveness and frame rate deteriorate; rendering unrelated updates incurs repeated CPU work. Allocating new objects may also defeat downstream reference-stability optimizations.

## Detection
Profile the affected view under representative data and user interactions using Angular/browser profiling. Find expensive functions or allocation-heavy operations in interpolations, bindings and repeated rows. Confirm repeated calls are costly and that their inputs often remain unchanged. Do not report a trivial getter or pure cheap expression because it is called from a template.

## Remediation
Move pure derived work to an appropriate `computed()` signal or other cache with correct dependency invalidation, precompute stable view-model data, or move necessary heavy processing away from hot rendering paths. Benchmark the change; avoid introducing state duplication solely to cache cheap expressions.

## Exceptions
Small cheap bindings are conventional and often clearer inline. An infrequently rendered template or genuinely changing inputs may not benefit from caching. Measurements and correctness of invalidation govern the choice.
