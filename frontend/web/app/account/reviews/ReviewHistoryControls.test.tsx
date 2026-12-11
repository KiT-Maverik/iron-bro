import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReviewHistoryControlsView } from './ReviewHistoryControlsView';
import type { ReviewHistoryFilters } from './reviewHistoryQuery';

const styles = {
    controls: 'controls',
    selectShell: 'selectShell',
    selectPrefix: 'selectPrefix',
    select: 'select',
    statusSelect: 'statusSelect',
    sortControls: 'sortControls',
    sortSelect: 'sortSelect',
    direction: 'direction',
    directionLabel: 'directionLabel',
    directionHidden: 'directionHidden',
};

const render = (selected: ReviewHistoryFilters) =>
    renderToStaticMarkup(createElement(ReviewHistoryControlsView, { selected, onChange: () => undefined, styles }));

test('review controls render fixed prefixes inside native selects, with unchanged dropdown option names', () => {
    const html = render({ status: 'all', sortBy: 'created', order: 'desc' });
    assert.match(html, /<label[^>]*><span[^>]*>Show<\/span><select[^>]*>/);
    assert.match(html, /<label[^>]*><span[^>]*>Sort by<\/span><select[^>]*>/);
    for (const [value, label] of [
        ['all', 'All'], ['completed', 'Completed'], ['cancelled', 'Cancelled'], ['open', 'Open'],
        ['created', 'Created'], ['name', 'Name'],
    ]) {
        assert.ok(html.includes(`<option value="${value}"${value === 'all' || value === 'created' ? ' selected=""' : ''}>${label}</option>`));
    }
    assert.doesNotMatch(html, /<option[^>]*>(?:Show|Sort by) /);
    assert.doesNotMatch(html, /disabled/);
});

test('changing selections does not replace fixed prefixes or alter select dimensions', () => {
    const current = render({ status: 'open', sortBy: 'name', order: 'asc' });
    const original = render({ status: 'completed', sortBy: 'created', order: 'desc' });
    for (const markup of [current, original]) {
        assert.match(markup, /<span[^>]*>Show<\/span>/);
        assert.match(markup, /<span[^>]*>Sort by<\/span>/);
        assert.match(markup, /class="[^"]*statusSelect[^"]*"/);
        assert.match(markup, /class="[^"]*sortSelect[^"]*"/);
        assert.doesNotMatch(markup, /disabled/);
    }
    assert.match(current, /<option value="open" selected="">Open<\/option>/);
    assert.match(current, /<option value="name" selected="">Name<\/option>/);
    assert.match(current, /Switch to descending/);
    assert.match(original, /<option value="completed" selected="">Completed<\/option>/);
    assert.match(original, /Switch to ascending/);
});
