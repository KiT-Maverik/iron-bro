/** Frontend-only taxonomy preview. Type assignment will live in the database later. */
export const SIGNAL_SET_TYPES = [
    { value: 'ai-providers', label: 'AI Providers' },
    { value: 'big-tech', label: 'Big Tech' },
    { value: 'book', label: 'Books' },
    { value: 'community', label: 'Community' },
    { value: 'dynamic', label: 'Dynamic' },
    { value: 'faang', label: 'FAANG' },
    { value: 'legend', label: 'Legends' },
    { value: 'other', label: 'Other' },
    { value: 'standard', label: 'Standards' },
] as const;

export type SignalSetType = (typeof SIGNAL_SET_TYPES)[number]['value'];
