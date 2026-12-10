import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isModalBackdropClick } from './modalBackdrop';

const dialog = {
    getBoundingClientRect: () => ({ left: 100, right: 400, top: 200, bottom: 500 }),
} as HTMLDialogElement;

test('click outside dialog bounds is a backdrop click', () => {
    assert.equal(isModalBackdropClick(dialog, dialog, 50, 250), true);
    assert.equal(isModalBackdropClick(dialog, dialog, 450, 250), true);
    assert.equal(isModalBackdropClick(dialog, dialog, 250, 150), true);
    assert.equal(isModalBackdropClick(dialog, dialog, 250, 550), true);
});

test('click on dialog padding or children must not close the modal', () => {
    assert.equal(isModalBackdropClick(dialog, dialog, 250, 300), false);
    assert.equal(isModalBackdropClick({}, dialog, 50, 250), false);
});
