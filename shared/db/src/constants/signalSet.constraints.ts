/** Canonical editorial classifications of public Signal Sets. */
export const signalSetTypeValues = [
    'ai-providers',
    'big-tech',
    'book',
    'community',
    'dynamic',
    'faang',
    'legend',
    'other',
    'standard',
] as const;
export type SignalSetType = (typeof signalSetTypeValues)[number];

/** Canonical owner-private Signal Set text constraints used by storage, contracts and UI. */
export const privateSignalSetConstraints = {
    name: { type: 'string', minLength: 1, maxLength: 120, normalize: { trim: true } },
    description: { type: 'string', minLength: 1, maxLength: 500, normalize: { trim: true } },
} as const;
