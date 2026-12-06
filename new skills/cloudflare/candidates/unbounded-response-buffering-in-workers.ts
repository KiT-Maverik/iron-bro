import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unbounded-response-buffering-in-workers",
  "name": "Unbounded Response Buffering in Workers",
  "summary": "A Worker collects an unbounded request or upstream response body in memory before processing or forwarding it, although the workload can exceed its memory budget.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "api"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Reading a potentially large body with text(), json(), or arrayBuffer(), or manually concatenating its chunks, retains the full payload in the Worker isolate. Cloudflare Workers have a bounded per-isolate memory budget. This becomes a defect when request sizes are controlled by clients, external feeds, bulk exports, uploads, or a proxy endpoint whose upstream response is not strictly bounded. Parsing a small fixed-size API payload does not constitute this problem.",
  "consequences": "A sufficiently large or concurrent payload may exhaust memory and terminate requests, causing intermittent errors or preventing unrelated requests sharing the isolate from completing. Latency and garbage-collection pressure may grow with payload size even below the limit.",
  "detection": "Trace inbound and outbound body reads in Worker handlers and related helpers. Identify body-size limits imposed by the application or upstream, compare worst-case buffered bytes with the deployed runtime limit, and reproduce with a representative large payload in the Workers runtime. Confirm whether the endpoint needs whole-body parsing, or can preserve backpressure while streaming. Do not flag a bounded small JSON read solely because it uses json().",
  "remediation": "Forward response.body directly for pass-through responses, or use streaming transforms and bounded incremental parsing where content modification is required. Enforce explicit size limits and return a controlled error for endpoints that inherently need the complete payload. Keep the pipeline promise attached to the request or waitUntil lifecycle as appropriate. Verify memory use, response completeness and cancellation with large and concurrent requests.",
  "exceptions": "Small, proven bounded payloads, operations requiring a verified whole-body signature, or APIs with strict enforced size ceilings may reasonably buffer; establish the ceiling and failure handling rather than mandating streaming.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/runtime-patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
