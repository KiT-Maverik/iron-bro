/** Attribution distinguishes an originating reference from corroborating literature. */
export const signalBookRelationships = ['derived_from', 'supports'] as const;
export type SignalBookRelationship = (typeof signalBookRelationships)[number];
