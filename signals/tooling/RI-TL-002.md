---
id: RI-TL-002
name: 'Deployment or Restore Overwrites Live Environment Configuration'
summary: 'A release, rollback or restore replaces current environment settings because mutable production configuration shares a lifecycle with installation files.'
source: ai
basis: literature-derived
categories: ['tooling', 'reliability', 'cloud']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 14, §14.2 (Configuration Files)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Deployment or Restore Overwrites Live Environment Configuration

## Problem

Live environment-specific settings are stored inside installation/release directories or restored indiscriminately from a stale artifact. Deploying a new build, copying an install tree or restoring a backup can overwrite current network routes, addresses, feature toggles or security settings.

## Consequences

- A harmless code deployment changes production behavior or reconnects a service to an outdated backend.
- Restoration can silently roll back sensitive policies and operational changes even when the application binaries are correct.

## Detection

- Trace write/replace behavior for deploy scripts, container image filesystems, configuration overlays, secret mounts, backups and rollback commands.
- Find which values are intended to survive a binary upgrade, and reproduce a safe staged deploy/restore with changed environment configuration to observe whether current settings persist.
- Do not flag immutable configuration-as-code simply because it ships with a release: versioned desired-state config updated intentionally and atomically can be the correct deployment model.

## Remediation

- Treat binaries and environment-specific mutable configuration as independently managed concerns, or deploy both through explicit versioned, validated desired-state releases.
- Ensure restore/rollback replays approved live config policies deliberately, rather than copying old trees without reconciliation; add an integration test for persistence across upgrade and rollback.

## Exceptions

- Fully immutable infrastructure with audited, versioned configuration updates may intentionally replace all settings during deployment; the risk exists when the replacement is unintended relative to ownership and rollback policy.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 14, §14.2 (Configuration Files)](https://openlibrary.org/books/OL8592978M/Release_It%21)
