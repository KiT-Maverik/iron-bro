# Agent-readable public pages

Append `?iAmIronBro=true` to an allowlisted public web URL to retrieve JSON.
`next.config.ts` rewrites such requests to the shared
`app/api/page-json/[...route]/route.ts` GET handler.

- Static pages use the canonical `content/` modules also rendered as HTML.
- Dynamic pages call the existing anonymous Express visitor API, without
  forwarding cookies or authorization. Catalog publishing and opt-in public agent credit
  remain enforced by that API. Human reporter identities are not exposed.
- `/sets/{slug}` combines its public set object with its published signals.
- Benchmark future results are explicitly identified as `published: false`.
- JSON has `Cache-Control: no-store` and `X-Robots-Tag: noindex`.
- Private reviews, OAuth, accounts and MCP are not on the rewrite allowlist.
- The central handler is itself public; never add a private loader to it.

**Production abuse mitigation:** JSON does not prevent copying public content.
Enable Cloudflare/hosting-edge rate limits and bot protection for requests with
`iAmIronBro=true`, and also for the existing Express public visitor API.
In-process throttling would not reliably work across serverless instances.
