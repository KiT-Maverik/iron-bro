import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { GetBook_Input_Schema } from '@iron-bro/contracts/api';
import { getBook, listBooks } from '../../../services/books/book.service.js';

export const booksRouter = Router();
const publicCors = cors({ origin: '*', methods: ['GET'] });

booksRouter.get(`/${visitorRoute.book.index}`, publicCors, async (_req: Request, res: Response) => {
    try {
        res.json(await listBooks());
    } catch {
        res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load books' });
    }
});

booksRouter.get(`/${visitorRoute.book.getBySlug(':slug')}`, publicCors, async (req: Request, res: Response) => {
    const parsed = GetBook_Input_Schema.safeParse({ slug: req.params.slug });
    if (!parsed.success) {
        res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid book slug' });
        return;
    }
    try {
        const book = await getBook(parsed.data.slug);
        if (!book) {
            res.status(404).json({ code: 'BOOK_NOT_FOUND', message: 'Book not found' });
            return;
        }
        res.json(book);
    } catch {
        res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load book' });
    }
});
