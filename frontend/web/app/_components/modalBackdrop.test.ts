import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isModalBackdropClick, shouldDismissBackdropPress } from './modalBackdrop';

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
    assert.equal(isModalBackdropClick(new EventTarget(), dialog, 50, 250), false);
});

test('text selection started inside and released on backdrop does not dismiss', () => {
    const startedInside = isModalBackdropClick(dialog, dialog, 250, 300);
    const releasedOutside = isModalBackdropClick(dialog, dialog, 450, 300);
    assert.equal(shouldDismissBackdropPress(startedInside, releasedOutside, releasedOutside), false);
});

test('backdrop press must both start and end outside the dialog', () => {
    assert.equal(shouldDismissBackdropPress(true, true, true), true);
    assert.equal(shouldDismissBackdropPress(true, false, true), false);
    assert.equal(shouldDismissBackdropPress(true, true, false), false);
    assert.equal(shouldDismissBackdropPress(false, false, false), false);
    // A pointer gesture cancelled before release cannot close the dialog.
    assert.equal(shouldDismissBackdropPress(false, true, true), false);
});
