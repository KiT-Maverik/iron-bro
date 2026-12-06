# Vercel agent-skills source coverage (draft)

## Pinned source and inventory

- Repository: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills); declared default branch: `main`.
- **Actual analyzed commit:** `5a37a6329fbad3666c3207392a6a7c0110e92efb`; upstream commit authored 2026-11-20 19:19:46 UTC; source queue observed it on 2026-12-06.
- Recursive Git tree returned **479 objects, 445 blobs, not truncated**. Exactly **9** `skills/*/SKILL.md` files; no other `SKILL.md` at any depth. There are **114 substantive rule Markdown files** (8 composition, 70 React, 36 React Native), excluding 6 rule index/templates. The three complete `AGENTS.md` rule compilations were inspected, together with 40 selected underlying rule/reference files. Other source files include generated docs, scripts, tests, packages and assets; they were inventoried by tree, not claimed to be read individually.
- Additional reference inventory: react-view-transitions 5 references (all read); web-design-guidelines 1 bundled rule reference (read); vercel-optimize 61 reference files, of which 8 were individually read. Vercel Optimize contains scripts and a metric-gated audit workflow, not a license to infer defects from unmeasured static patterns.
- No copied vendor source tree, bundled rules or code samples retained in this PR.

## Skill-by-skill disposition

| Source skill | Substantive rule files | Inspection and supporting material | Candidate references | Decision and omissions |
| --- | ---: | --- | ---: | --- |
| `skills/composition-patterns/SKILL.md` | 8 | Read SKILL.md, compiled AGENTS.md and three detailed rules | 2 | Potentially invalid mode combinations and divergent mirrored state; other guidance is composition style or overlaps internally |
| `skills/deploy-to-vercel/SKILL.md` | 0 | Read SKILL.md | 0 | Operational deployment procedure, not evidence of a generally detectable code defect |
| `skills/react-best-practices/SKILL.md` | 70 | Read SKILL.md, compiled AGENTS.md and 15 detailed rules | 14 | Performance/correctness/security candidates where applicability and measurable impact can be checked; micro-optimizations omitted without evidence |
| `skills/react-native-skills/SKILL.md` | 36 | Read SKILL.md, compiled AGENTS.md and eight detailed rules | 7 | Concrete native rendering failures, dependency/runtime issues and measured list/animation costs; other defaults not made universal |
| `skills/react-view-transitions/SKILL.md` | 0 | Read SKILL.md and all five references | 3 | Named boundary collision, missing activation, and reduced motion; cosmetic animation preferences excluded |
| `skills/vercel-cli-with-tokens/SKILL.md` | 0 | Read SKILL.md | 1 | Exposure of actual deployment credentials via process args or command transcripts; other CLI steps excluded |
| `skills/vercel-optimize/SKILL.md` | 0 | Read SKILL.md, doctrine, scanner patterns and six selected support topics | 7 | Version/metric-scoped operational failure mechanisms; generic cost-saving prescriptions excluded |
| `skills/web-design-guidelines/SKILL.md` | 0 | Read SKILL.md and bundled references/command.md | 8 | Semantic controls, keyboard and focus, form/data-loss and navigation problems; pure copy and aesthetic rules omitted |
| `skills/writing-guidelines/SKILL.md` | 0 | Read SKILL.md; mutable external rules NOT fetched | 0 | Instructions depend on moving external main branch, so cannot claim analysis of stable source rules |

A candidate may cite more than one source skill (the React/React Native conditional-rendering problem, and reduced motion), so per-skill counts are **not additive**. All 9 skill entrypoints were accessible; the upstream writing handbook referenced by `writing-guidelines` was **not** followed at moving HEAD. A few references are operational-only and intentionally do not yield signals.

## License and attribution audit

The pinned tree contains **no root LICENSE or NOTICE file**, and the root `package.json` contains **no license field**. `composition-patterns`, `react-best-practices`, `react-native-skills` and `react-view-transitions` each declare **`license: MIT` in their own SKILL.md frontmatter**. `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize`, `web-design-guidelines` and `writing-guidelines` do not declare a license in their skill frontmatter. This is an incomplete license determination for those files, **not** a claim that they are MIT or public domain. The web-design skill bundles guidelines from `vercel-labs/web-interface-guidelines` pinned there to `434b7f91364665f2f733b310ec54809bf8f37937`; that is a *nested source version*, while this review cites the parent SKILL at the exact parent commit. All candidates are separately written problem analyses, not copies of source prose or sample code. Source links do not imply author endorsement.

## Scope and caveats

A subsequent source-scoped audit against `studio/skills/writing-signal/SKILL.md` split independent failures in browser persistence, focus occlusion and native autolinking, resulting in **40** draft candidates. Detailed inspection focused on high-signal mechanisms whose triggering context, impact, false positives and remediation could be stated independently. **No production catalog comparison was attempted**, because source authors must not read the whole published catalog or another source PR. Candidates still require NEW/DUPLICATE/ENRICH/REJECT/HOLD decisions by the integration reviewer. 53 Vercel Optimize reference files and other auxiliary materials were not individually analyzed; the 40 selected documents and three complete rule compilations support the proposals listed here. Source coverage is not a claim of exhaustive review of every line of all 445 blobs.
