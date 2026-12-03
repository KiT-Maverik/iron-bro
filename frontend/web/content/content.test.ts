import { apiModule, visitorRoute } from '@iron-bro/api';
import { GetSignal_Output_Schema, PublicSignalSummary_Schema } from '@iron-bro/contracts/api';

import assert from 'node:assert/strict';
import test from 'node:test';

import { GET as getHomeJson, dynamic as homeMode } from '../app/api/agents/home/route';
import { GET as getQaJson, dynamic as qaMode } from '../app/api/agents/qa/route';
import { GET as getAboutJson, dynamic as aboutMode } from '../app/api/agents/about/route';
import { aboutContent } from './about.content';
import { homePageContent } from './home.content';
import { hallOfFameContent } from './hallOfFame.content';
import { qaContent } from './qa.content';

test('each human page has an independent, JSON-serializable canonical data source', () => {
    assert.ok(!Object.hasOwn(homePageContent, 'faq'), 'Q&A must not be embedded in home');
    assert.ok(qaContent.seo.title);
    assert.ok(homePageContent.seo.title);
    assert.ok(hallOfFameContent.seo.title);

    assert.ok(aboutContent.seo.title);

    for (const content of [homePageContent, qaContent, aboutContent, hallOfFameContent]) {
        assert.deepEqual(JSON.parse(JSON.stringify(content)), content);
    }
});

test('agent routes return the exact source objects as public JSON', async () => {
    assert.equal(homeMode, 'force-static');
    assert.equal(qaMode, 'force-static');
    assert.equal(aboutMode, 'force-static');

    for (const [getJson, expected] of [
        [getHomeJson, homePageContent],
        [getQaJson, qaContent],
        [getAboutJson, aboutContent],
    ] as const) {
        const response = getJson();
        assert.equal(response.status, 200);
        assert.match(response.headers.get('content-type') ?? '', /application\/json/);
        assert.deepEqual(await response.json(), expected);
    }
});

test('public homepage JSON describes an optional MCP connection without claiming readiness', async () => {
    const { integration } = homePageContent.agentNative;
    assert.equal(integration.id, 'iron-bro-mcp');
    assert.equal(integration.connection.protocol, 'MCP');
    assert.equal(integration.connection.transport, 'Streamable HTTP');
    assert.equal(integration.connection.endpointPath, '/api/mcp');
    assert.equal(integration.availability.status, 'under-development');
    assert.equal(integration.optional, true);
    assert.equal(integration.requiresUserApproval, true);
    assert.ok(integration.description);

    const response = getHomeJson();
    const payload = await response.json();
    assert.deepEqual(payload.agentNative.integration, integration);
});

test('agent homepage discovers both public signal endpoints without inventing a same-origin API', async () => {
    const { publicCatalogApi: catalog, integration } = homePageContent.agentNative;
    assert.equal(catalog.id, 'iron-bro-public-signal-catalog');
    assert.equal(catalog.connection.protocol, 'HTTP');
    assert.equal(catalog.connection.mediaType, 'application/json');
    assert.equal(catalog.connection.origin.kind, 'separate-express-backend');
    assert.equal(catalog.connection.origin.configurationVariable, 'NEXT_PUBLIC_API_BASE_URL');
    assert.equal(catalog.connection.origin.configuredBaseUrl, process.env.NEXT_PUBLIC_API_BASE_URL || null);
    assert.equal(catalog.access.authenticationRequired, false);
    assert.equal(catalog.access.reportingRequired, false);
    assert.equal(catalog.access.readOnly, true);
    assert.equal(catalog.access.createsReviewSession, false);
    assert.equal(catalog.availability.status, 'backend-dependent');

    const { list, detail } = catalog.endpoints;
    assert.equal(list.method, 'GET');
    assert.equal(list.path, `${apiModule.visitor}${visitorRoute.signal.index}`);
    assert.equal(list.query.category.required, false);
    assert.equal(list.query.setId.required, false);
    assert.equal(catalog.endpoints.sets.path, `${apiModule.visitor}${visitorRoute.set.index}`);
    assert.deepEqual([list.query.limit.default, list.query.limit.min, list.query.limit.max], [20, 1, 50]);
    assert.equal(list.query.cursor.required, false);
    assert.equal(list.response.signals.type, 'array');
    assert.deepEqual(
        [...list.response.signals.itemFields].sort(),
        Object.keys(PublicSignalSummary_Schema.shape).sort(),
    );
    assert.equal(list.response.nextCursor.type, 'string|null');
    assert.equal(detail.method, 'GET');
    assert.equal(detail.pathTemplate, `${apiModule.visitor}${visitorRoute.signal.getById('{id}')}`);
    assert.equal(detail.pathParameters.id.required, true);
    assert.equal(detail.response.type, 'object');
    assert.deepEqual([...detail.response.fields].sort(), Object.keys(GetSignal_Output_Schema.shape).sort());
    assert.equal(detail.notFoundStatus, 404);

    // Public HTTP discovery is independent of the optional, not-yet-ready MCP service.
    assert.equal(integration.availability.status, 'under-development');
    assert.equal(integration.connection.endpointPath, '/api/mcp');

    const response = await getHomeJson().json();
    assert.deepEqual(response.agentNative.publicCatalogApi, catalog);
});

