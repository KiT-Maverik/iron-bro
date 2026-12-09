# Security-report disclosure boundary

A report is scoped to a genuine owner-issued delivery; no human reporter profile, legal name, LinkedIn ID or Hall of Fame consent participates in authorization.

SEC signals are identified from trusted database category rows. A fully withheld SEC result is permissible without a security grant, provided it includes no result notes; ordinary withheld fields in unrelated context/feedback still follow the separate warning/restriction flow. For a non-withheld SEC check, the verified owner must issue a signed grant for the exact requestId and signal IDs using the protected web step-up. This applies to every account, regardless of any personal information.

Never log/report the JWT, verification code or human email. Cross-owner, expired, malformed, forged, wrong-request or unauthorized signal IDs are rejected. The MCP report response returns `SECURITY_REPORTING_BLOCKED` with an actionable authorization path and the blocked signal IDs; the blocked findings are not persisted. Only nonblocked checks can be partially accepted. A future companion change (#238) may refine category-specific reporting safeguards without adding personal identity gates.

Email OTP claim and security step-up remain linked to the private `meatbags` owner through `ironbros`, never to public signal attribution. For migration and cutover instructions see `docs/identity-cleanup.md`.
