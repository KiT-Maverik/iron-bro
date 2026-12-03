import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';
import type { ListSignals_Input } from '@iron-bro/contracts/api';

export type SignalCategory = NonNullable<ListSignals_Input['category']>;

/** Derived from the same Zod contract that validates API requests. */
export const signalCategories = ListSignals_Input_Schema.shape.category.unwrap().options;

export function validCategory(value: unknown): SignalCategory | null {
    return typeof value === 'string' && signalCategories.some((entry) => entry === value)
        ? (value as SignalCategory)
        : null;
}
