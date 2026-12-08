# UI/UX Pro Max — source coverage

## Immutable snapshot and inventory

- Upstream: [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), **main** at `10c940056cce709c05df020b40e7113d62b3a30e` (observed and analyzed 2026-12-06).
- A recursive Git tree request for this exact SHA returned **923 tree entries**, of which **787 are blobs**. Inventory contains **13** paths ending in `SKILL.md`: **7** canonical skills under `.claude/skills/`, plus **6** packaging mirrors under `cli/assets/skills/`.
- Read **7 canonical SKILL.md** documents, **11** supporting upstream text/data files (18 documents total). This does *not* mean all 787 blobs were individually read. Read the full primary SKILL and its two rule references; scanned the 141-entry UX guideline CSV and the app-interface CSV. The remaining catalog rows, stack datasets, scripts, tests and creative assets were not reimplemented or exhaustively analyzed.

## Every discovered SKILL.md

| Exact pinned path | Assessment | Why |
|---|---|---|
| `.claude/skills/ui-ux-pro-max/SKILL.md` | **signal-producing**; read | Main UI/UX review and design guidance: accessible controls, form state, responsive behavior, motion and data interfaces. |
| `.claude/skills/ui-styling/SKILL.md` | **supporting**; read | Concrete shadcn/Tailwind accessibility and responsive implementation context; supports some same failure mechanisms, not a second copy of a signal. |
| `.claude/skills/design-system/SKILL.md` | context-only; read | Token architecture and slide generation; token preference alone is not a demonstrated product defect. |
| `.claude/skills/brand/SKILL.md` | excluded; read | Brand prompts, identity assets and marketing workflows. No sufficiently distinct demonstrable code fault extracted. |
| `.claude/skills/design/SKILL.md` | excluded; read | Logo, corporate identity, banner and slide generation workflows; subjective visual style/creative direction is not a review signal. |
| `.claude/skills/banner-design/SKILL.md` | context-only; read | Banner safe zones and legibility overlap core responsive/contrast mechanisms; no separate banner-only defect justified. |
| `.claude/skills/slides/SKILL.md` | excluded; read | Presentation composition guidance, not an independently actionable product-code problem in this review. |
| `cli/assets/skills/banner-design/SKILL.md` | packaged mirror; not reread | Enumerated in the immutable tree; canonical `.claude/skills/banner-design/SKILL.md` above was examined. No unique skill is added by the installer copy. |
| `cli/assets/skills/brand/SKILL.md` | packaged mirror; not reread | Enumerated in the immutable tree; canonical `.claude/skills/brand/SKILL.md` above was examined. No unique skill is added by the installer copy. |
| `cli/assets/skills/design-system/SKILL.md` | packaged mirror; not reread | Enumerated in the immutable tree; canonical `.claude/skills/design-system/SKILL.md` above was examined. No unique skill is added by the installer copy. |
| `cli/assets/skills/design/SKILL.md` | packaged mirror; not reread | Enumerated in the immutable tree; canonical `.claude/skills/design/SKILL.md` above was examined. No unique skill is added by the installer copy. |
| `cli/assets/skills/slides/SKILL.md` | packaged mirror; not reread | Enumerated in the immutable tree; canonical `.claude/skills/slides/SKILL.md` above was examined. No unique skill is added by the installer copy. |
| `cli/assets/skills/ui-styling/SKILL.md` | packaged mirror; not reread | Enumerated in the immutable tree; canonical `.claude/skills/ui-styling/SKILL.md` above was examined. No unique skill is added by the installer copy. |

## Supporting evidence examined

- [Main SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-ux-pro-max/SKILL.md); [full quick reference](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-ux-pro-max/references/quick-reference.md) — 10 rule groups; [mobile pro rules](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-ux-pro-max/references/pro-rules.md) — native/mobile scope and checklist.
- [UX guideline CSV](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-ux-pro-max/data/ux-guidelines.csv) and [app interface CSV](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-ux-pro-max/data/app-interface.csv) — corroborated indexed guidance; their exact row text is not imported.
- [UI styling accessibility patterns](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-styling/references/shadcn-accessibility.md) and [responsive layout reference](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-styling/references/tailwind-responsive.md) — supporting implementation patterns.
- [IME composition guidance](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/docs/ime-composition.md) — confirms composition timing and browser-specific fallback limitations.
- [AGENTS.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/AGENTS.md) and [CLAUDE.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/CLAUDE.md) — skill routing and upstream canonical/mirror architecture.
- [Root license](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/LICENSE) and [ui-styling subfolder license](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/10c940056cce709c05df020b40e7113d62b3a30e/.claude/skills/ui-styling/LICENSE.txt) — see caveat below.

## Boundaries, licensing and confidence

Root `LICENSE` is MIT. `.claude/skills/ui-styling/LICENSE.txt` contains Apache License 2.0 text, while that skill's frontmatter says MIT; this apparent overlap requires publisher interpretation before copying material. Font license metadata and packaged fonts have separate license notices; **none are redistributed**. This PR contains independently worded candidate analyses and pinned hyperlinks only. Source is a community design guide, **not itself a WCAG conformance authority**. Wherever a numerical or normative accessibility requirement is relevant, the implementation agent must check the applicable platform/criterion and its exceptions instead of treating heuristic values as absolute.

No file was inaccessible among the 7 canonical SKILL.md documents or the selected supporting files. Paths under `src/ui-ux-pro-max/`, `cli/assets/`, `gallery/`, `preview/`, `screenshots/`, generated assets and vendor font data were inventoried rather than copied; their roles are data/templates, installers, tests or visual demonstrations. The design style/product/color/font recommendation catalogs primarily suggest aesthetic choices, not reproducible code defects. Stack CSVs were enumerated (23 stack files) but not exhaustively examined; stack-specific defects should be extracted only from verified, nonredundant evidence. See REVIEW.md for intentionally omitted suggestions.
