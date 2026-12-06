import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "ai-output-passed-to-shell-evaluation",
  "name": "AI Output Passed to Shell Evaluation",
  "summary": "An automation passes text produced by an AI step into a shell evaluation sink rather than treating it as data.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "agent-workflows"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "github-actions"
  ],
  "agentEnvironments": [],
  "problem": "A later GitHub Actions step may put steps.ai.outputs.response into an env variable, parse JSON, then compose eval, exec, shell=true or other command strings. The text can contain syntax selected by the model, potentially influenced by attacker-supplied issue or repository content. Parsing JSON does not make interpolated shell commands safe.",
  "consequences": "With a model-influence path and an executable sink, crafted output can run arbitrary commands in the consumer's runner context; repository secrets or write-capable tokens may be exposed.",
  "detection": "Locate AI-producing steps and trace output references through downstream run blocks, env, parsing, and command-construction calls. Confirm actual execution via eval or shell and whether external content influences output. Mere logging or safe argv passing is not this defect.",
  "remediation": "Validate output to a restrictive schema and allowlisted values; invoke tools using discrete arguments without shell evaluation. Replace dynamic eval with purpose-built APIs; test values containing shell metacharacters and confirm they remain inert.",
  "exceptions": "Structured content passed as one safe argument to a non-shell API is legitimate, as is non-executable output with no path to a command interpreter.",
  "supportingPublications": [
    "trail-of-bits-skill-agentic"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-d-pr-target-checkout.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-g-eval-of-ai-output.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-i-wildcard-allowlists.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
