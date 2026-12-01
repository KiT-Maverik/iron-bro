import { and, asc, eq, gt, sql } from 'drizzle-orm';
import { Signals_Table } from '@iron-bro/db/restricted';
import {
  GetSignal_Input_Schema, GetSignal_Output_Schema,
  ListSignals_Input_Schema, ListSignals_Output_Schema,
} from '@iron-bro/contracts/api';
import type { GetSignal_Input, ListSignals_Input } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalPublicProjection, signalSummaryProjection } from './signal.projection.js';

export async function listPublishedSignals(raw: ListSignals_Input) {
  const input = ListSignals_Input_Schema.parse(raw);
  const predicates = [sql`${input.category} = ANY(${Signals_Table.categories})`];
  if (input.cursor) predicates.push(gt(Signals_Table.id, input.cursor));

  // Fetch one extra row for a stable, deterministic cursor without COUNT(*).
  const rows = await db.select(signalSummaryProjection).from(Signals_Table)
    .where(and(...predicates))
    .orderBy(asc(Signals_Table.id))
    .limit(input.limit + 1);
  const more = rows.length > input.limit;
  const signals = rows.slice(0, input.limit);
  return ListSignals_Output_Schema.parse({
    signals,
    nextCursor: more ? signals[signals.length - 1]?.id ?? null : null,
  });
}

export async function getPublishedSignal(raw: GetSignal_Input) {
  const {id} = GetSignal_Input_Schema.parse(raw);
  const [signal] = await db.select(signalPublicProjection).from(Signals_Table)
    .where(eq(Signals_Table.id, id)).limit(1);
  return signal ? GetSignal_Output_Schema.parse(signal) : null;
}
