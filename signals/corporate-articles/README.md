# Corporate article-derived review signals

**[Complete bibliography: all reviewed articles and talks](PUBLICATIONS.md)** — consolidated links from this conversation, grouped by whether they produced new signals, enriched existing ones, or were research-only.

These are context-sensitive engineering **review candidates**, not automatic violations or claims that a named company shipped a defect. They are grouped by **research origin** as requested; the `categories` facets express technical applicability.

Each article-backed record also includes structured YAML `supportingPublications` references and `reporter: null` when no discoverer has consented to attribution. Editorial author/employer notes in the body are **not** substitutes for the reporter's consent. Technical review categories use the canonical database enum rather than folder names such as `corporate-articles`.

The source metadata at the end of each signal has four separate meanings:

- **Supporting publication:** direct reference to the article or primary talk.
- **Article author works at:** verified employer when available; historical affiliations are labeled, never silently treated as present employment.
- **Incident context:** where the author says the example occurred; a personal project is not an employer incident.
- **Company-incident evidence:** whether the source actually identifies an organization as the project owner.

Do not turn employer affiliation alone into a database finding attributed to that company. An independently published anecdote supports a candidate signal but does not constitute a report from, confirmation by, or endorsement of that company.

Specific references:

- [Stephen Toub, Microsoft dotnet/runtime](https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/)
- [Andrew Connell, personal-site incidents](https://www.andrewconnell.com/articles/ai-coding-agent-mistakes-lessons-learned/)
- [Joshua Levy, spec-driven coding](https://github.com/jlevy/speculate/blob/main/about/lessons_in_spec_coding.md)
- [Keiji Kanazawa, personal research assistant talk](https://www.youtube.com/watch?v=6TjFjHPjVH0) ([third-party detailed recap](https://aietalks.com/talks/i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code))

Use the standard [catalog knowledge contract](../KNOWLEDGE-CONTRACT.md): investigate scope, evidence, effects and exceptions before raising a finding. When broad and narrow signals match the same defect, avoid duplicate findings.

## Additional corporate publications researched

- [Sam Saccone and Madhuri Garikapati (Google) — Agent Distraction](https://developers.googleblog.com/agent-distraction/) — observed bug-reference detours; not every comment is a defect
- [Max Leiter (Vercel) — How we made v0 an effective coding agent](https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent) — invalid exports, provider requirements and dependency manifests in generated apps
- [Matteo Vaccari (Thoughtworks Italia) — Tests as data](https://martinfowler.com/articles/tests-as-data.html) — tests changed with implementation, reported developer concerns
- [Carol Liang and Kevin Ho (Stripe) — Can AI agents build real Stripe integrations?](https://stripe.com/blog/can-ai-agents-build-real-stripe-integrations) — benchmark observations; not Stripe production defects
- [Birgitta Böckeler (Thoughtworks) — The role of developer skills in agentic coding](https://martinfowler.com/articles/exploring-gen-ai/13-role-of-developer-skills.html) — first-person observations, employer repository not identified
- [Engineering at Meta — secure-by-default mobile frameworks](https://engineering.fb.com/2025/12/15/android/how-ai-transforming-secure-by-default-mobile-frameworks-adoption/) — intent threat example and AI-assisted migration; no demonstrated shipped leak
- [Engineering at Meta — The Thin Orchestrator](https://engineering.fb.com/2026/10/19/ml-applications/thin-orchestrator-ai-agent-architecture/) — internal agent cross-domain context contamination
- [Timo Reimann (Cloudflare) — enforcing engineering standards](https://blog.cloudflare.com/engineering-standards-enforcement/) — examples of organizational MUST policy; not necessarily observed violations
- [Napalys Klicius (GitHub) — Better tools made Copilot code review worse](https://github.blog/ai-and-ml/github-copilot/better-tools-made-copilot-code-review-worse-heres-how-we-actually-improved-it/) — benchmarked review agent search behavior

The 34 entries include 9 additions in CA-012–CA-020, 9 additions in CA-021–CA-029 and 5 additions in CA-030–CA-034. Where a source describes an engineering rule or benchmark rather than a confirmed incident, the corresponding document labels that provenance instead of inventing a company finding.

## Third batch: verified engineering sources (CA-021–CA-029)

- [Roberto Perez Alcolea (Netflix) — API blast radius / Quasar](https://netflixtechblog.com/beyond-api-compatibility-building-a-tool-to-measure-the-blast-radius-of-library-changes-9474f2fd4f90) — API removal risk and incomplete consumer indexes; numerical example illustrative
- [Devon Edwards Joseph (Spotify) — Honk dataset migrations](https://engineering.atspotify.com/2026/4/background-coding-agents-dataset-migrations-honk-part-4) — actual agent mapping mistakes in migration work; no implied shipped defect rate
- [Engineering at Meta — undocumented pipeline contracts](https://engineering.fb.com/2026/04/06/developer-tools/how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines/) — serialized identifier stability and intermediate field references
- [Spotify Engineering — Honk feedback loops](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3) — scope creep and attempts to disable flaky tests
- [Pavlina Mitsou and Jonathan Warburton (Spotify) — data assistant context](https://engineering.atspotify.com/2026/06/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant) — semantic rather than purely syntactic dataset selection
- [Denis Shiryaev (JetBrains Blog) — rtk command rewriting](https://blog.jetbrains.com/ai/2026/07/rtk-claude-code-token-savings/) — benchmark evidence of broken compound `find` rewriting; not a production incident
- [Meta Forum engineering authors — AI-native Forum](https://engineering.fb.com/2026/10/15/ml-applications/how-meta-built-forum-ai-native-engineering/) — edits on wrong target view in Meta's development flow
- [Mark Breitenbach and Ishan Mishra (Dropbox) — security design-to-code](https://dropbox.tech/security/dropbox-mcp-dash-design-code-security) — documented traceability gap, **not proof of missing mitigations**

Additional enriching sources: [MuleSoft/Salesforce enforcement-bypass](https://engineering.salesforce.com/how-mulesoft-is-raising-the-trust-bar-for-ai-generated-code/), [Salesforce ROAM QA evidence](https://engineering.salesforce.com/how-an-ai-agent-cut-production-change-reviews-from-24-hours-to-12-seconds/), and [JetBrains agent edit diagnostics](https://blog.jetbrains.com/ai/2025/11/building-ai-agents-in-kotlin-part-1-a-minimal-coding-agent/). All are examples for review conditions, not authority to automatically attribute a production defect to a company.

## Fourth batch: trust boundaries, test adjudication and high-risk generated files (CA-030–CA-034)

- [Daniel Abeles and Abisheik Magesh (GitLab Threat Research Group) — Serena template injection / trust bypass](https://about.gitlab.com/blog/critical-rce-in-serena/) — **verified security defect in external Serena MCP**, not an issue in GitLab code; CA-030 and CA-031 distinguish unsafe config execution from incomplete trust-policy coverage and must not create duplicate findings for one root cause
- [Remi Vanhee (Shopify) — rebuilding the app](https://shopify.engineering/shopify-app-rebuild) — shared cross-platform state, actions and behavior requirements; preventive system rather than a disclosed divergence incident
- [Sreeja Thummala et al. (Meta) — Catching JiTTests](https://engineering.fb.com/2026/10/29/security/catching-bugs-before-they-land-jittestings-human-on-the-loop-approach-at-full-scale/) — documented weak generated failures and false-positive triage in an internal platform
- [Ryan Skidmore (Cloudflare) — orchestrating AI code review](https://blog.cloudflare.com/ai-code-review/) — explicit exception for generated DB migrations in filtering; prevention policy, not a demonstrated escaped migration

### Sources added to existing signals instead of creating duplicates

- [Daniel Ramos, Diego Marcilio and Nikhil Parasaram (Uber) — AutoClean feature-flag cleanup](https://www.uber.com/us/en/blog/ai-code-cleanup/) → AR-019 and TE-018
- [Daniel Begimher and Danny Cortegaca (AWS) — coding agent supply-chain risks](https://aws.amazon.com/blogs/security/balancing-speed-and-safety-a-control-framework-for-ai-coding-agents/) → DE-003
- [Charles Covey-Brandt (Airbnb) — Enzyme test migration](https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/) → CA-016

**Data-integrity note:** A corporate article can support a detector without confirming that a company shipped a defect. Preserve exact source roles (researcher, author, internal system, external vulnerability, proposed safety control) rather than automatically converting the writer's employer into a company finding.
