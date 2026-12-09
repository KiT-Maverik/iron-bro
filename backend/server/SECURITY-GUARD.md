# Security-report disclosure boundary

A report is scoped to a genuine owner-issued delivery; no human reporter profile, legal name, LinkedIn ID or Hall of Fame consent participates in authorization.

SEC signals are identified from trusted database category rows. A fully withheld SEC result is permissible without a security grant, provided it includes no result notes; ordinary withheld fields in unrelated context/feedback still follow the separate warning/restriction flow. The old identity-dependent SEC gate was removed by this PR. **Do not deploy #234 alone**: companion #238 must wire the replacement category-based authorization before the integration PR ships. The verified human owner and signed scope infrastructure remain available for #238.

Never log/report the JWT, verification code or human email. Cross-owner, expired, malformed, forged, wrong-request or unauthorized signal IDs are rejected. The category-based reporting decision, including blocking behavior, will be supplied by #238. Only nonblocked checks can be partially accepted. A future companion change (#238) may refine category-specific reporting safeguards without adding personal identity gates.

Email OTP claim and security step-up remain linked to the private `meatbags` owner through `ironbros`, never to public signal attribution. For migration and cutover instructions see `docs/identity-cleanup.md`.
