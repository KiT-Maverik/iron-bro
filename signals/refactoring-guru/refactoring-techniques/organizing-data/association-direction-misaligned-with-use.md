---
id: RG-RT-009
name: "Association Direction Misaligned with Usage"
summary: "Object relationships use an unnecessary or missing navigation direction relative to real consumers."
source: ai
categories: ["architecture"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Change Unidirectional Association to Bidirectional"
    link: https://refactoring.guru/change-unidirectional-association-to-bidirectional
  - title: "Refactoring.Guru — Change Bidirectional Association to Unidirectional"
    link: https://refactoring.guru/change-bidirectional-association-to-unidirectional
reporter: null
---

# Association Direction Misaligned with Usage

## Problem
A frequent reverse lookup is repeatedly reconstructed at material cost, or a bidirectional association is maintained despite callers using only one direction.

## Consequences
Missing navigation causes duplicate scans; redundant reverse links add synchronization and ownership complexity.

## Detection
Trace actual lookup paths and update operations; measure repeated reverse lookups and verify whether both directions need persistent consistency.

## Remediation
Where both directions are truly required, add a coordinated reverse relationship with a single update mechanism; otherwise remove the unused reverse reference and derive lookups only when needed.

## Exceptions
ORMs, graph models, caches or read models may manage relationships differently; avoid persistent cycles without a demonstrated need.
