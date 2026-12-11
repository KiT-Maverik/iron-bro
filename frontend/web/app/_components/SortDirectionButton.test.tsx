import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SortDirectionButton } from './SortDirectionButton';

const accountStyles = {
    button: 'account-direction',
    label: 'account-label',
    hidden: 'account-hidden',
};
const signalStyles = {
    button: 'signal-direction',
    label: 'signal-label',
    hidden: 'signal-hidden',
};

test('ASC/DESC button uses the supplied page styles and accessible direction text', () => {
    const asc = renderToStaticMarkup(
        createElement(SortDirectionButton, {
            order: 'asc',
            onChange: () => undefined,
            classes: accountStyles,
            disabled: true,
        }),
    );
    assert.match(asc, /class="account-direction"/);
    assert.match(asc, /class="account-label"/);
    assert.match(asc, /class="account-hidden"/);
    assert.match(asc, /disabled=""/);
    assert.match(asc, /Sort direction: ascending. Switch to descending/);
    assert.match(asc, /ASC/);

    const desc = renderToStaticMarkup(
        createElement(SortDirectionButton, {
            order: 'desc',
            onChange: () => undefined,
            classes: signalStyles,
        }),
    );
    assert.match(desc, /class="signal-direction"/);
    assert.match(desc, /class="signal-label"/);
    assert.match(desc, /Sort direction: descending. Switch to ascending/);
    assert.match(desc, /DESC/);
    assert.doesNotMatch(desc, /signal-hidden/);
});

test('ASC/DESC toggle switches in both directions through the same handler', () => {
    const selected: string[] = [];
    for (const order of ['asc', 'desc'] as const) {
        const element = SortDirectionButton({
            order,
            classes: signalStyles,
            onChange: (next) => selected.push(next),
        });
        element.props.onClick();
    }
    assert.deepEqual(selected, ['desc', 'asc']);
});
