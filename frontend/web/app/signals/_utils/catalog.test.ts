import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveSetDirectoryFilters } from '../../sets/setFilters';
import { nextMultiSelectValues } from '../../reviews/profiles/multiSelectSelection';
import { signalAreas } from './categories';
import { areaLabel } from './categoryLabel';
import {
    catalogSearchQuery,
    catalogPageCount,
    CATALOG_PAGE_SIZES,
    resolveCatalogPagination,
    resolveCatalogFilters,
    hasActiveCatalogFilters,
    hasClearableCatalogFilters,
    areCatalogFiltersEqual,
    catalogFacetSelection,
    applyCatalogFacetDraft,
    applyCatalogSortDraft,
    updateCatalogDraftFilter,
    appliedCatalogUrl,
} from './catalog';

const defaultSort = { sortBy: 'publishedAt', sortOrder: 'desc' } as const;

test('the server shows all categories for unfiltered requests', () => {
    assert.deepEqual(resolveCatalogFilters({}), defaultSort);
    assert.deepEqual(resolveCatalogFilters({ category: 'ARC' }), { category: 'ARC', ...defaultSort });
    assert.deepEqual(resolveCatalogFilters({ area: 'mcp' }), { area: 'mcp', ...defaultSort });
    assert.deepEqual(resolveCatalogFilters({ category: 'all' }), defaultSort);
    assert.equal(catalogSearchQuery(resolveCatalogFilters({})), '');
    assert.deepEqual(resolveCatalogFilters({ category: 'invalid' }), defaultSort);
    assert.deepEqual(resolveCatalogFilters({ category: ['AIE', 'ARC'] }), defaultSort);
    assert.equal(catalogSearchQuery(resolveCatalogFilters({ category: 'all' }), true), 'category=all');
});

test('catalog search params preserve independent technology facets and reject arrays', () => {
    const selected = resolveCatalogFilters({
        category: 'ARC',
        area: 'frontend',
        languages: 'typescript',
        frameworks: 'react',
        runtimes: 'nodejs',
        tools: 'eslint',
    });
    assert.deepEqual(selected, {
        ...defaultSort,
        category: 'ARC',
        area: 'frontend',
        languages: 'typescript',
        frameworks: 'react',
        runtimes: 'nodejs',
        tools: 'eslint',
    });
    assert.equal(
        catalogSearchQuery(selected),
        'category=ARC&area=frontend&languages=typescript&frameworks=react&runtimes=nodejs&tools=eslint',
    );
    assert.deepEqual(resolveCatalogFilters({ languages: ['typescript', 'python'] }), defaultSort);
    assert.deepEqual(resolveCatalogFilters({ frameworks: 'agnostic' }), {
        frameworks: 'agnostic',
        ...defaultSort,
    });
    assert.deepEqual(resolveCatalogFilters({ category: 'all', languages: 'typescript' }), {
        languages: 'typescript',
        ...defaultSort,
    });
});

test('Clear is inactive only when there are no active catalog restrictions', () => {
    assert.equal(hasActiveCatalogFilters({}), false);
    assert.equal(hasActiveCatalogFilters(resolveCatalogFilters({ category: 'all' })), false);
    assert.equal(hasActiveCatalogFilters(resolveCatalogFilters({})), false);
    assert.equal(hasActiveCatalogFilters(resolveCatalogFilters({ category: 'AIE' })), true);
    assert.equal(hasActiveCatalogFilters({ languages: 'typescript' }), true);
    assert.equal(hasActiveCatalogFilters({ tools: 'prettier' }), true);
    assert.equal(hasActiveCatalogFilters({ area: 'mcp' }), true);
});

test('draft selections stay local until Apply constructs one URL', () => {
    const applied = resolveCatalogFilters({});
    let draft = updateCatalogDraftFilter(applied, 'languages', 'typescript');
    draft = updateCatalogDraftFilter(draft, 'frameworks', 'react');
    draft = updateCatalogDraftFilter(draft, 'tools', 'prettier');
    assert.deepEqual(applied, defaultSort);
    assert.deepEqual(draft, {
        ...defaultSort,
        languages: 'typescript',
        frameworks: 'react',
        tools: 'prettier',
    });
    assert.equal(areCatalogFiltersEqual(applied, draft), false);
    assert.equal(
        appliedCatalogUrl(draft),
        '/signals?category=all&languages=typescript&frameworks=react&tools=prettier',
    );
    assert.equal(areCatalogFiltersEqual(draft, { ...draft }), true);
    draft = updateCatalogDraftFilter(draft, 'frameworks', 'all');
    assert.equal(draft.frameworks, undefined);
    assert.equal('frameworks' in applied, false);
});

