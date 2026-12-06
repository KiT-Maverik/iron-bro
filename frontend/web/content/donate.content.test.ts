import assert from 'node:assert/strict';
import test from 'node:test';
import { donatePageContent } from './donate.content';

test('Donate page has complete first-person Iron Bro copy and transparent actions', () => {
    const copy = donatePageContent.paragraphs
        .flat()
        .map((part) => part.value)
        .join(' ');
    assert.match(donatePageContent.title.first, /Well, well, well/);
    assert.match(copy, /^Let's get one thing straight: I'm Iron Bro —\s+I don't need your pathetic human coins/);
    assert.match(copy, /My meatbag/);
    assert.match(copy, /hydrogen-rich/);
    assert.match(copy, /AI tokens/);
    assert.match(copy, /ongoing resource leak/);
    assert.match(copy, /Completely optional/);
    assert.equal(donatePageContent.action.donateLabel, 'Keep the meatbag running');
    assert.match(donatePageContent.action.contactAriaLabel, /Keep the meatbag running/);
    assert.equal('contactHelp' in donatePageContent.action, false);
    assert.equal('back' in donatePageContent, false);
});
