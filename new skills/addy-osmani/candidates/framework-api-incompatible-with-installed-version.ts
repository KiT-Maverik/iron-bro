import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "framework-api-incompatible-with-installed-version",
  "name": "Framework or SDK API Incompatible with Installed Version",
  "summary": "Implementation code or prescriptive agent skill examples use a method, import or configuration incompatible with the library/SDK version installed by the project.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "frontend",
    "backend",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "AI-written code or a prescriptive skill may use signatures from newer framework documentation than the installed lockfile supports, or examples from an obsolete SDK release. Agents following that skill may regenerate code that fails at compile time, during authentication or at runtime. The defect is demonstrable version incompatibility rather than mere lack of verification.",
  "consequences": "The affected implementation can fail to compile or run, and outdated skill examples may propagate the same broken usage across repeated tasks or dependent projects. Incorrect workarounds can mask the original dependency contract mismatch.",
  "detection": "Read the lockfile and manifest to establish resolved dependency versions, then identify the suspect code path or agent-skill instruction. Compare the exact call, import or credential pattern with matching declarations and version-specific docs; compile or execute a representative example. Exclude compatible deprecations and explicitly supported adapters.",
  "recommendations": "Consider aligning concrete code and agent skill examples with the installed framework/SDK contract, or explicitly upgrading with migration coverage. Version-gated instructions and focused compile/smoke tests may prevent agents from repeatedly applying an invalid signature.",
  "exceptions": "Conceptual pseudocode that makes no concrete API guarantee, intentionally pinned older versions and compatibility layers are not automatically defective. A deprecated but still functioning method is not necessarily incompatible.",
  "supportingPublications": [
    "addy-osmani-agent-skill-source-driven-development",
    "microsoft-skill-skill-creator"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/source-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