test('Clear drafts the unfiltered URL that Apply will navigate to', () => {
    const applied = { category: 'ARC' as const, area: 'frontend' as const, languages: 'typescript' };
    const cleared = {};
    assert.equal(hasActiveCatalogFilters(applied), true);
    assert.equal(hasActiveCatalogFilters(cleared), false);
    assert.equal(areCatalogFiltersEqual(applied, cleared), false);
    assert.equal(appliedCatalogUrl(cleared), '/signals?category=all');
    assert.deepEqual(resolveCatalogFilters({ category: 'all' }), defaultSort);
});

test('reselecting the applied value disables Apply without any changes to applied state', () => {
    const applied = { category: 'AIE' as const };
    const newDraft = updateCatalogDraftFilter(applied, 'languages', 'python');
    const restoredDraft = updateCatalogDraftFilter(newDraft, 'languages', 'all');
    assert.equal(areCatalogFiltersEqual(restoredDraft, applied), true);
    assert.deepEqual(applied, { category: 'AIE' });
    assert.deepEqual(updateCatalogDraftFilter(applied, 'category', 'all'), {});
    assert.deepEqual(updateCatalogDraftFilter({}, 'category', 'ARC'), { category: 'ARC' });
    assert.deepEqual(updateCatalogDraftFilter({}, 'area', 'mcp'), { area: 'mcp' });
});

test('Clear starts disabled for all categories and becomes enabled after an explicit selection', () => {
    const initial = resolveCatalogFilters({});
    const explicitAll = resolveCatalogFilters({ category: 'all' });
    const selectedAie = resolveCatalogFilters({ category: 'AIE' });
    assert.deepEqual(initial, defaultSort);
    assert.deepEqual(explicitAll, defaultSort);
    assert.deepEqual(selectedAie, { category: 'AIE', ...defaultSort });
    assert.equal(hasClearableCatalogFilters(initial, initial), false);
    assert.equal(hasClearableCatalogFilters(explicitAll, initial), false);
    assert.equal(hasClearableCatalogFilters(selectedAie, initial), true);
    assert.equal(hasClearableCatalogFilters(initial, selectedAie), true);
    assert.equal(hasClearableCatalogFilters(selectedAie, selectedAie), true);
    assert.equal(appliedCatalogUrl({}), '/signals?category=all');
});

test('Clear can reset draft and applied nondefault filters in one action', () => {
    const applied = { category: 'ARC' as const, frameworks: 'react' };
    const draft = updateCatalogDraftFilter(applied, 'languages', 'typescript');
    assert.equal(hasClearableCatalogFilters(applied, applied), true);
    assert.equal(hasClearableCatalogFilters(draft, applied), true);
    assert.equal(hasClearableCatalogFilters({ category: 'AIE' }, applied), true);
    assert.equal(hasClearableCatalogFilters({}, applied), true);
    assert.equal(hasClearableCatalogFilters({}, {}), false);
    assert.equal(appliedCatalogUrl({}), '/signals?category=all');
    assert.deepEqual(resolveCatalogFilters({ category: 'all' }), defaultSort);
});

test('Editing away from AIE keeps Clear enabled when draft returns to the applied selection', () => {
    const initial = { category: 'AIE' as const };
    const changed = updateCatalogDraftFilter(initial, 'tools', 'eslint');
    assert.equal(hasClearableCatalogFilters(changed, initial), true);
    const restored = updateCatalogDraftFilter(changed, 'tools', 'all');
    assert.equal(hasClearableCatalogFilters(restored, initial), true);
    assert.equal(hasClearableCatalogFilters({ category: 'ARC' }, initial), true);
    assert.equal(hasClearableCatalogFilters({ category: 'AIE', area: 'frontend' }, initial), true);
});

test('Review area options use alphabetical display names across Signals and Signal Sets', () => {
    const labels = signalAreas.map(areaLabel);
    assert.deepEqual(
        labels,
        [...labels].sort((left, right) => left.localeCompare(right, 'en', { sensitivity: 'base' })),
    );
    assert.equal(labels[0], 'Agent Context');
    assert.ok(labels.indexOf('Backend') < labels.indexOf('Frontend'));
    assert.equal(new Set(signalAreas).size, signalAreas.length);
});

