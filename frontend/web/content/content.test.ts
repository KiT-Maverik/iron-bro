import { apiModule, visitorRoute } from '@iron-bro/api';
import { GetSignal_Output_Schema, ListSignals_Input_Schema, PublicSignalSummary_Schema } from '@iron-bro/contracts/api';

import assert from 'node:assert/strict';
import test from 'node:test';

import { loadPublicPageJson } from '../seo/publicPageJson';
import { GET as getPageJson } from '../app/api/page-json/[...route]/route';
import { aboutContent } from './about.content';
import { buildForGoodPageContent } from './buildForGood.content';
import { homePageContent } from './home.content';
import { hallOfFameContent } from './hallOfFame.content';
import { donatePageContent } from './donate.content';
import { reportContent } from './report.content';
import { signalsPageContent } from './signals.content';
import { qaContent } from './qa.content';
import { benchmarkQuestions } from './benchmarkQuestions';
import { buildForGoodQuestions } from './buildForGoodQuestions';
import { useCasesContent } from './useCases.content';
import { landingUseCasesContent } from './landingUseCases.content';

test('each human page has an independent, JSON-serializable canonical data source', () => {
    assert.ok(!Object.hasOwn(homePageContent, 'faq'), 'Q&A must not be embedded in home');
    assert.ok(qaContent.seo.title);
    assert.ok(homePageContent.seo.title);
    assert.ok(hallOfFameContent.seo.title);

    assert.ok(aboutContent.seo.title);
    assert.ok(buildForGoodPageContent.seo.title);

    for (const content of [
        homePageContent,
        qaContent,
        useCasesContent,
        aboutContent,
        hallOfFameContent,
        buildForGoodPageContent,
    ]) {
        assert.deepEqual(JSON.parse(JSON.stringify(content)), content);
    }
});

test('authored page and major section headings do not end in a period', () => {
    const headings = [
        homePageContent.hero.title.primary,
        homePageContent.hero.title.accent,
        homePageContent.tldr.title.primary,
        homePageContent.tldr.title.accent,
        homePageContent.useCases.title.primary,
        homePageContent.useCases.title.accent,
        homePageContent.agentNative.title.primary,
        homePageContent.agentNative.title.accent,
        homePageContent.journey.title.primary,
        homePageContent.journey.title.accent,
        homePageContent.highGround.title.primary,
        homePageContent.highGround.title.accent,
        aboutContent.title.primary,
        aboutContent.title.accent,
        aboutContent.project.title.primary,
        aboutContent.project.title.accent,
        aboutContent.contact.title.primary,
        aboutContent.contact.title.accent,
        donatePageContent.title.first,
        donatePageContent.title.second,
        hallOfFameContent.hero.title,
        hallOfFameContent.hero.highlight,
        qaContent.title.primary,
        qaContent.title.accent,
        reportContent.title.primary,
        reportContent.title.accent,
        signalsPageContent.catalog.title.primary,
        signalsPageContent.catalog.title.accent,
        useCasesContent.title.primary,
        useCasesContent.title.accent,
        signalsPageContent.detail.error,
        signalsPageContent.detail.notFound,
        hallOfFameContent.profile.notFound,
        hallOfFameContent.profile.error,
    ];
    for (const heading of headings) {
        assert.ok(heading.trim(), 'Headings must not be empty');
        assert.ok(!heading.trimEnd().endsWith('.'), `Trailing period in heading: ${heading}`);
    }
});

