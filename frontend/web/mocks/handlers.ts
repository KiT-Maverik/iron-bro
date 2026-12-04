import { http, HttpResponse } from 'msw';

import { apiModule, visitorRoute } from '@iron-bro/api';
import {
    GetSignal_Input_Schema,
    GetSignal_Output_Schema,
    ListSignals_Input_Schema,
    catalogFacetKeys,
    PublicCatalogListSignals_Output_Schema,
    makeListCursor,
    parseListCursor,
    ListSignalSets_Input_Schema,
    ListSignalSets_Output_Schema,
    GetSignalSet_Output_Schema,
    PublicSignalSummary_Schema,
    GetSignalSetAnalytics_Output_Schema,
    ListBooks_Output_Schema,
    GetBook_Output_Schema,
    GetReporter_Input_Schema,
    ListReporters_Input_Schema,
    ListReporters_Output_Schema,
} from '@iron-bro/contracts/api';

import { mockSignals } from './fixtures';
import { mockSignalSets } from './sets';

const apiOrigin = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const listEndpoint = new URL(`${apiModule.visitor}${visitorRoute.signal.index}`, apiOrigin).toString();
const setsEndpoint = new URL(`${apiModule.visitor}${visitorRoute.set.index}`, apiOrigin).toString();
const booksEndpoint = new URL(`${apiModule.visitor}${visitorRoute.book.index}`, apiOrigin).toString();
const mockBook = {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'development-book',
    title: 'Development book example',
    authors: ['Example author'],
    coverUrl: null,
    publicationYear: null,
    signalSetId: '00000000-0000-4000-8000-000000000044',
    subtitle: null,
    description: 'Development-only catalog illustration.',
    authorDescription: null,
    url: null,
    isbn: null,
};
const reportersEndpoint = new URL(`${apiModule.visitor}${visitorRoute.reporter.index}`, apiOrigin).toString();

const summary = (signal: (typeof mockSignals)[number]) =>
    PublicSignalSummary_Schema.parse({
        id: signal.id,
        slug: signal.slug,
        index: signal.index,
        code: signal.code,
        name: signal.name,
        summary: signal.summary,
        source: signal.source,
        category: signal.category,
        areas: signal.areas,
        architectureStyles: signal.architectureStyles,
        languages: signal.languages,
        frameworks: signal.frameworks,
    });

