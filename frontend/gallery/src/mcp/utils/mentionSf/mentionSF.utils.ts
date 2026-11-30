import type { SF_MASK } from '@mcp/constants';

export const mentionSF = (mask: SF_MASK, placeholder?: string): string => {
    if (placeholder) return `<${placeholder}>${mask.slice(1)}`;

    return mask;
};
