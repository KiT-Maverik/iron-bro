---
id: RG-CS-016
name: "Dead Code"
summary: "Obsolete implementation remains reachable by no supported execution path or consumer."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Dead Code"
    link: https://refactoring.guru/smells/dead-code
reporter: null
---

# Dead Code

## Problem
Retired features, unused exports or unreachable branches persist after changes.

## Consequences
Review and maintenance effort increases and obsolete dependencies may remain.

## Detection
Check static references, entrypoints, dynamic loading, configuration, public contracts and supported deployments before concluding code is unused.

## Remediation
Remove confirmed obsolete code and associated references with regression checks.

## Exceptions
Public compatibility exports, feature flags and dynamic entrypoints may appear unused locally.
