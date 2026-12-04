import type { ListBooks_Output, ListSignals_Output, PublicCatalogListSignals_Output, GetSignal_Output } from './index';

/**
 * Build-time contract regression: removing a required response property or
 * widening its type must make the corresponding @ts-expect-error unused.
 * The backend reuses these same types rather than inventing DTO interfaces.
 */
const books = { books: [] } satisfies ListBooks_Output;
const page = { signals: [], nextCursor: null } satisfies ListSignals_Output;
const publicPage = { signals: [], nextCursor: null, totalCount: 0 } satisfies PublicCatalogListSignals_Output;

// @ts-expect-error A visitor catalog response must include totalCount.
const missingPublicCount = { signals: [], nextCursor: null } satisfies PublicCatalogListSignals_Output;

// @ts-expect-error A book listing must include the books array.
const missingBooks = {} satisfies ListBooks_Output;

// @ts-expect-error The books property is an array, never a string.
const wrongBooks = { books: 'not an array' } satisfies ListBooks_Output;

// @ts-expect-error Cursor nullability must not become optional.
const missingCursor = { signals: [] } satisfies ListSignals_Output;

// @ts-expect-error Signal detail cannot omit its mandatory statistics.
const incompleteSignal = { id: 'not-a-real-signal' } satisfies GetSignal_Output;

void [books, page, publicPage, missingPublicCount, missingBooks, wrongBooks, missingCursor, incompleteSignal];
