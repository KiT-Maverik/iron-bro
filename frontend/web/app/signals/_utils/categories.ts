import { ListSignals_Input_Schema } from "@art/contracts/api";
import type { ListSignals_Input } from "@art/contracts/api";

export type SignalCategory = ListSignals_Input["category"];

/** Derived from the same Zod contract that validates API requests. */
export const signalCategories = ListSignals_Input_Schema.shape.category.options;

export function validCategory(value: unknown): SignalCategory | null {
  return typeof value === "string" && signalCategories.some((entry) => entry === value)
    ? (value as SignalCategory)
    : null;
}
