---
id: RI-SE-003
name: 'Production Credentials Packaged with Deployable Application Artifacts'
summary: 'Environment-specific production secrets are distributed with code or installation bundles that are routinely copied, backed up or shared.'
source: ai
basis: literature-derived
categories: ['security', 'tooling', 'cloud']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 12, §12.2 (Configured Passwords); Ch. 14, §14.2 (Configuration Files)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Production Credentials Packaged with Deployable Application Artifacts

## Problem

Credentials, tokens or private keys are embedded in application installation trees, release archives, container images, support packages or readable environment-specific files that can be copied as ordinary build artifacts. Legitimate operational diagnostics, restoration or promotion of the package may then expose production credentials to unintended recipients.

## Consequences

- Support bundles, replicated images or rollback archives can distribute live credentials and enlarge the access surface well beyond intended operators.
- Secret rotation, environment separation and incident response become harder when the secret is coupled to an immutable artifact.

## Detection

- Inspect build/release packaging, container layers, support-bundle scripts, deployment manifests, secret mounts and access permissions; identify whether **actual** production values (not placeholders) are copied into broadly accessible artifacts.
- Check secret delivery at runtime, access controls and whether logs, backups or diagnostics include the same configuration files. Do not infer a secret is compromised solely because an application _uses_ one or a private secret mount lives under the application filesystem.
- Separate this risk from SE-008 (secrets committed to version control): credentials can be absent from Git yet leak through release/support bundles.

## Remediation

- Keep secrets outside ordinary artifacts; inject via a restricted runtime secret store/mount or equivalent platform facility, protect backup/diagnostic collection and ensure appropriate permissions.
- Remove credentials from distributable images/archives and rotate any values confirmed exposed, while preserving authorized restoration and startup behavior.

## Exceptions

- Trusted encrypted distribution with controlled recipients and keys can be a deliberate deployment design; decide based on effective access, auditability and threat model.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 12, §12.2 (Configured Passwords); Ch. 14, §14.2 (Configuration Files)](https://openlibrary.org/books/OL8592978M/Release_It%21)
