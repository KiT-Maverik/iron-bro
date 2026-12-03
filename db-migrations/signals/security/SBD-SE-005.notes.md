# Bibliography and source annotations — SBD-SE-005

- Original: `signals/security/SBD-SE-005.md`, source ID `SBD-SE-005`
- Historical basis: `literature-derived`, a literature-derived review heuristic, not evidence of a verified deployment issue
- Source book: `secure-by-design`, with chapter/section detail retained in the immutable Markdown source

No attribution to a user account or reporter is implied by the cited author. These historical notes are outside the canonical published seed schema.

## Catalog overlap

SE-004 addresses **sensitive information appearing in diagnostics**; this signal instead requires log-record or downstream-consumer integrity failure. SE-002 is the general input-validation boundary; use the specific log-sink signal only when a log-specific mechanism is independently demonstrable. Do not emit both for the same unchecked value without distinct defects.
