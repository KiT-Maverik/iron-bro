import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';

export const codingConventions: Policy = {
    name: POLICY.CODING_CONVENTIONS,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description: 'Enforces universal repository coding conventions.',
    rules: [
        { r: 'Prefer @/ imports for cross-domain imports.' },
        { r: 'Keep object literal keys alphabetically sorted.' },
        { r: 'Avoid barrel self-imports from the same domain folder.' },
        {
            r: 'Do not create deprecated aliases during component refactors.',
            sr: [
                {
                    r: 'Allow deprecated aliases only when the user explicitly requests backward-compatibility aliasing for the current task.',
                },
            ],
        },
        { r: 'Keep LocalStorage keys centralized in src/constants/local-storage.constants.ts.' },
        {
            r: 'Do not introduce a variable when its value is used only once.',
        },
        {
            r: 'Use camelCase for file and folder names by default.',
            sr: [
                {
                    r: 'Allow local domain policies to refine naming conventions where domain constraints require it.',
                },
            ],
        },
        {
            r: 'When a file implements a narrow specialized responsibility, name it with the matching suffix from the Suffix Files context catalog.',
            sr: [
                {
                    r: 'Do not duplicate that suffix in the filename when the parent folder already semantically declares the same specialization.',
                },
                {
                    r: 'This folder-based suffix omission also applies one additional nesting level down for organizational subfolders.',
                },
                {
                    r: `Exclude src/api/factories/** and src/api/schemas/** from folder-based suffix omission; files in those folders must keep explicit ${mentionSF(SF_MASK.FACTORY, 'entity-name')} and ${mentionSF(SF_MASK.SCHEMA, 'entity-name')} suffixes for architectural clarity.`,
                },
                {
                    r: 'Reintroduce explicit filename suffixes when folder semantics are ambiguous or mixed and suffix clarity improves readability.',
                },
            ],
        },
        {
            r: 'Use UPPER_SNAKE_CASE for enum names and values.',
        },
        {
            r: 'For scripts that are commonly executed by AI workflows, prefer low-noise reporting defaults so output is token-efficient and does not bloat model context.',
            sr: [
                {
                    r: 'When script output is not needed for diagnostics, configure quiet reporters and suppress passed-test noise by default.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/**',
    },
};
