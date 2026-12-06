import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "durable-object-concurrency-gate-held-over-external-io",
  "name": "Durable Object Concurrency Gate Held Over External I/O",
  "summary": "A Durable Object holds an explicit concurrency gate while awaiting slow external network calls or request processing.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "backend"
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
  "problem": "blockConcurrencyWhile intentionally prevents other events from entering an object until its callback completes. Using it around fetch(), long RPCs or entire request handlers, instead of bounded initialization or critical state transitions, can stall unrelated messages to the same object. The gate is not automatically wrong when a short, measured initialization invariant requires it.",
  "consequences": "External latency or a stuck service can produce head-of-line blocking and higher tail latency for all clients sharing the object. Failures may turn one slow dependency into an object-wide availability problem.",
  "detection": "Locate blockConcurrencyWhile callbacks and measure what they await. Identify whether external I/O or user-controlled work happens while the gate remains active. Profile concurrent requests to the same object while slowing the dependency; confirm the gate, not intentional business serialization, causes the delay.",
  "remediation": "Keep gated work small and local to initialization or necessary state transitions, move external I/O outside the gate, and use storage transactions or explicit version checks for invariants that require atomicity. Verify consistency under interleaved events and measure latency after the change.",
  "exceptions": "Short constructor schema initialization or deliberately serialized operations required for correctness are acceptable when their bounded duration is demonstrated.",
  "supportingPublications": [
    "cloudflare-skill-durable-objects"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/durable-objects/SKILL.md",
    "skills/durable-objects/references/rules.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
