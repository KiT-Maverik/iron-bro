/** Frontend-only taxonomy preview. Type assignment will live in the database later. */
export const SIGNAL_SET_TYPES = [
    { value: 'book', label: 'Books' },
    { value: 'legend', label: 'Legends' },
    { value: 'faang', label: 'FAANG' },
    { value: 'big-tech', label: 'Big Tech' },
    { value: 'ai-providers', label: 'AI Providers' },
    { value: 'standard', label: 'Standards' },
    { value: 'community', label: 'Community' },
    { value: 'other', label: 'Other' },
    { value: 'dynamic', label: 'Dynamic' },
] as const;

export type SignalSetType = (typeof SIGNAL_SET_TYPES)[number]['value'];