test('numeric pagination supports four page sizes and exact page counts', () => {
    assert.deepEqual(CATALOG_PAGE_SIZES, [4, 8, 12, 24]);
    assert.equal(catalogPageCount(0, 12), 0);
    assert.equal(catalogPageCount(12, 12), 1);
    assert.equal(catalogPageCount(13, 12), 2);
    assert.equal(catalogPageCount(13, 4), 4);
    assert.equal(catalogPageCount(13, 8), 2);
    assert.equal(catalogPageCount(25, 24), 2);
});

test('URL pagination round-trips the current page and page size with category and facets', () => {
    const filters = resolveCatalogFilters({ category: 'AIE', tools: 'eslint' });
    const pagination = resolveCatalogPagination({ page: '195', pageSize: '8' });
    assert.deepEqual(pagination, { page: 195, pageSize: 8 });
    assert.equal(catalogSearchQuery(filters, false, pagination), 'category=AIE&tools=eslint&page=195&pageSize=8');
    assert.equal(
        appliedCatalogUrl(filters, pagination.pageSize),
        '/signals?category=AIE&tools=eslint&page=1&pageSize=8',
    );
    assert.equal(appliedCatalogUrl({}, 24), '/signals?category=all&page=1&pageSize=24');
});

test('malformed pagination query values fall back to safe defaults', () => {
    for (const value of ['0', '-1', '1.5', '001', '10001', 'abc', ['1', '2']]) {
        assert.equal(resolveCatalogPagination({ page: value }).page, 1);
    }
    for (const value of ['0', '13', 'abc', ['8', '12']]) {
        assert.equal(resolveCatalogPagination({ pageSize: value }).pageSize, 8);
    }
    assert.deepEqual(resolveCatalogPagination({}), { page: 1, pageSize: 8 });
    assert.deepEqual(resolveCatalogPagination({ page: '7', pageSize: '24' }), { page: 7, pageSize: 24 });
});

test('catalog filtering can remain scoped to a signal-set detail page', () => {
    const setId = '00000000-0000-4000-8000-000000000044';
    const basePath = '/sets/' + setId;
    const filters = { setId, category: 'ARC' as const, languages: 'typescript' };

    assert.equal(
        appliedCatalogUrl(filters, 8, basePath),
        basePath + '?category=ARC&setId=' + setId + '&languages=typescript&page=1&pageSize=8',
    );
    assert.equal(
        appliedCatalogUrl({ setId }, 8, basePath),
        basePath + '?category=all&setId=' + setId + '&page=1&pageSize=8',
    );
    assert.equal(areCatalogFiltersEqual({ setId }, filters), false);
    assert.equal(areCatalogFiltersEqual({ setId }, { setId }), true);
});

test('score sort URL state round-trips through reload, browser navigation and embedded set routes', () => {
    const selected = resolveCatalogFilters({
        category: 'all',
        languages: 'typescript',
        sortBy: 'performanceScore',
        sortOrder: 'desc',
    });
    assert.deepEqual(selected, { languages: 'typescript', sortBy: 'performanceScore', sortOrder: 'desc' });
    const query = catalogSearchQuery(selected, true, { page: 3, pageSize: 12 });
    assert.equal(query, 'category=all&languages=typescript&sortBy=performanceScore&page=3&pageSize=12');
    assert.deepEqual(resolveCatalogFilters(Object.fromEntries(new URLSearchParams(query))), selected);
    assert.deepEqual(resolveCatalogPagination(Object.fromEntries(new URLSearchParams(query))), {
        page: 3,
        pageSize: 12,
    });

    const revised = updateCatalogDraftFilter(selected, 'sortOrder', 'asc');
    assert.equal(revised.sortOrder, 'asc');
    assert.equal(
        appliedCatalogUrl(revised, 12),
        '/signals?category=all&languages=typescript&sortBy=performanceScore&sortOrder=asc&page=1&pageSize=12',
    );
    const changedMetric = updateCatalogDraftFilter(revised, 'sortBy', 'weight');
    assert.equal(changedMetric.sortBy, 'weight');
    assert.equal(areCatalogFiltersEqual(revised, changedMetric), false);
    assert.equal(hasClearableCatalogFilters(changedMetric, selected), true);
    const clearedSort = updateCatalogDraftFilter(changedMetric, 'sortBy', 'all');
    assert.deepEqual(clearedSort, { languages: 'typescript', ...defaultSort });
    assert.equal(hasActiveCatalogFilters({ sortBy: 'rating' }), true);

    const setId = '00000000-0000-4000-8000-000000000044';
    assert.equal(
        appliedCatalogUrl({ setId, sortBy: 'weight', sortOrder: 'desc' }, 8, '/sets/example-set'),
        '/sets/example-set?category=all&setId=' + setId + '&sortBy=weight&page=1&pageSize=8',
    );
    assert.deepEqual(resolveCatalogFilters({ category: 'all', sortBy: 'bogus', sortOrder: 'desc' }), defaultSort);
    assert.deepEqual(resolveCatalogFilters({ category: 'all', sortOrder: 'desc' }), defaultSort);
    assert.deepEqual(resolveCatalogFilters({ category: 'all', sortBy: ['weight', 'rating'] }), defaultSort);
});

