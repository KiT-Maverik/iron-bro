import { index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';
import { SignalProposals_Table } from './signalProposal.table.js';
import { Sources_Table } from './source.table.js';

export const SignalProposalSources_Table = pgTable(
    'signal_proposal_sources',
    {
        proposalId: uuid('proposal_id')
            .notNull()
            .references(() => SignalProposals_Table.id, { onDelete: 'cascade' }),
        sourceId: uuid('source_id')
            .notNull()
            .references(() => Sources_Table.id, { onDelete: 'cascade' }),
    },
    (table) => [
        primaryKey({ name: 'signal_proposal_sources_pk', columns: [table.proposalId, table.sourceId] }),
        index('signal_proposal_sources_source_idx').on(table.sourceId),
    ],
);
export type SignalProposalSource_Select = typeof SignalProposalSources_Table.$inferSelect;
export type SignalProposalSource_Insert = typeof SignalProposalSources_Table.$inferInsert;
