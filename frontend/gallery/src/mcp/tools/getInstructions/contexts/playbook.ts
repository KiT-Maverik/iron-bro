import { ContextType, INSTRUCTION_DESCRIPTION, type PlaybookContext } from '@mcp/schemas/instruction';
import { mentionTool } from '@mcp/utils';
import { TOOL } from '@mcp/constants';

export const PLAYBOOK_CONTEXT = {
    type: ContextType.PLAYBOOK,
    description: `Catalog of standardized instructions grouped by activity type so an agent can identify which instruction to fetch for a given task via ${mentionTool(TOOL.GET_INSTRUCTION)}.`,
    content: INSTRUCTION_DESCRIPTION,
} satisfies PlaybookContext;
