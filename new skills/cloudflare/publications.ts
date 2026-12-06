import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Pinned original skill documents; do not register before integration review. */
export const cloudflarePublicationSeeds = [
  {
    "slug": "cloudflare-skill-workers-best-practices",
    "type": "article",
    "title": "Cloudflare Skills — Workers Production Practices",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-best-practices/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-durable-objects",
    "type": "article",
    "title": "Cloudflare Skills — Durable Objects",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/durable-objects/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-cloudflare",
    "type": "article",
    "title": "Cloudflare Skills — Cloudflare Product Guidance and References",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-wrangler",
    "type": "article",
    "title": "Cloudflare Skills — Wrangler CLI",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/wrangler/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-cloudflare-app-bootstrap",
    "type": "article",
    "title": "Cloudflare Skills — Cloudflare App Bootstrap",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare-app-bootstrap/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-gateway-workers",
    "type": "article",
    "title": "Cloudflare Skills — Gateway Workers",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/gateway-workers/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-turnstile-spin",
    "type": "article",
    "title": "Cloudflare Skills — Turnstile Spin",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/turnstile-spin/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-flagship",
    "type": "article",
    "title": "Cloudflare Skills — Flagship Feature Flags",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/flagship/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-agents-sdk",
    "type": "article",
    "title": "Cloudflare Skills — Cloudflare Agents SDK",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/agents-sdk/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-sandbox-next",
    "type": "article",
    "title": "Cloudflare Skills — Sandbox SDK Next",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/sandbox-next/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-sandbox-stable",
    "type": "article",
    "title": "Cloudflare Skills — Sandbox SDK Stable",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/sandbox-stable/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-sandbox-migrate-to-next",
    "type": "article",
    "title": "Cloudflare Skills — Sandbox Migration to Next",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/sandbox-migrate-to-next/SKILL.md",
    "publisher": "Cloudflare"
  },
  {
    "slug": "cloudflare-skill-workers-development",
    "type": "article",
    "title": "Cloudflare Skills — Workers Development",
    "url": "https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-development/SKILL.md",
    "publisher": "Cloudflare"
  }
] as const satisfies readonly PublicationSeed[];
