import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';
import type { ListSignals_Input } from '@iron-bro/contracts/api';

export type SignalCategory = NonNullable<ListSignals_Input['category']>;
export type SignalArea = NonNullable<ListSignals_Input['area']>;

/** Derived from the same Zod contract that validates API requests. */
export const signalCategories = ListSignals_Input_Schema.shape.category.unwrap().options;
export const signalAreas = ListSignals_Input_Schema.shape.area.unwrap().options;

export function validCategory(value: unknown): SignalCategory | null {
    return typeof value === 'string' && signalCategories.some((entry) => entry === value)
        ? (value as SignalCategory)
        : null;
}

export function validArea(value: unknown): SignalArea | null {
    return typeof value === 'string' && signalAreas.some((entry) => entry === value)
        ? (value as SignalArea)
        : null;
}
