import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "mcp-tool-metadata-misrepresents-side-effects",
  name: "MCP Tool Metadata Misrepresents Side Effects",
  summary: "An MCP tool's declared purpose, read/write annotations, or argument contract contradict its implementation, leading agents to call a mutation as though it were a safe read.",
  source: "ai",
  category: "SEC",
  areas: ["mcp","model-integration"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["mcp"],
  agentEnvironments: ["chatgpt"],
  problem: "Agent hosts use tool names, descriptions, argument schemas, and optional hints to decide which action is appropriate. If a tool described as a lookup modifies records, or an ostensibly read-only action can publish/delete or access wider scope, the agent and user cannot assess the consequences from the interface. Overly broad combined read/write tools also make it difficult to express permissions and approval boundaries. A misleading descriptor is an interface integrity defect even when the implementation itself performs its intended API call.",
  consequences: "Automation may trigger unintended writes or broad data access without suitable confirmation, and audit logs may misleadingly portray the operation as a query. In shared or production environments, these mismatches increase the chance of unauthorized or irreversible changes.",
  detection: "Enumerate each exposed MCP tool and capture its name, description, JSON schema, annotations, and required scopes. Follow its handler to downstream API calls and persistent effects; test representative inputs in a sandbox, including permissions and failure paths. Compare actual mutation and side-effect scope against the published contract; distinguish accurate coarse descriptions from concrete contradictions. Report the specific descriptor/handler mismatch.",
  recommendations: "Split semantically distinct reads and mutations where feasible; give tools precise action-oriented names, narrow input schemas, accurate annotations, and explicit approval/permission requirements for consequential actions. Align tests with the descriptor's claimed behavior and verify tool inspection plus host-side execution produce the expected effect under least privilege.",
  exceptions: "A read may legitimately update access timestamps or caches without becoming a user-facing mutation, depending on the host contract. Tool metadata alone is not an authorization mechanism; a secure server must still enforce permissions, so missing descriptive hints are not proof of exploitable bypass.",
  supportingPublications: ["openai-skill-chatgpt-apps"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/chatgpt-apps/SKILL.md","skills/.curated/chatgpt-apps/references/repo-contract-and-validation.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
