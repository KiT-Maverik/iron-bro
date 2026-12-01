import { z } from 'zod';
import { Signal_Select_Schema, signalConstraints } from '@art/db/safe';
import { McpSignal_Schema } from '../mcp/common';

/**
 * Public catalog projection: use existing generated DB types and the reviewed
 * signal presentation contract, but allow UI to display the full description.
 * No persistence metadata, review sessions, or private user data.
 */
export const PublicSignal_Schema = McpSignal_Schema.safeExtend({
  description: Signal_Select_Schema.shape.description,
});

export const PublicSignalSummary_Schema = PublicSignal_Schema.pick({
  id: true,
  name: true,
  summary: true,
  source: true,
  categories: true,
  architectureStyles: true,
  languages: true,
  frameworks: true,
});

export const ListSignals_Input_Schema = z.object({
  category: z.enum(signalConstraints.categories.items.enum),
  limit: z.coerce.number<string | number>().int().min(1).max(50).default(20),
  cursor: z.string().trim().min(1).max(128).optional(),
}).strict();

export const ListSignals_Output_Schema = z.object({
  signals: z.array(PublicSignalSummary_Schema).max(50),
  nextCursor: z.string().nullable(),
}).strict();

export const GetSignal_Input_Schema = z.object({
  id: z.string().trim().min(1).max(128),
}).strict();

export const GetSignal_Output_Schema = PublicSignal_Schema;

export type ListSignals_Input = z.input<typeof ListSignals_Input_Schema>;
export type ListSignals_Output = z.output<typeof ListSignals_Output_Schema>;
export type GetSignal_Input = z.input<typeof GetSignal_Input_Schema>;
export type GetSignal_Output = z.output<typeof GetSignal_Output_Schema>;
