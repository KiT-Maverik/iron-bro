import { asc, eq } from 'drizzle-orm';
import { Books_Table } from '@iron-bro/db/restricted';
import type { GetBook_Output, ListBooks_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';

const summary = {
    id: Books_Table.id,
    slug: Books_Table.slug,
    title: Books_Table.title,
    authors: Books_Table.authors,
    coverUrl: Books_Table.coverUrl,
    publicationYear: Books_Table.publicationYear,
    signalSetId: Books_Table.signalSetId,
};

/** Public, read-only bibliographic listing; no review-session side effects. */
export async function listBooks(): Promise<ListBooks_Output> {
    const books = await db.select(summary).from(Books_Table).orderBy(asc(Books_Table.title), asc(Books_Table.id));
    return ({ books } satisfies ListBooks_Output);
}

export async function getBook(slug: string): Promise<GetBook_Output | null> {
    const [book] = await db
        .select({
            ...summary,
            subtitle: Books_Table.subtitle,
            description: Books_Table.description,
            authorDescription: Books_Table.authorDescription,
            url: Books_Table.url,
            isbn: Books_Table.isbn,
        })
        .from(Books_Table)
        .where(eq(Books_Table.slug, slug))
        .limit(1);
    return book ? (book satisfies GetBook_Output) : null;
}
