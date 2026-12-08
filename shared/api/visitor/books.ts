import { GetBook_Input_Schema, GetBook_Output_Schema, ListBooks_Output_Schema } from '@iron-bro/contracts/api';
import type { GetBook_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../constants/modules';
import { visitorRoute } from '../routes/visitor.routes';
import { publicGet, type PublicApiOptions } from './client';

export const listBooks = (options?: PublicApiOptions) =>
    publicGet(`${apiModule.visitor}${visitorRoute.book.index}`, ListBooks_Output_Schema, options);

export const getBook = (input: GetBook_Input, options?: PublicApiOptions) => {
    const { slug } = GetBook_Input_Schema.parse(input);
    return publicGet(
        `${apiModule.visitor}${visitorRoute.book.getBySlug(encodeURIComponent(slug))}`,
        GetBook_Output_Schema,
        options,
    );
};
