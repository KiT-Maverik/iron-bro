import { ContextType, type InstructionContext } from '@mcp/schemas';

import { businessSchemaToMarkdown } from './utils/businessSchemaToMarkdown.utils';
import { glossaryToMarkdown } from './utils/glossaryToMarkdown.utils';
import { mcpArchitectureToMarkdown } from './utils/mcpArchitectureToMarkdown.utils';
import { philosophyToMarkdown } from './utils/philosophyToMarkdown.utils';
import { playbookToMarkdown } from './utils/playbookToMarkdown.utils';
import { policiesListToMarkdown } from './utils/policiesListToMarkdown.utils';
import { projectMapToMarkdown } from './utils/projectMapToMarkdown.utils';
import { suffixFilesToMarkdown } from './utils/suffixFilesToMarkdown.utils';
import { telemetryLogsToMarkdown } from './utils/telemetryLogsToMarkdown.utils';

export const contextToMarkdown = (object: InstructionContext): string[] => {
    switch (object.type) {
        case ContextType.BUSINESS_SCHEMA:
            return businessSchemaToMarkdown(object);
        case ContextType.GLOSSARY:
            return glossaryToMarkdown(object);
        case ContextType.MCP_ARCHITECTURE:
            return mcpArchitectureToMarkdown(object);
        case ContextType.PHILOSOPHY_OUTLINE:
        case ContextType.PHILOSOPHY_FULL:
            return philosophyToMarkdown(object);
        case ContextType.PLAYBOOK:
            return playbookToMarkdown(object);
        case ContextType.POLICIES_LIST:
            return policiesListToMarkdown(object);
        case ContextType.TELEMETRY_LOGS:
            return telemetryLogsToMarkdown(object);
        case ContextType.PROJECT_MAP:
            return projectMapToMarkdown(object);
        case ContextType.SUFFIX_FILES:
            return suffixFilesToMarkdown(object);
        default:
            return [];
    }
};
