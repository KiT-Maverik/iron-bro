---
id: RG-CS-016
name: "Dead Code"
summary: "Unused or unreachable implementation remains after its last supported execution or contractual consumer disappears."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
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
A variable, parameter, field, function, class, file or conditional branch is left behind after a feature is removed or logic changes. The key is absence of supported runtime or contract use, not age or lack of obvious local references. An unreachable conditional can also indicate a mistaken assumption rather than harmless residue.

## Consequences
Obsolete paths obscure available capabilities, leave unnecessary dependencies or misleading APIs, and may lead future developers or agents to extend discarded behavior. Dead branches can hide missing coverage or contradictions in control flow.

## Detection
Combine static reference search, reachability analysis and IDE diagnostics with an inventory of entrypoints, reflection, dynamic imports, configuration, public consumers and deployments. Prove that the symbol or branch has no supported user; a string reference or externally invoked export may escape static analysis. Distinguish **AR-012** (dead-code accumulation) and **AR-019** (incomplete migration cleanup), which focus on broader repository and migration consequences; do not file multiple findings for the same obsolete symbol.

## Remediation
Delete verified unused variables, methods, branches and files; apply **Remove Parameter** to a truly redundant argument. If an obsolete class remains in a hierarchy, **Inline Class** or **Collapse Hierarchy** can simplify it after confirming substitutability and clients. Remove associated tests only if they solely cover unsupported behavior, then run affected builds, entrypoint tests and compatibility checks. Preserve history in version control rather than commenting out old code.

## Exceptions
Plugin entrypoints, reflective consumers, external packages, rollout flags and backward-compatibility commitments may make locally unreferenced code live. If evidence is incomplete, describe the uncertainty rather than recommending deletion.
