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
