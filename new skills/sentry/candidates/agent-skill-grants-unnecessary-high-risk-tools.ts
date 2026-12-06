import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "agent-skill-grants-unnecessary-high-risk-tools",
    "name": "Agent Skill Grants Unnecessary High-Risk Tools",
    "category": "SEC",
    "areas": [
        "agent-skills",
        "agent-workflows"
    ],
    "summary": "A reusable agent skill receives shell, filesystem write, credential or network permissions not needed for its declared task, widening the effects of hostile instructions or mistakes.",
    "problem": "A skill that only reads project documentation may nevertheless allow arbitrary Bash, unrestricted editing, network requests or sensitive integrations. The mismatch between legitimate steps and granted capabilities is the issue; a tool appearing in a manifest alone is insufficient without checking real enforcement and invocation policy.",
    "consequences": "If the skill is invoked on adversarial content or an agent makes a planning error, broader tool access may enable unwanted writes, secret access or external data transfers that would have been impossible with task-limited permissions.",
    "detection": "Inspect the skill's declared allowed-tools, agent host allowlists, approval mode, scripts, referenced tools and actual execution logs. Map each permission to a necessary operation and determine whether the host enforces it or permits escalation. Look for self-modifying allowlist directions, privileged command helpers and externally sourced scripts. Exclude malicious-pattern examples that are only quoted as data.",
    "remediation": "Constrain the skill and runtime to read-only tools by default, grant explicit write or shell access only for justified tasks and paths, and add confirmation for irreversible actions. Review bundled scripts/dependency entrypoints and test a harmless adversarial instruction to ensure it cannot invoke prohibited tools.",
    "exceptions": "A trusted automation skill that genuinely deploys or edits files may require privileged tools if narrowly scoped, reviewed and authorized. A descriptive allowed-tools field that is ignored by the host should be assessed alongside the actual enforcement controls.",
    "agentEnvironments": [
        "claude-code",
        "codex",
        "cursor"
    ],
    "source": "ai",
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "supportingPublications": [
        "getsentry-skill-skill-scanner"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/skill-scanner/SKILL.md",
        "skills/skill-scanner/references/permission-analysis.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
