---
id: RG-CS-010
name: "Divergent Change"
summary: "One module repeatedly changes for unrelated business or technical reasons."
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
  - title: "Refactoring.Guru — Divergent Change"
    link: https://refactoring.guru/smells/divergent-change
reporter: null
---

# Divergent Change

## Problem
Independent policies share an implementation boundary.

## Consequences
Changes to one concern risk breaking others and ownership is unclear.

## Detection
Inspect responsibility boundaries and representative commits; distinguish unrelated change drivers from cohesive evolution.

## Remediation
Separate policies by reason to change and keep their interfaces explicit.

## Exceptions
A cohesive aggregate or integration boundary may intentionally coordinate multiple steps.