test('publishedAt DESC is the implicit catalog default, including after Clear', () => {
    const initial = resolveCatalogFilters({ category: 'all' });
    assert.deepEqual(initial, defaultSort);
    assert.equal(catalogSearchQuery(initial, true), 'category=all');
    assert.equal(hasActiveCatalogFilters(initial), false);

    const ascending = updateCatalogDraftFilter(initial, 'sortOrder', 'asc');
    assert.equal(ascending.sortBy, 'publishedAt');
    assert.equal(ascending.sortOrder, 'asc');
    assert.equal(hasActiveCatalogFilters(ascending), true);
    assert.equal(catalogSearchQuery(ascending, true), 'category=all&sortBy=publishedAt&sortOrder=asc');

    const descending = updateCatalogDraftFilter(ascending, 'sortOrder', 'desc');
    assert.equal(areCatalogFiltersEqual(initial, descending), true);
    const byRating = updateCatalogDraftFilter(descending, 'sortBy', 'rating');
    assert.equal(catalogSearchQuery(byRating, true), 'category=all&sortBy=rating');
    assert.deepEqual(resolveCatalogFilters(Object.fromEntries(new URLSearchParams('category=all&sortBy=rating'))), {
        sortBy: 'rating',
        sortOrder: 'desc',
    });
    assert.deepEqual(updateCatalogDraftFilter(byRating, 'sortBy', 'all'), defaultSort);
});

test("Filters Apply and Sort Apply never commit each other's pending edits", () => {
    const applied = resolveCatalogFilters({
        category: 'ARC',
        languages: 'typescript',
        sortBy: 'rating',
        sortOrder: 'asc',
    });
    const changed = updateCatalogDraftFilter(
        updateCatalogDraftFilter(applied, 'frameworks', 'react'),
        'sortBy',
        'performanceScore',
    );
    assert.equal(areCatalogFiltersEqual(changed, applied), false);
    assert.equal(areCatalogFiltersEqual(catalogFacetSelection(changed), catalogFacetSelection(applied)), false);

    const afterFilterApply = applyCatalogFacetDraft(changed, applied);
    assert.deepEqual(afterFilterApply, {
        category: 'ARC',
        languages: 'typescript',
        frameworks: 'react',
        sortBy: 'rating',
        sortOrder: 'asc',
    });
    assert.equal(
        appliedCatalogUrl(afterFilterApply),
        '/signals?category=ARC&languages=typescript&frameworks=react&sortBy=rating&sortOrder=asc',
    );

    const afterSortApply = applyCatalogSortDraft(changed, applied);
    assert.deepEqual(afterSortApply, {
        category: 'ARC',
        languages: 'typescript',
        sortBy: 'performanceScore',
        sortOrder: 'asc',
    });
    assert.equal(
        appliedCatalogUrl(afterSortApply),
        '/signals?category=ARC&languages=typescript&sortBy=performanceScore&sortOrder=asc',
    );

    const setId = '00000000-0000-4000-8000-000000000044';
    const scoped = { ...applied, setId };
    const scopedSort = applyCatalogSortDraft({ ...changed, setId }, scoped);
    assert.equal(scopedSort.setId, setId);
    assert.equal(scopedSort.frameworks, undefined);
    const clearedFacets = applyCatalogFacetDraft({ setId }, scoped);
    assert.deepEqual(clearedFacets, { setId, sortBy: 'rating', sortOrder: 'asc' });
    assert.equal(areCatalogFiltersEqual(catalogFacetSelection(clearedFacets), { setId }), true);
});

