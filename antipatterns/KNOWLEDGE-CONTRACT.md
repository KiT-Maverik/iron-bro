# Anti-pattern knowledge capture — authoring guide

**Purpose:** Preserve the engineering anti-patterns discussed in our conversation as plain Markdown. This is an editorial notebook, not a product schema, production finding database, API, or review workflow.

## File naming and canonical content

- Each file is `antipatterns/<primary-category>/<category-ID>.md`, for example `ci/CI-001.md`.
- Retain the original `legacyId: AP-xxx` to connect to the discussion catalog. Do not silently reassign IDs.
- `name` is the pattern title and `summary` a concise standalone explanation.
- Body sections capture **Description**, **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions**.
- `categories` and optional `applicability` facets (`languages`, `frameworks`, `runtimes`, `ecosystems`, `tooling`, `agentEnvironments`) support human sorting. Omit unknown facets; `agnostic` is an intentional assessment.
- `Detection` is **one field** covering the check and its criteria. Any legacy `detectionMethods` value is optional shorthand, not a separate required concept.

## Optional conversation attribution (only when traceable)

- `source: human | ai`: who originally *proposed* the candidate in the available discussion. This says nothing about validity.
- `basis: theoretical | real-world-observed | literature-derived`: what underpins the idea. This is **not** the same as who suggested it.
- When attribution is grounded, a **Conversation context** section explains the specific basis in plain language. These are paraphrases of discussion context, **not** independently checked incident reports.
- If the actual source or basis is unclear, **omit the fields**. Do not infer that everything found in an AI-authored list originated from AI, or that every human discussion was an observed production defect.
- `real-world-observed` here means the user described encountering the behavior; it does not imply independent measurement, publication or objective validation.
- For scholarly claims, add actual references later if and when researched. Do not invent evidence citations.

## Not currently part of the knowledge-capture goal

No `relatedPatterns` graph, editorial review decisions, scoring, rankings, analytics, review sessions, index JSON, or API requirements are needed to store the conversation. If those capabilities are built later, design them separately. Existing `status: candidate` is transitional metadata from earlier stages, **not** an endorsement.

Keep the descriptions actionable, with genuine exceptions. Reconsider apparent near-duplicates in a future editorial pass, without manufacturing relationships or renumbering files.
