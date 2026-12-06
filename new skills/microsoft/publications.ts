import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Version-pinned upstream sources for candidate-only editorial use. */
export const microsoftPublicationSeeds = [
    {
        "slug": "microsoft-skill-mcp-builder",
        "type": "article",
        "title": "Microsoft Skills — MCP Server Development Guide",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/skills/mcp-builder/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-copilot-sdk",
        "type": "article",
        "title": "Microsoft Skills — GitHub Copilot SDK",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/skills/copilot-sdk/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-entra-agent-id",
        "type": "article",
        "title": "Microsoft Skills — Microsoft Entra Agent ID",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-skills/skills/entra-agent-id/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-m365-agent-evaluator",
        "type": "article",
        "title": "Microsoft Skills — Microsoft 365 Agent Evaluator",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/microsoft-365-agents-toolkit/skills/m365-agent-evaluator/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-skill-creator",
        "type": "article",
        "title": "Microsoft Skills — Skill Creator for Agent SDKs",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/skills/skill-creator/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-azure-identity-py",
        "type": "article",
        "title": "Microsoft Skills — Azure Identity Python SDK",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-sdk-python/skills/azure-identity-py/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-azure-cosmos-ts",
        "type": "article",
        "title": "Microsoft Skills — Azure Cosmos DB TypeScript SDK",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-sdk-typescript/skills/azure-cosmos-ts/SKILL.md",
        "publisher": "Microsoft"
    },
    {
        "slug": "microsoft-skill-observability-health",
        "type": "article",
        "title": "Microsoft Skills — Assess Azure and Agent Observability Health",
        "url": "https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-observability/skills/assess-observability-health/SKILL.md",
        "publisher": "Microsoft"
    }
] as const satisfies readonly PublicationSeed[];
