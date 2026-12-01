---
id: RG-CS-013
name: "Comments"
summary: "Comments compensate for avoidably obscure implementation or contradict executable behavior."
source: ai
categories: ["documentation","code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Comments"
    link: https://refactoring.guru/smells/comments
reporter: null
---

# Comments

## Problem
Explanations restate mechanics or preserve outdated assumptions instead of clarifying intent.

## Consequences
Readers rely on misleading prose and maintenance requires redundant updates.

## Detection
Compare comments with behavior and determine whether naming, structure or explicit invariants would communicate the same information.

## Remediation
Improve code clarity and retain comments that explain rationale, constraints or external requirements.

## Exceptions
Legal notices, public API documentation, non-obvious rationale and safety constraints remain useful.
