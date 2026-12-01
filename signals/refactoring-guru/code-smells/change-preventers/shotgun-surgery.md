---
id: RG-CS-012
name: "Shotgun Surgery"
summary: "One policy change requires coordinated small edits in many otherwise independent classes or modules."
source: ai
categories: ["architecture","code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Shotgun Surgery"
    link: https://refactoring.guru/smells/shotgun-surgery
reporter: null
---

# Shotgun Surgery

## Problem
A single responsibility or business rule is scattered across owners, sometimes after overly aggressive splitting of a once-cohesive class. A discount-rule change that requires hand-editing validation, calculations and responses across many modules is more indicative than one deployment that legitimately updates several independent interfaces. This is the inverse of **Divergent Change**.

## Consequences
A required edit can be overlooked, causing inconsistent decisions across execution paths. Regression tests and reviews become diffuse, and a small policy change demands understanding many unrelated modules.

## Detection
Select one concrete rule or representative change and follow its implementation through callers, branches and commits. Confirm that multiple edits encode the *same fact or policy* rather than independent integration obligations. Check whether a canonical owner or generated source already exists. If the real defect is several manual copies of one contract, also consider **AR-015**, but report the root cause once.

## Remediation
Move related behavior via **Move Method** and shared state via **Move Field** to the most appropriate owner, or extract a new focused owner when none exists. If former classes become empty delegates, **Inline Class** may remove them. A canonical contract plus generated derivatives may be better for repeated representations. Establish representative before/after behavior and test all affected call paths.

## Exceptions
Security reviews, public API migrations and independent deployment boundaries can legitimately require coordinated changes. Centralizing every edit may create unwanted coupling or a single oversized module.
