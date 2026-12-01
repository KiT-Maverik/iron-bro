# Corporate article-derived review signals

These are context-sensitive engineering **review candidates**, not automatic violations or claims that a named company shipped a defect. They are grouped by **research origin** as requested; the `categories` facets express technical applicability.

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

The 20 entries include 9 additions in CA-012–CA-020. Where a source describes an engineering rule or benchmark rather than a confirmed incident, the corresponding document labels that provenance instead of inventing a company finding.