export const signalHandlers = [
    http.get(booksEndpoint, () =>
        HttpResponse.json(
            ListBooks_Output_Schema.parse({
                books: [
                    {
                        id: mockBook.id,
                        slug: mockBook.slug,
                        title: mockBook.title,
                        authors: mockBook.authors,
                        coverUrl: mockBook.coverUrl,
                        publicationYear: mockBook.publicationYear,
                        signalSetId: mockBook.signalSetId,
                    },
                ],
            }),
        ),
    ),
    http.get(`${booksEndpoint}/:slug`, ({ params }) =>
        params.slug === mockBook.slug
            ? HttpResponse.json(GetBook_Output_Schema.parse(mockBook))
            : HttpResponse.json({ code: 'BOOK_NOT_FOUND', message: 'Book not found' }, { status: 404 }),
    ),
    http.get(`${setsEndpoint}/:id/analytics`, ({ params }) => {
        const set = mockSignalSets.find((item) => item.id === params.id || item.slug === params.id);
        if (!set) return HttpResponse.json({ code: 'SET_NOT_FOUND', message: 'Signal set not found' }, { status: 404 });
        return HttpResponse.json(
            GetSignalSetAnalytics_Output_Schema.parse({
                setId: set.id,
                available: false,
                setPageRequests: null,
                issuedChecks: null,
                checked: null,
                suspected: null,
                confirmed: null,
                falsePositive: null,
                confirmationRate: null,
            }),
        );
    }),
    http.get(`${setsEndpoint}/:id`, ({ params }) => {
        const set = mockSignalSets.find((item) => item.id === params.id);
        if (!set) return HttpResponse.json({ code: 'SET_NOT_FOUND', message: 'Signal set not found' }, { status: 404 });
        const signals = mockSignals
            .filter((s) => set.signalIds.includes(s.id))
            .map((s) => PublicSignalSummary_Schema.parse(s));
        const counts = new Map<string, number>();
        for (const signal of signals) counts.set(signal.category, (counts.get(signal.category) ?? 0) + 1);
        return HttpResponse.json(
            GetSignalSet_Output_Schema.parse({
                id: set.id,
                slug: set.slug,
                name: set.name,
                description: set.description,
                type: set.type,
                signals,
                signalCount: signals.length,
                areas: [...new Set(signals.flatMap((signal) => signal.areas))].sort(),
                categories: [...counts].map(([category, count]) => ({ category, count })),
            }),
        );
    }),
    http.get(setsEndpoint, ({ request }) => {
        const params = new URL(request.url).searchParams;
        if ([...new Set(params.keys())].some((key) => params.getAll(key).length > 1)) {
            return HttpResponse.json(
                { code: 'INVALID_ARGUMENTS', message: 'Invalid signal set pagination' },
                { status: 400 },
            );
        }
        const parsed = ListSignalSets_Input_Schema.safeParse(Object.fromEntries(params));
        if (!parsed.success) {
            return HttpResponse.json(
                { code: 'INVALID_ARGUMENTS', message: 'Invalid signal set pagination' },
                { status: 400 },
            );
        }
        const { limit, page = 1, type, category, area, languages, frameworks } = parsed.data;
        const entries = mockSignalSets
            .filter((set) => {
                if (type && type !== set.type) return false;
                if (!category && !area && !languages && !frameworks) return true;
                const members = mockSignals.filter((signal) => set.signalIds.includes(signal.id));
                return members.some(
                    (signal) =>
                        (!category || signal.category === category) &&
                        (!area || signal.areas.includes(area)) &&
                        (!languages ||
                            signal.languages.includes(languages) ||
                            (languages !== 'agnostic' && signal.languages.includes('agnostic'))) &&
                        (!frameworks ||
                            signal.frameworks.includes(frameworks) ||
                            (frameworks !== 'agnostic' && signal.frameworks.includes('agnostic'))),
                );
            })
            .map((set) => {
                const members = mockSignals.filter((signal) => set.signalIds.includes(signal.id));
                const unique = (items: string[]) => [...new Set(items)].sort();
                const facet = (key: (typeof catalogFacetKeys)[number]) =>
                    unique(members.flatMap((signal) => [...signal[key]]));
                return {
                    id: set.id,
                    slug: set.slug,
                    name: set.name,
                    description: set.description,
                    type: set.type,
                    signalCount: members.length,
                    categories: unique(members.map((signal) => signal.category)),
                    areas: unique(members.flatMap((signal) => [...signal.areas])),
                    architectureStyles: facet('architectureStyles'),
                    languages: facet('languages'),
                    frameworks: facet('frameworks'),
                    runtimes: facet('runtimes'),
                    ecosystems: facet('ecosystems'),
                    tools: facet('tools'),
                    agentEnvironments: facet('agentEnvironments'),
                };
            })
            .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
        return HttpResponse.json(
            ListSignalSets_Output_Schema.parse({
                sets: entries.slice((page - 1) * limit, page * limit),
                totalCount: entries.length,
            }),
        );
    }),
    http.get(listEndpoint, ({ request }) => {
        const params = new URL(request.url).searchParams;
        // Match the strict backend contract rather than silently accepting duplicate parameters.
        if ([...new Set(params.keys())].some((key) => params.getAll(key).length > 1)) {
            return HttpResponse.json(
                { code: 'INVALID_ARGUMENTS', message: 'Invalid category or pagination' },
                { status: 400 },
            );
        }

        const parsed = ListSignals_Input_Schema.safeParse(Object.fromEntries(params));
        if (!parsed.success) {
            return HttpResponse.json(
                { code: 'INVALID_ARGUMENTS', message: 'Invalid category or pagination' },
                { status: 400 },
            );
        }

        const { category, area, setId, limit, cursor, page: requestedPage } = parsed.data;
        const set = mockSignalSets.find((item) => item.id === setId);
        const categoryCodes = ListSignals_Input_Schema.shape.category.unwrap().options;
        const compare = (
            a: { category: string; index: number; id: string },
            b: { category: string; index: number; id: string },
        ) =>
            categoryCodes.indexOf(a.category as (typeof categoryCodes)[number]) -
                categoryCodes.indexOf(b.category as (typeof categoryCodes)[number]) ||
            a.index - b.index ||
            a.id.localeCompare(b.id);
        const after = cursor ? parseListCursor(cursor, parsed.data) : null;
        const matching = mockSignals
            .filter(
                (signal) =>
                    (!category || signal.category === category) &&
                    (!area || signal.areas.includes(area)) &&
                    (!setId || (set ? set.signalIds.includes(signal.id) : false)) &&
                    catalogFacetKeys.every((key) => {
                        const selected = parsed.data[key];
                        if (!selected) return true;
                        return (
                            signal[key].includes(selected) ||
                            (selected !== 'agnostic' &&
                                (key === 'architectureStyles' || key === 'languages' || key === 'frameworks') &&
                                signal[key].includes('agnostic'))
                        );
                    }),
            )
            .sort(compare);

        const totalCount = matching.length;
        const remaining = after ? matching.filter((signal) => compare(signal, after) > 0) : matching;
        const offset = requestedPage ? (requestedPage - 1) * limit : 0;
        const page = remaining.slice(offset, offset + limit);
        return HttpResponse.json(
            PublicCatalogListSignals_Output_Schema.parse({
                signals: page.map(summary),
                totalCount,
                nextCursor:
                    remaining.length > offset + limit && page.length
                        ? makeListCursor(page[page.length - 1]!, parsed.data)
                        : null,
            }),
        );
    }),

    http.get(`${listEndpoint}/:id`, ({ params }) => {
        const parsed = GetSignal_Input_Schema.safeParse({ id: params.id });
        if (!parsed.success) {
            return HttpResponse.json(
                { code: 'INVALID_ARGUMENTS', message: 'Invalid signal identifier' },
                { status: 400 },
            );
        }

        const signal = mockSignals.find((entry) => entry.id === parsed.data.id || entry.slug === parsed.data.id);
        if (!signal) {
            return HttpResponse.json({ code: 'SIGNAL_NOT_FOUND', message: 'Signal not found' }, { status: 404 });
        }
        return HttpResponse.json(
            GetSignal_Output_Schema.parse({
                ...signal,
                // Development mocks carry no real metrics. Never invent public credibility data.
                statistics: {
                    available: false,
                    delivery: {},
                    checkStatus: {},
                    finding: {},
                    userVerdict: {},
                    fixStatus: {},
                    userNote: {},
                    signalFeedback: {},
                },
            }),
        );
    }),
    // Development mocks never invent personal names or attribute real signals to fake people.
    http.get(reportersEndpoint, ({ request }) => {
        const query = new URL(request.url).searchParams;
        if (
            [...new Set(query.keys())].some((key) => query.getAll(key).length > 1) ||
            !ListReporters_Input_Schema.safeParse(Object.fromEntries(query)).success
        ) {
            return HttpResponse.json(
                { code: 'INVALID_ARGUMENTS', message: 'Invalid reporter pagination' },
                { status: 400 },
            );
        }
        return HttpResponse.json(ListReporters_Output_Schema.parse({ reporters: [], total: 0, hasMore: false }));
    }),
    http.get(`${reportersEndpoint}/:id`, ({ params, request }) => {
        const query = new URL(request.url).searchParams;
        const parsed = GetReporter_Input_Schema.safeParse({ ...Object.fromEntries(query), id: params.id });
        if (!parsed.success) return HttpResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400 });
        return HttpResponse.json({ code: 'REPORTER_NOT_FOUND', message: 'Reporter not found' }, { status: 404 });
    }),
] as const;
