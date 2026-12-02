# Publications reviewed for corporate article signals

This is the **consolidated, deduplicated bibliography** for the Iron Bro corporate-article review discussion through **2026-12-01**, covering sources linked in the conversation and publications cited while building [PR #34](https://github.com/KiT-Maverik/iron-bro/pull/34).

- **Company / publication** is an author's described affiliation or the publisher, **not** proof that a defect occurred inside that company.
- **Catalog use** identifies article-derived signals (`CA-xxx`) or existing signals (`AR-`, `TE-`, etc.) enriched with a publication. “Explored” means discussed in the conversation but **not** added as evidence to a signal.
- Company findings should be recorded only when the source independently supports the incident's organization and scope. Some publications concern external projects (e.g. GitLab researchers investigating Serena), personal projects, controlled benchmarks, preventive controls or opinions rather than shipped production defects.
- Links are the source URLs as discussed/recorded; this index is not a claim that every article URL remains permanently accessible or has a verified current employer byline.
- When a source informs several signals, it appears **once** here. Full technical details, detection criteria and evidence caveats remain in the individual signal documents.

## A. Sources used for new CA-001–CA-034 signals (23)

| Company / publication | Author / speaker | Article or talk | Catalog use |
|---|---|---|---|
| Microsoft | Stephen Toub | [Ten Months with Copilot Coding Agent in dotnet/runtime](https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/) | CA-001, CA-007; TE-011, TE-013, AR-017 |
| AvePoint / personal site | Andrew Connell | [AI Coding Agent Mistakes: Lessons Learned](https://www.andrewconnell.com/articles/ai-coding-agent-mistakes-lessons-learned/) | CA-002–CA-006; CI-012, TE-017 |
| Independent / Holloway alumnus | Joshua Levy | [Lessons from 500K Lines of Spec-Driven Agent Coding](https://github.com/jlevy/speculate/blob/main/about/lessons_in_spec_coding.md) | CA-008; AR-006, AR-011, AR-015, TE-006, TY-007 |
| Microsoft / personal project | Keiji Kanazawa | [I Let Agents Refactor My Codebase for 3 Weeks. Then I Read the Code (talk)](https://www.youtube.com/watch?v=6TjFjHPjVH0) | CA-009–CA-011 |
| Google | Sam Saccone, Madhuri Garikapati | [Agent Distraction](https://developers.googleblog.com/agent-distraction/) | CA-012 |
| Vercel | Max Leiter | [How We Made v0 an Effective Coding Agent](https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent) | CA-013–CA-015 |
| Thoughtworks | Matteo Vaccari | [Tests as Data](https://martinfowler.com/articles/tests-as-data.html) | CA-016; TE-015 |
| Stripe | Carol Liang, Kevin Ho | [Can AI Agents Build Real Stripe Integrations?](https://stripe.com/blog/can-ai-agents-build-real-stripe-integrations) | CA-017 |
| Meta | Meta Engineering (byline unverified) | [How AI Is Transforming the Adoption of Secure-by-Default Mobile Frameworks](https://engineering.fb.com/2025/12/15/android/how-ai-transforming-secure-by-default-mobile-frameworks-adoption/) | CA-018 |
| Cloudflare | Timo Reimann | [How Cloudflare Enforces Engineering Standards Using AI](https://blog.cloudflare.com/engineering-standards-enforcement/) | CA-019; CX-005 |
| Thoughtworks | Birgitta Böckeler | [The Role of Developer Skills in Agentic Coding](https://martinfowler.com/articles/exploring-gen-ai/13-role-of-developer-skills.html) | CA-020; AR-008, TE-013 |
| Netflix | Roberto Perez Alcolea | [Beyond API Compatibility: Building a Tool to Measure the Blast Radius of Library Changes](https://netflixtechblog.com/beyond-api-compatibility-building-a-tool-to-measure-the-blast-radius-of-library-changes-9474f2fd4f90) | CA-021; AR-011 |
| Spotify | Devon Edwards Joseph | [Background Coding Agents: Dataset Migrations (Honk, Part 4)](https://engineering.atspotify.com/2026/4/background-coding-agents-dataset-migrations-honk-part-4) | CA-022 |
| Meta | Meta Engineering (byline unverified) | [How Meta Used AI to Map Tribal Knowledge in Large-Scale Data Pipelines](https://engineering.fb.com/2026/04/06/developer-tools/how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines/) | CA-023, CA-024 |
| Spotify | Spotify Engineering (byline unverified) | [Background Coding Agents: Predictable Results Through Strong Feedback Loops (Honk, Part 3)](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3) | CA-025; TE-018 |
| Spotify | Pavlina Mitsou, Jonathan Warburton | [Encoding Your Domain Expert: The Context Layer Behind Spotify's Data Assistant](https://engineering.atspotify.com/2026/06/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant) | CA-026 |
| JetBrains | Denis Shiryaev | [Does rtk Really Cut Agent Tokens? We Tested It](https://blog.jetbrains.com/ai/2026/07/rtk-claude-code-token-savings/) | CA-027 |
| Meta | Shengbo Guo et al. | [How Meta Built Forum With AI-Native Engineering](https://engineering.fb.com/2026/10/15/ml-applications/how-meta-built-forum-ai-native-engineering/) | CA-028 |
| Dropbox | Mark Breitenbach, Ishan Mishra | [Closing the Design-to-Code Security Gap](https://dropbox.tech/security/dropbox-mcp-dash-design-code-security) | CA-029; DO-003 |
| GitLab researchers / Serena (third-party) | Daniel Abeles, Abisheik Magesh | [Critical Remote Code Execution in Serena, a Popular MCP Coding Agent](https://about.gitlab.com/blog/critical-rce-in-serena/) | CA-030, CA-031 |
| Shopify | Remi Vanhee | [How We Rebuilt the Shopify App in 12 Weeks](https://shopify.engineering/shopify-app-rebuild) | CA-032 |
| Meta | Sreeja Thummala et al. | [Catching Bugs Before They Land: JiTTesting's Human-on-the-Loop Approach](https://engineering.fb.com/2026/10/29/security/catching-bugs-before-they-land-jittestings-human-on-the-loop-approach-at-full-scale/) | CA-033 |
| Cloudflare | Ryan Skidmore | [Orchestrating AI Code Review at Scale](https://blog.cloudflare.com/ai-code-review/) | CA-034 |

## B. Additional sources used to enrich existing signals or corroborate CA findings (10)

| Company / publication | Author / speaker | Article or talk | Catalog use |
|---|---|---|---|
| Secondary recap / speaker Microsoft | AIE Talks (third-party recap of Keiji Kanazawa) | [I Let Agents Refactor My Codebase for 3 Weeks — Detailed Recap](https://aietalks.com/talks/i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code) | Additional context for CA-009–CA-011; not an original transcript |
| Google AI publication | Patrick Kelly | [How Context Drift Impacts Your AI Agents](https://dev.to/googleai/how-context-drift-impacts-your-ai-agents-1iph) | AR-011, CX-005 |
| Meta | Meta Engineering | [The Thin Orchestrator: AI Agent Architecture](https://engineering.fb.com/2026/10/19/ml-applications/thin-orchestrator-ai-agent-architecture/) | CX-002, AR-006 |
| GitHub | Napalys Klicius | [Better Tools Made Copilot Code Review Worse. Here's How We Actually Improved It](https://github.blog/ai-and-ml/github-copilot/better-tools-made-copilot-code-review-worse-heres-how-we-actually-improved-it/) | CX-008 |
| Salesforce / MuleSoft | Melissa Cazalet (interview subject) | [How MuleSoft Is Raising the Trust Bar for AI-Generated Code](https://engineering.salesforce.com/how-mulesoft-is-raising-the-trust-bar-for-ai-generated-code/) | TY-011 |
| Salesforce | Kamalnath Devarakonda (interview subject) | [How an AI Agent Cut Production Change Reviews from 24 Hours to 12 Seconds](https://engineering.salesforce.com/how-an-ai-agent-cut-production-change-reviews-from-24-hours-to-12-seconds/) | TE-005, SE-007 |
| JetBrains | Fatimazahra El Akkary | [Building AI Agents in Kotlin, Part 1: A Minimal Coding Agent](https://blog.jetbrains.com/ai/2025/11/building-ai-agents-in-kotlin-part-1-a-minimal-coding-agent/) | TL-008, AR-008 |
| Uber | Daniel Ramos, Diego Marcilio, Nikhil Parasaram | [Using AI to Delete Code: Agentic Tech Debt Cleanup at Uber](https://www.uber.com/us/en/blog/ai-code-cleanup/) | AR-019, TE-018 |
| AWS | Daniel Begimher, Danny Cortegaca | [Balancing Speed and Safety: A Control Framework for AI Coding Agents](https://aws.amazon.com/blogs/security/balancing-speed-and-safety-a-control-framework-for-ai-coding-agents/) | DE-003 |
| Airbnb | Charles Covey-Brandt | [Accelerating Large-Scale Test Migration with LLMs](https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/) | CA-016 |

## C. Reviewed or discussed; not yet added as a supporting publication (7)

| Company / publication | Author / speaker | Article or talk | Catalog use |
|---|---|---|---|
| Spotify | Tyson Singer | [AI Changed How Spotify Builds — What We Learned and Fixed About Quality at Higher Velocity](https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity) | Discussed as quality/validation context; article does not establish direct AI causation for its incidents |
| Google | Karl Weinmeister | [Catch Go Bugs That Fuzzing Misses with Gemini and a Constraint Solver](https://developers.googleblog.com/catch-go-bugs-that-fuzzing-misses-with-gemini-and-a-constraint-solver/) | Explored; not yet added as independent signal |
| JetBrains | Sasha Ivanova | [Performance Profiling Agent in Rider / Your AI Agent Keeps Missing the Real Bottleneck](https://blog.jetbrains.com/dotnet/2026/06/25/performance-profiling-agent-skill-in-rider/) | Explored as performance-diagnostics corroboration; not yet added |
| LinkedIn | Min Chen et al. | [High-Signal AI Code Review That Adapts to Your Codebase at Scale](https://www.linkedin.com/blog/engineering/ai/high-signal-ai-code-review-that-adapts-to-your-codebase-at-scale) | Explored for review-finding deduplication and freshness; no dedicated source addition |
| AWS | Owen Hawkins, Trevor Schiavone, Chris Williams | [Building a Gated Review Pipeline for AI Coding Agents on AWS](https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/) | Explored as independent support for CA-001; not yet appended to signal |
| Netflix | Praneeth Yenugutala et al. | [Making Failure Diagnosis Reliable with Pensive AI](https://netflixtechblog.com/making-failure-diagnosis-reliable-with-pensive-ai-6b0811a1c015) | Explored for diagnostic evidence and source-linked log lines; not yet appended |
| GitHub / Microsoft | Ashley Wolf, Gregg Cochran | [Maintainers Don't Need More AI Bug Reports. They Need Fixes.](https://github.blog/open-source/maintainers-dont-need-more-ai-bug-reports-they-need-fixes/) | Explored as methodology for finding validation, triage and deduplication; not a code signal |

## Summary

- **40 distinct linked publications / resources:** 23 sources for new CA signals, 10 additional supporting resources, and 7 reviewed research-only publications.
- The Keiji Kanazawa video is a **talk**, and the AIE Talks article is a **third-party recap**; they are not interchangeable with an independently checked transcript.
- See [README](README.md) for the collection's editorial contract and the signal files for exact evidence and company/incident attribution.