test('publication date selection survives an unapplied draft and resolves through a URL', () => {
    const applied = resolveCatalogFilters({ category: 'all', sortBy: 'weight' });
    const draft = updateCatalogDraftFilter(applied, 'sortBy', 'publishedAt');
    assert.equal(draft.sortBy, 'publishedAt');
    assert.equal(applied.sortBy, 'weight');
    assert.equal(
        appliedCatalogUrl(applyCatalogSortDraft(draft, applied), 8),
        '/signals?category=all&page=1&pageSize=8',
    );
    assert.deepEqual(resolveCatalogFilters({ category: 'all', sortBy: 'publishedAt' }), {
        sortBy: 'publishedAt',
        sortOrder: 'desc',
    });
});

test('publication date sorting round-trips through catalog URLs and resets pagination', () => {
    const selected = resolveCatalogFilters({ category: 'all', sortBy: 'publishedAt', sortOrder: 'asc' });
    assert.deepEqual(selected, { sortBy: 'publishedAt', sortOrder: 'asc' });
    assert.equal(
        appliedCatalogUrl(selected, 8),
        '/signals?category=all&sortBy=publishedAt&sortOrder=asc&page=1&pageSize=8',
    );
    assert.equal(updateCatalogDraftFilter(defaultSort, 'sortBy', 'weight').sortBy, 'weight');
});

test('multi-select URL serialization is canonical and survives page reload and set-scoped navigation', () => {
    const selected = resolveCatalogFilters({
        category: 'ARC,AIE,AIE',
        area: 'backend,frontend',
        languages: 'typescript,python,typescript',
        frameworks: 'react,vue',
    });
    assert.deepEqual(selected, {
        category: 'AIE,ARC',
        area: 'backend,frontend',
        languages: 'python,typescript',
        frameworks: 'react,vue',
        ...defaultSort,
    });
    const path = appliedCatalogUrl(selected, 8, '/sets/clean-code');
    assert.equal(
        path,
        '/sets/clean-code?category=AIE%2CARC&area=backend%2Cfrontend&languages=python%2Ctypescript&frameworks=react%2Cvue&page=1&pageSize=8',
    );
    const restored = resolveCatalogFilters(Object.fromEntries(new URLSearchParams(path.slice(path.indexOf('?') + 1))));
    assert.deepEqual(restored, selected);
    assert.equal(areCatalogFiltersEqual(restored, { ...selected, languages: 'typescript,python' }), false);
    const draft = updateCatalogDraftFilter(selected, 'languages', 'python,typescript');
    assert.ok(areCatalogFiltersEqual(draft, selected));
    assert.deepEqual(resolveCatalogFilters({ languages: 'typescript,python' }), {
        languages: 'python,typescript',
        ...defaultSort,
    });
});

test('set directory restores valid filters independently and normalizes saved multi-select values', () => {
    const filters = resolveSetDirectoryFilters({
        type: 'book',
        category: 'ARC,AIE,AIE',
        area: 'unknown-area',
        languages: 'typescript,python,typescript',
        frameworks: ['react', 'vue'],
        tools: 'eslint,prettier',
        sortBy: 'rating',
        sortOrder: 'asc',
    });
    assert.equal(filters.type, 'book');
    assert.equal(filters.category, 'AIE,ARC');
    assert.equal(filters.area, undefined);
    assert.equal(filters.languages, 'python,typescript');
    assert.equal(filters.frameworks, undefined);
    assert.equal(filters.tools, 'eslint,prettier');
    assert.equal(filters.sortBy, 'rating');
    assert.equal(filters.sortOrder, 'asc');
    assert.equal(resolveSetDirectoryFilters({}).sortBy, 'weight');
    assert.equal(resolveSetDirectoryFilters({}).sortOrder, 'desc');
});

test('shared multi-select swaps agnostic and specific technologies, including at the selection limit', () => {
    assert.deepEqual(nextMultiSelectValues(['typescript', 'python'], 'agnostic', 2, 'agnostic'), ['agnostic']);
    assert.deepEqual(nextMultiSelectValues(['agnostic'], 'react', 1, 'agnostic'), ['react']);
    assert.deepEqual(nextMultiSelectValues(['react', 'vue'], 'angular', 2, 'agnostic'), ['react', 'vue']);
    assert.deepEqual(nextMultiSelectValues(['react', 'vue'], 'react', 2, 'agnostic'), ['vue']);
    assert.deepEqual(nextMultiSelectValues(['agnostic'], 'agnostic', 2, 'agnostic'), []);
});
