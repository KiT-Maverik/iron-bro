---
id: RI-TL-005
name: 'Release Execution Depends on Unique Manual Coordination'
summary: 'Routine deployments require many nonrepeatable operator steps and coordinated handoffs without a tested automated deployment procedure.'
source: ai
basis: literature-derived
categories: ['tooling', 'ci', 'reliability']
supportingPublications:
    - title: "Michael T. Nygard, Release It! (1st ed., 2007), Ch. 18, §18.4 (Releases Shouldn't Hurt: Deployments Cost Too Much; Zero Downtime Deployments)"
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Release Execution Depends on Unique Manual Coordination

## Problem

Each release is treated as a custom event with manually selected hosts, copied artifacts, ad hoc ordering and verbal coordination. Its high variance and manual burden make routine releases risky, costly and difficult to reproduce or roll back, even though the deployment actions are mechanically repeatable.

## Consequences

- Small changes require long change windows and can introduce preventable human error or extended downtime.
- Infrequent releases grow larger, increase uncertainty and discourage the normal feedback loop needed to improve the system.

## Detection

- Trace actual build-to-production deployment steps, scripts, orchestrator workflows, runbooks and required human handoffs. Identify repeated deterministic actions that are performed manually, and quantify mistakes, recovery delays or inconsistent sequencing.
- Check whether a controlled deployment pipeline with approvals already exists; approval gates for high-risk changes are not the defect.
- Distinguish RI-TL-004 (admin operations are GUI-only): this signal concerns **release choreography and reproducible orchestration** across components, regardless of whether a CLI exists.

**Repository-visible evidence gate:** Identify the actual release commands, manually repeated copy/selection steps, deployment runbook or PR workflow that requires independently coordinated deterministic actions. Specify one repeatable release variant and show where the same prerequisite is re-entered or manually checked, with a concrete failure/recovery risk. If release practice exists only in unshared conversations or external operations systems that the reviewer cannot inspect, classify the concern as **not assessable from repository evidence**; do not infer that automation is missing merely because no deployment YAML appears in one checkout. A human approval decision is distinct from repeatable release mechanics.

## Remediation

- Codify deterministic artifact promotion, environment validation, deployment sequencing, health gates and automated verification into a repeatable pipeline with explicit approval where warranted.
- Practice rollback/recovery and keep each release's changes, parameters and results traceable. Automate safe mechanics, not unsupervised high-impact authorizations.

## Exceptions

- Rare one-off migrations, emergency repairs and regulated releases may require manual review or bespoke steps. The issue is avoidable repeated operational fragility, not the presence of human decisions.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 18, §18.4 (Releases Shouldn't Hurt: Deployments Cost Too Much; Zero Downtime Deployments)](https://openlibrary.org/books/OL8592978M/Release_It%21)
