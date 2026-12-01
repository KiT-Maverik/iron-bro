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
