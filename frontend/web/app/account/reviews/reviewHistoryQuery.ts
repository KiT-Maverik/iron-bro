import { z } from 'zod';

export type ReviewHistorySortBy = 'created' | 'name';
export type ReviewHistoryOrder = 'asc' | 'desc';
export type ReviewHistoryStatus = 'all' | 'completed' | 'cancelled' | 'open';
export type ReviewHistoryFilters = {
    status: ReviewHistoryStatus;
    sortBy: ReviewHistorySortBy;
    order: ReviewHistoryOrder;
};
export type ReviewHistoryLocation = ReviewHistoryFilters & {
    cursor?: string;
    trail: string[];
};

const uuid = z.uuid();
const START = 'start';
const MAX_TRAIL = 30;

export function parseReviewHistoryQuery(params: {
    cursor?: string;
    trail?: string;
    status?: string;
    sortBy?: string;
    order?: string;
}): ReviewHistoryLocation {
    const cursor = uuid.safeParse(params.cursor).data;
    const rawTrail = params.trail?.split(',') ?? [];
    const validTrail =
        rawTrail.length <= MAX_TRAIL &&
        rawTrail.every((part, index) => (index === 0 ? part === START : uuid.safeParse(part).success));
    return {
        status: params.status === 'completed' || params.status === 'cancelled' || params.status === 'open'
            ? params.status
            : 'all',
        sortBy: params.sortBy === 'name' ? 'name' : 'created',
        order: params.order === 'asc' ? 'asc' : 'desc',
        cursor,
        // An older page opened directly still offers a route back to the first page.
        trail: cursor ? (validTrail && rawTrail.length ? rawTrail : [START]) : [],
    };
}

export function reviewHistoryHref(state: ReviewHistoryLocation): string {
    const query = new URLSearchParams();
    if (state.status !== 'all') query.set('status', state.status);
    if (state.sortBy !== 'created') query.set('sortBy', state.sortBy);
    if (state.order !== 'desc') query.set('order', state.order);
    if (state.cursor) {
        query.set('cursor', state.cursor);
        if (state.trail.length) query.set('trail', state.trail.join(','));
    }
    const search = query.toString();
    return '/account/reviews' + (search ? '?' + search : '');
}

export function nextReviewHistoryPage(state: ReviewHistoryLocation, nextCursor: string): ReviewHistoryLocation {
    return {
        ...state,
        cursor: nextCursor,
        trail: [...state.trail, state.cursor ?? START],
    };
}

export function previousReviewHistoryPage(state: ReviewHistoryLocation): ReviewHistoryLocation {
    const previous = state.trail[state.trail.length - 1];
    return {
        ...state,
        cursor: previous && previous !== START ? previous : undefined,
        trail: state.trail.slice(0, -1),
    };
}