test('navigation and calls to action resolve to existing human pages', () => {
    // The header is page-level navigation only; section anchors remain available in page CTAs.
    assert.deepEqual(
        homePageContent.navbar.links.map(({ href }) => href),
        ['/signals', '/sets', '/library', '/hall-of-fame', '/qa', '/about'],
    );

    const homeSections = new Set<string>([
        homePageContent.hero.id,
        homePageContent.philosophy.id,
        homePageContent.workflow.id,
        homePageContent.agentNative.id,
        homePageContent.pricing.id,
    ]);

    const links = [
        homePageContent.navbar.brand,
        ...homePageContent.navbar.links,
        homePageContent.hero.actions.secondary,
        homePageContent.pricing.plans.free.action,
        homePageContent.privacy.action,
        homePageContent.footer.backToTop,
    ];

    for (const { href } of links) {
        if (
            href === '/' ||
            href === '/qa' ||
            href === '/about' ||
            href === '/signals' ||
            href === '/sets' ||
            href === '/library' ||
            href === '/hall-of-fame'
        )
            continue;

        const fragment = href.startsWith('/#') ? href.slice(2) : href.startsWith('#') ? href.slice(1) : null;
        assert.ok(fragment && homeSections.has(fragment), 'Unknown navigation destination: ' + href);
    }

    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Q&A')?.href, '/qa');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'About')?.href, '/about');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Signals')?.href, '/signals');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Sets')?.href, '/sets');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Hall of Fame')?.href, '/hall-of-fame');
    assert.equal(homePageContent.hero.actions.primary.kind, 'copy-agent-prompt');
    assert.ok(homePageContent.hero.actions.primary.label);
    assert.ok(homePageContent.hero.actions.primary.copiedLabel);
    assert.ok(homePageContent.hero.actions.primary.successMessage);
    assert.ok(homePageContent.hero.actions.primary.fallbackMessage);
    assert.equal(homePageContent.hero.actions.secondary.href, '/signals');
    assert.equal(homePageContent.pricing.plans.free.action.href, '/qa');
    assert.equal(homePageContent.privacy.action.href, '/qa');
});

test('Q&A questions keep stable unique IDs for page anchors and agent use', () => {
    assert.ok(qaContent.items.length > 0);
    assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);
    for (const item of qaContent.items) {
        assert.ok(item.question.trim());
        assert.ok(item.answer.trim());
        assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
});

test('Hall of Fame copy and public API discovery keep contributor privacy explicit', () => {
    const { reporters } = homePageContent.agentNative.publicCatalogApi.endpoints;
    assert.equal(reporters.list.path, `${apiModule.visitor}${visitorRoute.reporter.index}`);
    assert.equal(reporters.detail.pathTemplate, `${apiModule.visitor}${visitorRoute.reporter.getById('{id}')}`);
});

test('About page introduces the creator and offers a real LinkedIn contact', async () => {
    assert.match(aboutContent.experience.value, /20 years/);
    assert.ok(aboutContent.introduction.some((paragraph) => paragraph.includes('AI')));
    assert.ok(aboutContent.project.paragraphs.length > 0);
    assert.equal(aboutContent.contact.action.href, 'https://www.linkedin.com/in/orlovn/');
    assert.deepEqual(await getAboutJson().json(), aboutContent);
});
