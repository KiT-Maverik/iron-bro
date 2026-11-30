import { pgTable, uuid, text, foreignKey, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';
import { propositionNoteConstraints } from '@constraints/safe';
import { refinementEngine } from '@utils/safe';

import { Propositions_Table } from './proposition.table';

const { refine } = refinementEngine(propositionNoteConstraints);

export const PropositionNotes_Table = pgTable(
    'proposition_notes',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        propositionId: uuid('proposition_id').notNull(),

        message: text('message').notNull(),

        ...logger,
    },

    (table) => [
        ...refine.db(table),

        foreignKey({
            name: 'proposition_notes_proposition_id_propositions_id_fk',
            columns: [table.propositionId],
            foreignColumns: [Propositions_Table.id],
        }).onDelete('cascade'),

        index('proposition_notes_proposition_id_idx').on(table.propositionId),
    ],
);

export type PropositionNote_Select = typeof PropositionNotes_Table.$inferSelect;
export type PropositionNote_Insert = typeof PropositionNotes_Table.$inferInsert;