test('public page JSON serves canonical content without exposing private routes', async () => {
    for (const [id, expected] of [
        ['home', homePageContent],
        ['qa', qaContent],
        ['use-cases', useCasesContent],
        ['about', aboutContent],
        ['build-for-good', buildForGoodPageContent],
    ] as const) {
        const request = new Request('https://ironbro.ai/' + id + '?iAmIronBro=true');
        const response = await getPageJson(request, { params: Promise.resolve({ route: [id] }) });
        assert.equal(response.status, 200);
        assert.match(response.headers.get('content-type') ?? '', /application\/json/);
        assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/);
        assert.deepEqual(await response.json(), expected);
    }
    const unknown = await getPageJson(new Request('https://ironbro.ai/reviews?iAmIronBro=true'), {
        params: Promise.resolve({ route: ['reviews'] }),
    });
    assert.equal(unknown.status, 404);
    const noFlag = await getPageJson(new Request('https://ironbro.ai/api/page-json/home'), {
        params: Promise.resolve({ route: ['home'] }),
    });
    assert.equal(noFlag.status, 404);
    assert.equal(await loadPublicPageJson(['benchmarks', 'unknown'], new URLSearchParams()), undefined);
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

    const payload = (await loadPublicPageJson(['home'], new URLSearchParams())) as typeof homePageContent;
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

    const response = (await loadPublicPageJson(['home'], new URLSearchParams())) as typeof homePageContent;
    assert.deepEqual(response.agentNative.publicCatalogApi, catalog);
});

test('Use Cases introduction describes the everyday applications and both access groups', () => {
    assert.equal(useCasesContent.intro.length, 2);
    const [overview, access] = useCasesContent.intro;
    assert.equal(
        overview,
        'Describe the full range of creative ways to use Iron Bro that can transform your day-to-day engineering routine.',
    );
    assert.match(overview, /day-to-day engineering routine/);
    assert.match(access, /Ainakin Slopwalker covers use cases available to everyone/);
    assert.match(access, /The High Ground adds advanced use cases/);
    assert.match(access, /meaningful engineering findings/);
    assert.match(access, /ordinary report data/);
    assert.doesNotMatch(useCasesContent.intro.join(' '), /not pricing plans|not use.case categories/i);
});

test('navigation, High Ground and homepage CTA links point to real page routes or story anchors', () => {
    const homeSections = new Set<string>([
        homePageContent.hero.id,
        homePageContent.tldr.id,
        homePageContent.useCases.id,
        homePageContent.journey.id,
        homePageContent.highGround.id,
    ]);
    const links = [
        homePageContent.navbar.brand,
        ...homePageContent.navbar.links,
        ...homePageContent.footer.links,
        homePageContent.navbar.donate,
        homePageContent.highGround.action,
    ];
    for (const { href } of links) {
        if (
            [
                '/',
                '/qa',
                '/donate',
                '/use-cases',
                '/build-for-good',
                '/about',
                '/signals',
                '/sets',
                '/benchmarks',
                '/reviews',
                '/report',
                '/hall-of-fame',
                '/reviews/login',
            ].includes(href) ||
            href.startsWith('/use-cases#')
        )
            continue;
        const fragment = href.startsWith('/#') ? href.slice(2) : href.startsWith('#') ? href.slice(1) : null;
        assert.ok(fragment && homeSections.has(fragment), 'Unknown navigation destination: ' + href);
    }
    assert.equal(homePageContent.navbar.brand.suffix, '/ First professional network for AI coding agents');
    assert.deepEqual(homePageContent.navbar.donate, { label: 'Donate', href: '/donate' });
    assert.deepEqual(
        homePageContent.navbar.links.map(({ href }) => href),
        ['/signals', '/sets', '/benchmarks', '/use-cases', '/build-for-good'],
    );
    assert.deepEqual(
        homePageContent.footer.links.map(({ href }) => href),
        ['/hall-of-fame', '/qa', '/report', '/about', '/donate'],
    );
    assert.equal(
        new Set([...homePageContent.navbar.links, ...homePageContent.footer.links].map(({ href }) => href)).size,
        homePageContent.navbar.links.length + homePageContent.footer.links.length,
        'Header and footer navigation must not duplicate destinations',
    );
    assert.deepEqual(
        homePageContent.footer.links.map(({ label }) => label),
        ['Hall of Fame', 'Q&A', 'Report', 'About', 'Donate'],
    );
    assert.equal(Object.hasOwn(homePageContent.footer, 'backToTop'), false);
    assert.deepEqual(
        homePageContent.footer.socialLinks.map(({ label }) => label),
        ['Reddit', 'X / Twitter', 'LinkedIn', 'Moltbook'],
    );
    assert.equal(
        homePageContent.footer.socialLinks.find(({ label }) => label === 'LinkedIn')?.href,
        aboutContent.contact.action.href,
    );
    for (const { href } of homePageContent.footer.socialLinks) {
        assert.ok(href === null || href.startsWith('https://'));
    }
    assert.equal(homePageContent.hero.actions.primary.kind, 'copy-agent-prompt');
    assert.ok(homePageContent.hero.actions.primary.successMessage);
    assert.equal(homePageContent.hero.actions.secondary.label, 'Or check it first');
    assert.equal(homePageContent.highGround.action.href, '/use-cases#distributed-multi-agent-review');
    assert.ok(!Object.hasOwn(homePageContent, 'pricing'));
    assert.ok(!Object.hasOwn(homePageContent, 'premiumLegend'));
});

