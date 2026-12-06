import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Attribution only; publication slugs are resolved during a later editorial integration. */
export const publications = [
  {
    "slug": "openai-skill-cli-creator",
    "type": "article",
    "title": "OpenAI Codex Skill: CLI Creator",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/cli-creator/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-skill-creator",
    "type": "article",
    "title": "OpenAI Codex Skill: Skill Creator",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.system/skill-creator/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-playwright",
    "type": "article",
    "title": "OpenAI Codex Skill: Playwright CLI",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-playwright-interactive",
    "type": "article",
    "title": "OpenAI Codex Skill: Playwright Interactive",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright-interactive/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-chatgpt-apps",
    "type": "article",
    "title": "OpenAI Codex Skill: ChatGPT Apps",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/chatgpt-apps/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-render-deploy",
    "type": "article",
    "title": "OpenAI Codex Skill: Deploy to Render",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/render-deploy/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-security-ownership-map",
    "type": "article",
    "title": "OpenAI Codex Skill: Security Ownership Map",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-ownership-map/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-security-threat-model",
    "type": "article",
    "title": "OpenAI Codex Skill: Security Threat Model",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-threat-model/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-migrate-to-codex",
    "type": "article",
    "title": "OpenAI Codex Skill: Migrate to Codex",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/migrate-to-codex/SKILL.md",
    "publisher": "OpenAI"
  },
  {
    "slug": "openai-skill-gh-fix-ci",
    "type": "article",
    "title": "OpenAI Codex Skill: GitHub PR Checks Plan Fix",
    "url": "https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/gh-fix-ci/SKILL.md",
    "publisher": "OpenAI"
  }
] satisfies PublicationSeed[];

export default publications;
