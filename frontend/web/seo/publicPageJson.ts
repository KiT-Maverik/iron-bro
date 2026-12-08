import { getReporter, getSignal, getSignalSet, listReporters, listSignalSets, listSignals } from '@iron-bro/api';
import {
    DEFAULT_PAGE_SIZE,
    ListSignalSets_Input_Schema,
    PaginationPage_Schema,
    PaginationPageSize_Schema,
} from '@iron-bro/contracts/api';
import { aboutContent } from '../content/about.content';
import {
    benchmarkAreas,
    benchmarkReports,
    benchmarks,
    findBenchmark,
    reportsForBenchmark,
    resolveBenchmarkReport,
} from '../content/benchmarks.content';
import { buildForGoodPageContent } from '../content/buildForGood.content';
import { donatePageContent } from '../content/donate.content';
import { hallOfFameContent } from '../content/hallOfFame.content';
import { homePageContent } from '../content/home.content';
import { qaContent } from '../content/qa.content';
import { reportContent } from '../content/report.content';
import { useCasesContent } from '../content/useCases.content';
import { resolveCatalogFilters, resolveCatalogPagination } from '../app/signals/_utils/catalog';
import { serverCatalogListOptions, serverCatalogOptions } from './serverCatalog';

/** This loader only calls the existing anonymous public visitor API. */
export async function loadPublicPageJson(segments: string[], query: URLSearchParams): Promise<unknown | undefined> {
    if (segments.length === 1) {
        switch (segments[0]) {
            case 'home':
                return homePageContent;
            case 'about':
                return aboutContent;
            case 'qa':
                return qaContent;
            case 'use-cases':
                return useCasesContent;
            case 'build-for-good':
                return buildForGoodPageContent;
            case 'donate':
                return donatePageContent;
            case 'report':
                return reportContent;
            case 'benchmarks':
                return { benchmarks, areas: benchmarkAreas, publishedReports: benchmarkReports };
            case 'hall-of-fame': {
                const rawOffset = query.get('offset');
                const offset = rawOffset !== null && /^(0|[1-9]\d*)$/.test(rawOffset) ? Number(rawOffset) : 0;
                if (!Number.isSafeInteger(offset) || offset > 10000) return undefined;
                return listReporters({ limit: DEFAULT_PAGE_SIZE, offset }, serverCatalogListOptions);
            }
            case 'signals': {
                const params = Object.fromEntries(query.entries());
                const filters = resolveCatalogFilters(params);
                const { page, pageSize } = resolveCatalogPagination(params);
                return listSignals({ ...filters, page, limit: pageSize }, serverCatalogListOptions);
            }
            case 'sets': {
                const params = Object.fromEntries(query.entries());
                const pageSize = PaginationPageSize_Schema.parse(params.pageSize);
                const pageResult =
                    typeof params.page === 'string' && /^[1-9]\d*$/.test(params.page)
                        ? PaginationPage_Schema.safeParse(params.page)
                        : null;
                const page = pageResult?.success ? pageResult.data : 1;
                const input = {
                    limit: pageSize,
                    page,
                    type: params.type,
                    category: params.category,
                    area: params.area,
                    languages: params.languages,
                    frameworks: params.frameworks,
                    sortBy: params.sortBy,
                    sortOrder: params.sortOrder,
                };
                const parsed = ListSignalSets_Input_Schema.safeParse(input);
                return listSignalSets(
                    serverCatalogListOptions,
                    parsed.success ? parsed.data : { limit: pageSize, page },
                );
            }
        }
    }
    if (segments.length === 2) {
        const [kind, id] = segments;
        if (!id || id.length > 160) return undefined;
        switch (kind) {
            case 'signals':
                return getSignal({ id }, serverCatalogOptions);
            case 'hall-of-fame':
                return getReporter({ id }, serverCatalogListOptions);
            case 'sets': {
                const set = await getSignalSet({ id }, serverCatalogOptions);
                const params = Object.fromEntries(query.entries());
                const pagination = resolveCatalogPagination(params);
                // The set page always selects this UUID, never a caller-supplied setId.
                const filters = {
                    ...resolveCatalogFilters({ ...params, category: params.category ?? 'all', setId: set.id }),
                    setId: set.id,
                };
                const signals = await listSignals(
                    { ...filters, page: pagination.page, limit: pagination.pageSize },
                    serverCatalogListOptions,
                );
                return { set, signals };
            }
            case 'benchmarks': {
                const benchmark = findBenchmark(id);
                return benchmark ? { ...benchmark, reports: reportsForBenchmark(benchmark) } : undefined;
            }
        }
    }
    if (segments.length === 3 && segments[0] === 'benchmarks') {
        const benchmark = findBenchmark(segments[1]!);
        return benchmark ? resolveBenchmarkReport(benchmark, segments[2]!) : undefined;
    }
    return undefined;
}