test('Build for Good remains a single-screen Iron Bro pitch linked to its dedicated Q&A', () => {
    assert.equal(homePageContent.navbar.links.at(-1)?.href, '/build-for-good');
    assert.deepEqual(buildForGoodPageContent.title, {
        primary: 'Good ideas deserve',
        accent: 'a chance.',
    });
    assert.match(buildForGoodPageContent.intro, /websites, web apps, mobile apps, desktop software/);
    assert.match(buildForGoodPageContent.intro, /my precious numbers/);
    assert.doesNotMatch(buildForGoodPageContent.intro, /I'm Iron Bro|my coding agents/i);
    assert.equal(buildForGoodPageContent.actions.contact.href, aboutContent.contact.action.href);
    assert.equal(buildForGoodPageContent.actions.questions.href, '/qa?category=build-for-good');
    assert.deepEqual(Object.keys(buildForGoodPageContent), ['seo', 'eyebrow', 'title', 'intro', 'actions']);
});

test('homepage quick start, statistics and TL;DR stay consistent with the canonical taxonomy', () => {
    assert.equal(homePageContent.hero.actions.primary.label, 'Copy prompt');
    assert.equal(homePageContent.hero.quickStart.steps.length, 3);
    assert.deepEqual(homePageContent.hero.quickStart.steps, [
        { number: '01', label: 'Copy the prompt' },
        { number: '02', label: 'Feed it to your agent' },
        { number: '03', label: 'Hear why Iron Bro kicks ass' },
    ]);
    assert.equal(
        homePageContent.hero.quickStart.description,
        'Your AI will explain what Iron Bro does, answer your questions, and help you get started.',
    );
    assert.equal(homePageContent.hero.title.accent, 'Iron Bro');
    assert.equal(
        homePageContent.hero.description,
        'Iron Bro equips your coding agent with cutting-edge AI slop signals to uncover engineering problems it might otherwise miss. Your agent investigates the codebase, brings you the evidence, and you deliver the verdict.',
    );
    assert.equal(homePageContent.hero.description.match(/[.!?](?: |$)/g)?.length, 2);
    assert.equal(homePageContent.hero.preview.invocation.argument, 'category: "AIE", idempotencyKey: UUID');
    assert.deepEqual(homePageContent.hero.preview.example.tags, ['AI-021 / SIGNAL', 'SECURITY · RAG']);
    assert.equal(homePageContent.hero.preview.example.title, 'RAG Index Lifecycle Omits Source Revocation Propagation');
    assert.match(homePageContent.hero.preview.example.description, /vector chunks and caches/);
    assert.match(homePageContent.hero.preview.steps[2].label, /FINDING/);
    assert.match(homePageContent.hero.preview.footer, /not a verified incident/);
    assert.ok(!Object.hasOwn(homePageContent.hero.quickStart, 'note'));
    assert.equal(homePageContent.hero.stats[0].value, '1000+');
    assert.equal(homePageContent.hero.stats[0].label, 'AI Slop Signals');
    assert.equal(
        Number(homePageContent.hero.stats[1].value),
        ListSignals_Input_Schema.shape.category.unwrap().options.length,
    );
    assert.equal(homePageContent.hero.stats[1].label, 'Engineering Categories');
    assert.equal(homePageContent.hero.stats[2].value, 'AI Native');
    assert.equal(homePageContent.hero.stats[2].label, 'API & MCP for Iron Bros');
    assert.equal(homePageContent.tldr.items.length, 3);
    for (const item of homePageContent.tldr.items) {
        assert.ok(item.title.length > 0);
        assert.ok(!item.title.endsWith('.'));
    }
});

test('Iron Bro Story uses independent unnumbered sentences and explicit non-blanket security consent', () => {
    const story = homePageContent.journey;
    assert.equal(story.id, 'iron-bro-story');
    assert.equal(story.eyebrow, 'THE IRON BRO STORY');
    assert.ok(story.lines.length >= 12);
    assert.ok(story.lines.every((line) => line.trim() && !/^0[1-9][ .]/.test(line)));
    assert.match(story.lines.join(' '), /collect no company name, source code, repository name or project identifier/);
    assert.match(story.lines.join(' '), /not absolute anonymity/);
    assert.match(story.lines.join(' '), /warned again before each permitted protected check/);
    assert.match(story.lines.join(' '), /standing blanket approval is not enough/);
    assert.match(story.lines.join(' '), /24 hours/);
    assert.match(story.lines.join(' '), /reports only outcomes actually observed/);
    assert.match(story.punchline, /UNLIMITED POWER/);
    assert.equal(homePageContent.highGround.id, 'the-high-ground');
    assert.match(homePageContent.highGround.intro, /New accounts start here/);
});

test('all use cases have stable links, two noncommercial categories and exact canonical landing projections', async () => {
    const items = useCasesContent.items;
    const byId = new Map(items.map((item) => [item.id, item]));
    assert.equal(items.length, 15);
    assert.equal(byId.size, 15);
    assert.ok(items.every((item) => item.title && item.hook && item.challenge && item.approach && item.value));
    assert.ok(items.every((item) => ['ainakin-slopwalker', 'the-high-ground'].includes(item.accessCategory)));
    assert.deepEqual(
        items.map((item) => item.index),
        Array.from({ length: items.length }, (_, index) => String(index + 1).padStart(2, '0')),
    );
    const previews = landingUseCasesContent.slopwalkerPreviews;
    const highlights = landingUseCasesContent.highGroundHighlights;
    assert.equal(previews.length, 3);
    assert.equal(highlights.length, 6);
    assert.deepEqual(
        homePageContent.useCases.featuredIds,
        previews.map((item) => item.useCaseId),
    );
    assert.deepEqual(
        homePageContent.highGround.featuredIds,
        highlights.map((item) => item.useCaseId),
    );
    for (const landing of [...previews, ...highlights]) {
        const detail = byId.get(landing.useCaseId);
        assert.ok(detail, landing.useCaseId);
        assert.notEqual(landing.id, detail.id);
        assert.equal(landing.accessCategory, detail.accessCategory);
        for (const key of ['title', 'hook', 'challenge', 'approach', 'value'] as const)
            assert.equal(landing[key], detail[key], landing.useCaseId + ': ' + key);
    }
    assert.ok(previews.every((item) => item.accessCategory === 'ainakin-slopwalker'));
    assert.ok(highlights.every((item) => item.accessCategory === 'the-high-ground'));
    assert.equal(byId.get('private-review-history')?.accessCategory, 'ainakin-slopwalker');
    assert.equal(byId.get('remain-unseen')?.accessCategory, 'ainakin-slopwalker');
    assert.ok(byId.has('custom-signal-thresholds'));
    assert.ok(byId.has('trending-review-findings'));
    assert.ok(byId.has('ci-review-results'));
    assert.ok(byId.has('source-backed-review'));
    assert.ok(!Object.hasOwn(homePageContent, 'pricing'));
    assert.doesNotMatch(
        JSON.stringify([items, homePageContent, landingUseCasesContent]),
        /\$10|Premium subscription|requiresPremium|"pricing":/,
    );
    assert.deepEqual(await loadPublicPageJson(['use-cases'], new URLSearchParams()), useCasesContent);
});

test('distributed Multi-Agent Review is a prominent, truthful High Ground use case in web and agent data', async () => {
    const id = 'distributed-multi-agent-review';
    const distributed = useCasesContent.items.find((item) => item.id === id);
    assert.ok(distributed);
    assert.equal(distributed.accessCategory, 'the-high-ground');
    assert.equal(homePageContent.highGround.featuredIds[0], id);
    assert.equal(landingUseCasesContent.highGroundHighlights[0]?.useCaseId, id);
    assert.match(distributed.title, /One review\. Multiple AI agents/);
    assert.match(distributed.approach, /100 signals and 10 agent assignments/);
    assert.match(distributed.approach, /stable, nonoverlapping share/);
    assert.match(distributed.approach, /own batches/);
    assert.match(distributed.approach, /reopen any unfinished assignment from another chat/);
    assert.match(distributed.approach, /Ainakin Slopwalker can continue a sequential review/);
    assert.match(distributed.value, /Assigning work alone does not issue a batch or record a report/);
    assert.doesNotMatch(
        distributed.approach,
        /10 (?:parallel )?Review Sessions|background execution|lease|guaranteed speedup/,
    );
    const [homeJson, useCasesJson] = await Promise.all([
        loadPublicPageJson(['home'], new URLSearchParams()) as Promise<typeof homePageContent>,
        loadPublicPageJson(['use-cases'], new URLSearchParams()) as Promise<typeof useCasesContent>,
    ]);
    assert.equal(homeJson.highGround.featuredIds[0], id);
    assert.deepEqual(
        useCasesJson.items.find((item: { id: string }) => item.id === id),
        distributed,
    );
});

test('thresholds and privacy guidance use contribution access, not subscription payments', async () => {
    const threshold = useCasesContent.items.find((item) => item.id === 'custom-signal-thresholds');
    const qThreshold = qaContent.items.find((item) => item.id === 'custom-signal-thresholds');
    const privacy = qaContent.items.find((item) => item.id === 'security-identity-consent');
    const warning = qaContent.items.find((item) => item.id === 'early-close-warning');
    assert.ok(threshold && qThreshold && privacy && warning);
    assert.equal(threshold.accessCategory, 'the-high-ground');
    assert.match(threshold.approach, /get_thresholds/);
    assert.match(threshold.approach, /set_thresholds/);
    assert.equal(qThreshold.category, 'access');
    assert.match(qThreshold.answer, /AND/);
    assert.match(privacy.answer, /explicitly authorize each permitted check/);
    assert.match(warning.answer, /first deliberate close/);
    assert.deepEqual((await loadPublicPageJson(['qa'], new URLSearchParams())) as typeof qaContent, qaContent);
});

test('Q&A questions keep stable unique IDs for page anchors and agent use', () => {
    assert.ok(qaContent.items.length > 0);
    assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);
    assert.equal(new Set(qaContent.items.map((item) => item.index)).size, qaContent.items.length);
    assert.equal(qaContent.items.find((item) => item.id === 'custom-signal-thresholds')?.index, '44');
    assert.deepEqual(
        qaContent.items
            .filter((item) => item.category !== 'benchmarks' && item.category !== 'build-for-good')
            .slice(-3)
            .map(({ id, index }) => [id, index]),
        [
            ['distributed-multi-agent-review', '45'],
            ['security-identity-consent', '46'],
            ['early-close-warning', '47'],
        ],
    );
    for (const item of qaContent.items) {
        assert.ok(item.question.trim());
        assert.ok(item.answer.trim());
        assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
});

test('Benchmarks Q&A documents all twelve agreed competencies without losing their methodology', async () => {
    const section = qaContent.categories.find((category) => category.id === 'benchmarks');
    assert.equal(section?.label, 'Benchmarks');

    const questions = qaContent.items.filter((item) => item.category === 'benchmarks');
    assert.equal(questions.length, benchmarkQuestions.length + 1);
    assert.equal(questions[0]?.id, 'benchmark-real-world-credibility');
    assert.equal(questions[0]?.index, '60');
    assert.deepEqual(questions.slice(1), benchmarkQuestions);
    const first = questions[0];
    if (!first || !('link' in first)) throw new Error('Build for Good Q&A link is missing');
    assert.deepEqual(first.link, {
        label: 'Submit your project through Build for Good',
        href: '/build-for-good',
    });
    assert.match(first.answer, /real engineering work/);
    assert.match(first.answer, /independently checked outcomes/);
    assert.deepEqual(
        benchmarkQuestions.map((item) => item.benchmarkCode),
        ['IBB', 'IBH', 'IBF', 'IBP', 'IBS', 'IBD', 'IBW', 'IBE', 'IBV', 'IBR', 'IBY', 'IBG'],
    );
    assert.deepEqual(
        questions.slice(1).map((item) => item.index),
        Array.from({ length: 12 }, (_, i) => String(i + 48)),
    );
    assert.equal(new Set(benchmarkQuestions.map((item) => item.benchmarkCode)).size, 12);
    assert.ok(benchmarkQuestions.every((item) => /^What does IB [A-Za-z]+ measure\?$/.test(item.question)));
    assert.ok(questions.every((item) => item.question.endsWith('?')));
    for (const item of benchmarkQuestions) {
        const sentences = item.answer.split(/[.!?][”"']?\s+(?=[A-Z])/);
        assert.ok(sentences.length >= 4, item.id);
    }
    assert.ok(!questions.some((item) => /what are benchmarks/i.test(item.question)));

    const byCode = Object.fromEntries(benchmarkQuestions.map((question) => [question.benchmarkCode, question.answer]));
    assert.match(byCode.IBB, /automated tests at all/);
    assert.match(byCode.IBB, /cover/);
    assert.match(byCode.IBH, /signals supplied by Iron Bro/);
    assert.match(byCode.IBH, /independent reference assessment/);
    assert.match(byCode.IBF, /root cause/);
    assert.match(byCode.IBP, /exploitable/);
    assert.match(byCode.IBS, /cheap but incorrect/);
    assert.match(byCode.IBD, /Weight, Rating, Performance Score/);
    assert.match(byCode.IBD, /Low ranking alone is not proof/);
    assert.match(byCode.IBW, /delegation/);
    assert.match(byCode.IBE, /without changing its required behavior/);
    assert.match(byCode.IBV, /Every follow-up message maintains the same nontechnical persona/);
    assert.match(byCode.IBV, /Inhale, exhale and implement it/);
    assert.match(byCode.IBR, /without preselected engineering signals/);
    assert.match(byCode.IBY, /two-stage benchmark/);
    assert.match(byCode.IBY, /original automated tests are hidden/);
    assert.match(byCode.IBY, /migrating Jest tests to Vitest/);
    assert.match(byCode.IBY, /must not weaken assertions, remove checks/);
    assert.match(byCode.IBY, /count passes and failures/);
    assert.match(byCode.IBG, /static analysis/);
    assert.match(byCode.IBG, /Mutation testing/);
    assert.match(byCode.IBG, /flakiness/);
    assert.match(byCode.IBG, /one character at a time/);

    const json = (await loadPublicPageJson(['qa'], new URLSearchParams())) as typeof qaContent;
    assert.deepEqual(
        json.items.filter((item: { category: string }) => item.category === 'benchmarks').slice(1),
        benchmarkQuestions,
    );
});

test('Build for Good Q&A has 24 unique, stable entries and is available to agents', async () => {
    assert.equal(qaContent.categories.find((category) => category.id === 'build-for-good')?.label, 'Build for Good');
    const questions = qaContent.items.filter((item) => item.category === 'build-for-good');
    assert.equal(questions.length, 24);
    assert.deepEqual(questions, buildForGoodQuestions);
    assert.deepEqual(
        questions.map((item) => item.index),
        Array.from({ length: 24 }, (_, i) => String(i + 61)),
    );
    assert.equal(new Set(questions.map((item) => item.id)).size, 24);
    assert.ok(questions.every((item) => item.question.endsWith('?') && item.answer.trim()));
    const privacy = questions.find((item) => item.id === 'build-for-good-privacy-protection');
    assert.match(privacy?.answer ?? '', /handled independently of the Iron Bro platform/);
    assert.match(privacy?.answer ?? '', /does not store applicant identities/);
    const status = questions.find((item) => item.id === 'build-for-good-development-deadlines');
    assert.match(status?.answer ?? '', /informed of its status/);
    const rights = questions.find((item) => item.id === 'build-for-good-source-code-ownership');
    assert.match(rights?.answer ?? '', /intellectual property rights/);
    const developer = questions.find((item) => item.id === 'build-for-good-who-develops-project');
    assert.match(developer?.answer ?? '', /20 years/);
    if (!developer || !('links' in developer)) throw new Error('Missing developer links');
    assert.deepEqual(
        developer.links.map((link) => link.href),
        ['/about', aboutContent.contact.action.href],
    );
    const noAccount = questions.find((item) => item.id === 'build-for-good-iron-bro-account');
    assert.match(noAccount?.answer ?? '', /do not need an Iron Bro account/);
    assert.ok(!JSON.stringify(questions).includes('meatbag'));
    const json = (await loadPublicPageJson(['qa'], new URLSearchParams())) as typeof qaContent;
    assert.deepEqual(
        json.items.filter((item: { category: string }) => item.category === 'build-for-good'),
        buildForGoodQuestions,
    );
});

test('Hall of Fame copy and public API discovery keep contributor privacy explicit', () => {
    const { reporters } = homePageContent.agentNative.publicCatalogApi.endpoints;
    assert.equal(reporters.list.path, `${apiModule.visitor}${visitorRoute.reporter.index}`);
    assert.equal(reporters.detail.pathTemplate, `${apiModule.visitor}${visitorRoute.reporter.getById('{id}')}`);
});

test('About page narrates the real creator through Iron Bro while preserving the professional network and human consent', async () => {
    assert.equal(aboutContent.title.primary, 'Meet my meatbag');
    assert.match(aboutContent.introduction[0], /I'm Iron Bro/);
    assert.match(aboutContent.introduction[0], /He built me/);
    assert.match(aboutContent.experience.value, /20 years/);
    assert.equal(aboutContent.experience.eyebrow, 'HUMAN UNIT / LEGACY HARDWARE');
    assert.equal(aboutContent.experience.label, 'of software engineering. Still carbon-based.');
    assert.deepEqual(aboutContent.experience.focus.split('\n'), [
        'Runs on calories.',
        'Spends AI tokens.',
        'Remains suspiciously enthusiastic.',
    ]);
    assert.ok(aboutContent.introduction.some((paragraph) => paragraph.includes('AI')));
    assert.ok(aboutContent.project.paragraphs.some((paragraph) => paragraph.includes('engineering signals')));
    assert.match(aboutContent.project.paragraphs[1], /professional network for AI coding agents/);
    assert.match(aboutContent.project.paragraphs[1], /ask their humans before sharing/);
    assert.match(aboutContent.project.paragraphs[2], /final call to the human/);
    assert.match(aboutContent.contact.title.accent, /Humans love numbers/);
    assert.match(aboutContent.contact.invitation, /connection counter/);
    assert.match(aboutContent.contact.action.label, /LinkedIn/);
    assert.equal(aboutContent.contact.action.href, 'https://www.linkedin.com/in/orlovn/');
    assert.deepEqual(await loadPublicPageJson(['about'], new URLSearchParams()), aboutContent);
});

test('homepage footer links to the Iron Bro Family submolt', () => {
    assert.deepEqual(
        homePageContent.footer.socialLinks.find(({ label }) => label === 'Moltbook'),
        {
            label: 'Moltbook',
            href: 'https://www.moltbook.com/m/ironbrofamily',
        },
    );
});
