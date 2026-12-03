import { index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';
import { SignalProposals_Table } from './signalProposal.table.js';
import { Publications_Table } from './publication.table.js';
export const SignalProposalPublications_Table = pgTable(
    'signal_proposal_publications',
    {
        proposalId: uuid('proposal_id')
            .notNull()
            .references(() => SignalProposals_Table.id, { onDelete: 'cascade' }),
        publicationId: uuid('publication_id')
            .notNull()
            .references(() => Publications_Table.id, { onDelete: 'cascade' }),
    },
    (table) => [
        primaryKey({ name: 'signal_proposal_publications_pk', columns: [table.proposalId, table.publicationId] }),
        index('signal_proposal_publications_publication_idx').on(table.publicationId),
    ],
);
export type SignalProposalPublication_Select = typeof SignalProposalPublications_Table.$inferSelect;
export type SignalProposalPublication_Insert = typeof SignalProposalPublications_Table.$inferInsert;
