import { signalConstraints } from '@iron-bro/db/safe';
import type { ListSignals_Input } from '@iron-bro/contracts/api';
import { areaLabel } from './categoryLabel';

export type SignalCategory = NonNullable<ListSignals_Input['category']>;
export type SignalArea = NonNullable<ListSignals_Input['area']>;

/** Derived from the same Zod contract that validates API requests. */
export const signalCategories = signalConstraints.category.enum;
/** Sort by the visible English label, without mutating the canonical constraint list. */
export const signalAreas = [...signalConstraints.areas.items.enum].sort((left, right) =>
    areaLabel(left).localeCompare(areaLabel(right), 'en', { sensitivity: 'base' }),
);

export function validCategory(value: unknown): SignalCategory | null {
    return typeof value === 'string' && signalCategories.some((entry) => entry === value)
        ? (value as SignalCategory)
        : null;
}

export function validArea(value: unknown): SignalArea | null {
    return typeof value === 'string' && signalAreas.some((entry) => entry === value) ? (value as SignalArea) : null;
}
