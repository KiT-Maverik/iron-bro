# Bibliography and source annotations — SBD-SE-006

- Original: `signals/security/SBD-SE-006.md`, source ID `SBD-SE-006`
- Historical basis: `literature-derived`, a literature-derived review heuristic, not evidence of a verified deployment issue
- Source book: `secure-by-design`, with chapter/section detail retained in the immutable Markdown source

No attribution to a user account or reporter is implied by the cited author. These historical notes are outside the canonical published seed schema.

## Catalog overlap

SE-013 addresses an internal entity's unauthorized fields in a response; SE-014 addresses access to protected objects; SE-023 concerns unnecessary sensitive data in broad event payloads. Prefer those narrower records when the sensitive data was already classified and the only problem is its direct disclosure. Use this signal when **the join itself creates the protected information** and its access semantics are missing.
