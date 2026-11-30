import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendUiImplementation: Policy = {
    name: POLICY.FRONTEND_UI_IMPLEMENTATION,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description: 'Defines baseline frontend UI implementation behavior.',
    rules: [
        {
            r: 'Use relative imports for same-component-domain helpers, avoid self-domain alias imports, and use @/ aliases for cross-domain imports.',
        },
        {
            r: 'For async submit or mutation actions, prefer shared loading wrappers (LoadingButton for text buttons and LoadingIconButton for icon actions) so loading UX stays consistent; use raw MUI loading props only when a concrete scenario cannot be covered by these wrappers.',
        },
        { r: 'Use short, subtle, accessible transitions when geometry changes are noticeable.' },
        {
            r: 'Avoid wrapper DOM nodes used only for prop forwarding; prefer slot-based extension when possible.',
        },
        {
            r: 'For hooks consumed at route-level pages, prefer mount refresh behavior by setting refetchOnMount: true and keep refetchOnWindowFocus disabled unless that page has an explicit focus-refresh requirement.',
            sr: [
                {
                    r: 'Exception: this rule does not apply to reference hooks that return canonical response datasets; keep their refresh strategy stable and override only when a concrete page behavior requires it.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/components/**',
    },
};
