---
id: SQLA-021
name: 'Recoverable or Weakly Hashed User Password Storage'
summary: 'An application stores authentication passwords in a recoverable form or uses a verifier that does not adequately resist offline guessing.'
source: ai
basis: literature-derived
categories: ['security', 'database', 'backend']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 20 — Readable Passwords, pp. 222–233'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'OWASP Password Storage Cheat Sheet'
      link: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'
reporter: null
---

# Recoverable or Weakly Hashed User Password Storage

## Problem

A system responsible for password authentication stores plaintext, reversibly encrypted passwords, or fast general-purpose hashes instead of a purpose-built password verifier. Recovery workflows may retrieve and send the original password.

## Consequences

A database, backup or key compromise can reveal reusable credentials or permit high-rate offline guesses. Recovery paths that reveal original passwords expand exposure.

## Detection

Inspect account creation, login, password changes, reset flows, storage format and verifier library configuration. Use synthetic credentials, not production password extraction. Verify unique salts, appropriate algorithm and work factors, and whether any path can recover the original password. Check whether password verification is delegated to an identity provider. A column named password alone is not evidence.

## Remediation

Use a maintained adaptive password hashing library (prefer Argon2id, with scrypt or policy-appropriate PBKDF2 alternatives; bcrypt may be needed for legacy compatibility). Choose current OWASP-recommended parameters and tune against service capacity, use unique salts, upgrade old hashes on successful authentication or require resets, and use expiring single-use reset tokens rather than revealing passwords. Do not log raw credentials. When retaining legacy bcrypt, check its implementation-specific password byte limit (commonly 72 bytes) and avoid silent truncation; use a supported library rather than inventing a prehashing scheme. For FIPS-governed environments, verify whether a validated PBKDF2 implementation is required. Test login, upgrade and reset compatibility without collecting real passwords. The book's salted general-purpose hash example is historical, not current guidance.

## Exceptions

An application that delegates authentication and stores no user password verifier is not affected. A secret required for authenticating to an external service is a different credential-management problem, not justification for recoverable end-user login passwords. No exception for recoverable local authentication passwords.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 20 — Readable Passwords, pp. 222–233](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — modern security guidance supplementing the 2010 source.
