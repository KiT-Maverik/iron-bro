# Iron Bro — conversation knowledge catalog

**178 proposed engineering anti-patterns** collected from the Iron Bro planning discussions. This repository currently stores **knowledge only**; no review engine or application has been implemented.

**These are review signals, not universal prohibitions.** A practice that resembles an anti-pattern may be a conscious project-specific trade-off. Iron Bro should point to what deserves investigation, explain the potential risk and exceptions, and leave the decision to fix or retain it to the user.

- Source files: [antipatterns/](antipatterns/)
- Human-readable authoring rules: [antipatterns/KNOWLEDGE-CONTRACT.md](antipatterns/KNOWLEDGE-CONTRACT.md)
- Project ideas and decisions, separate from individual anti-patterns: [PROJECT-NOTES.md](PROJECT-NOTES.md)
- Future website/API ideas (one file per idea, not approved tasks): [To-Dos/](To-Dos/)

Every file has a stable category-scoped ID and a legacy `AP-xxx` identifier. Proposals are **not automatically proven**; `source` is `human` for user-raised or user-confirmed real-experience patterns and `ai` for other assistant proposals; `basis` records observed/theoretical support separately and is not independent validation.

Each record retains a compact summary and only the explanatory sections that add distinct value. Do not repeat summary or problem text to satisfy a template. Richer examples and legitimate exceptions are preferable to boilerplate.
