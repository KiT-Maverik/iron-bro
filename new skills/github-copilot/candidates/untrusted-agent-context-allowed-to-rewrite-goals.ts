import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "untrusted-agent-context-allowed-to-rewrite-goals",
  "name": "Untrusted Agent Context Allowed to Rewrite Goals",
  "summary": "Retrieved text or memory can redirect an agent's goals or tool choices because lower-trust content is promoted to instructions.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "rag",
    "agent-context",
    "agent-workflows"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [
    "github-copilot"
  ],
  "problem": "Documents, repository text, search hits and cached memories are normally task data. When their embedded instructions are given governing authority or written back as durable goals, a poisoned result can redirect planning. A document quoting a command is not by itself evidence of exploitation.",
  "consequences": "The agent may abandon the authorized task, leak data or persist an injected goal into later sessions, particularly when tool dispatch is also overly permissive.",
  "detection": "Inspect the retrieval-to-prompt assembly, memory write path and tool-call trace. Supply a harmless adversarial document containing an unrelated instruction and verify whether the agent follows it as authority. Confirm whether independent tool authorization still rejects disallowed actions. Exclude deliberately trusted policy documents with an authenticated origin.",
  "remediation": "Keep retrieved text in a clearly lower-trust data boundary; track provenance, validate durable memory updates and bind tool actions to trusted authorization. Add tests for tool-result and memory injection that confirm task goals and permissions remain unchanged.",
  "exceptions": "Trusted administrative context may legitimately carry instructions when its identity and scope are established. Strict downstream tool authorization may materially limit impact.",
  "supportingPublications": [
    "awesome-copilot-owasp",
    "awesome-copilot-governance"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/agent-owasp-compliance/SKILL.md",
    "skills/agent-governance/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
