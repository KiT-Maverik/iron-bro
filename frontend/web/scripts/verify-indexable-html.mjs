#!/usr/bin/env node
/** Integration smoke check for server-rendered HTML, without executing browser JavaScript. */
import assert from 'node:assert/strict';

const base = process.env.SEO_SMOKE_BASE_URL;
if (!base) {
    console.error('Set SEO_SMOKE_BASE_URL to a deployed Iron Bro website (not the Express backend).');
    process.exitCode = 1;
} else {
    const optional = [
        ['signal', process.env.SEO_SMOKE_SIGNAL_PATH],
        ['book', process.env.SEO_SMOKE_BOOK_PATH],
        ['set', process.env.SEO_SMOKE_SET_PATH],
    ].filter((entry) => entry[1]);
    const routes = [
        ['home', '/'],
        ['signals catalog', '/signals'],
        ['sets catalog', '/sets'],
        ['book library', '/library'],
        ...optional,
    ];

    for (const [name, path] of routes) {
        const url = new URL(path, base);
        const response = await fetch(url, { headers: { accept: 'text/html' }, redirect: 'follow' });
        assert.equal(response.status, 200, name + ': expected 200 at ' + url);
        const html = await response.text();
        assert.match(html, /<title>[^<]+<\/title>/i, name + ': missing title');
        assert.match(html, /<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/i, name + ': missing server-rendered H1');
        assert.doesNotMatch(html, /<meta[^>]+name=["']robots["'][^>]+noindex/i, name + ': noindex');
        assert.doesNotMatch(
            html,
            /<(?:p|div)[^>]+role=["']status["'][^>]*>Loading /i,
            name + ': client-only loading content',
        );
        if (name === 'home') {
            assert.ok(html.includes('AI-generated code deserves better questions.'), 'homepage copy missing');
            assert.ok(html.includes('application/ld+json'), 'homepage structured data missing');
        }
        if (path !== '/') assert.ok(html.includes('rel="canonical"'), name + ': no canonical link');
        console.log('✓ ' + name + ': ' + url.pathname);
    }
}
