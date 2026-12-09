/**
 * Real Chromium acceptance test for the actual authenticated /reviews/viewer route.
 * No persistent test backdoors, source-only checks, external test data or database.
 *
 * CI installs a pinned Playwright runtime into a disposable directory and supplies
 * PLAYWRIGHT_ENTRY so the repo's production dependency graph/lockfile is untouched.
 */
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_ENTRY || 'playwright');
const webRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const repoRoot = resolve(webRoot, '../..');
const golden = JSON.parse(readFileSync(resolve(repoRoot, 'shared/contracts/api/fixtures/ironbro-review.json'), 'utf8'));
const json = JSON.stringify(golden);
const marker = golden.checks[0].signalId;
let authCalls = 0;
let next;
let browser;
let context;
let backend;
let httpsProxy;
let temporaryCertificateDirectory;
const nextOutput = [];
const pageErrors = [];
const failedRequests = [];
const httpFailures = [];
const consoleFailures = [];

async function randomPort() {
    const server = createServer();
    await new Promise((yes) => server.listen(0, '127.0.0.1', yes));
    const port = server.address().port;
    await new Promise((yes) => server.close(yes));
    return port;
}
async function waitFor(url, ms = 70000) {
    const until = Date.now() + ms;
    while (Date.now() < until) {
        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(1800) });
            if (response.status < 500) return;
        } catch {
            /* Next production startup has not completed yet. */
        }
        await delay(350);
    }
    throw new Error('Next production server did not become ready');
}
async function openBackend() {
    backend = createServer((request, response) => {
        if (
            request.url !== '/api/web/me' ||
            request.method !== 'GET' ||
            !request.headers.authorization?.startsWith('Bearer ibh_')
        ) {
            response.writeHead(403, { 'Content-Type': 'application/json' });
            response.end('{"code":"UNAUTHORIZED"}');
            return;
        }
        authCalls++;
        response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        response.end('{"premium":false}');
    });
    await new Promise((yes) => backend.listen(0, '127.0.0.1', yes));
    return backend.address().port;
}
async function openSecureBrowserProxy(nextPort) {
    // Production __Host- cookies MUST be Secure. Browser acceptance therefore runs
    // through ephemeral, locally generated HTTPS rather than weakening app auth.
    temporaryCertificateDirectory = mkdtempSync(join(tmpdir(), 'ironbro-offline-browser-'));
    const keyPath = join(temporaryCertificateDirectory, 'key.pem');
    const certPath = join(temporaryCertificateDirectory, 'cert.pem');
    execFileSync(
        'openssl',
        [
            'req',
            '-x509',
            '-newkey',
            'rsa:2048',
            '-nodes',
            '-keyout',
            keyPath,
            '-out',
            certPath,
            '-days',
            '1',
            '-subj',
            '/CN=localhost',
            '-addext',
            'subjectAltName=DNS:localhost,IP:127.0.0.1',
        ],
        { stdio: 'ignore' },
    );
    httpsProxy = createHttpsServer(
        { key: readFileSync(keyPath), cert: readFileSync(certPath) },
        (request, response) => {
            const upstream = httpRequest(
                {
                    hostname: '127.0.0.1',
                    port: nextPort,
                    method: request.method,
                    path: request.url,
                    headers: {
                        ...request.headers,
                        'x-forwarded-proto': 'https',
                        'x-forwarded-host': request.headers.host ?? '',
                    },
                },
                (backendResponse) => {
                    response.writeHead(backendResponse.statusCode ?? 502, backendResponse.headers);
                    backendResponse.pipe(response);
                },
            );
            upstream.on('error', () => {
                if (!response.headersSent) response.writeHead(502);
                response.end();
            });
            request.pipe(upstream);
        },
    );
    await new Promise((resolveListen) => httpsProxy.listen(0, '127.0.0.1', resolveListen));
    return 'https://127.0.0.1:' + httpsProxy.address().port;
}

function browserChecks(page) {
    const outgoing = [];
    page.on('request', (request) =>
        outgoing.push({
            url: request.url(),
            method: request.method(),
            body: request.postData(),
        }),
    );
    return {
        reset: () => {
            outgoing.length = 0;
        },
        assertNoLeak(label) {
            const leaks = outgoing.filter(
                ({ url, body }) =>
                    url.includes(marker) ||
                    Boolean(
                        body &&
                        (body.includes(marker) ||
                            body.includes('"format":"ironbro.review"') ||
                            body.includes('aFutureMcpOnlyRequiredField')),
                    ),
            );
            assert.deepEqual(leaks, [], label + ': export data must never enter network requests');
            assert.equal(
                outgoing.filter(({ method }) => !['GET', 'HEAD'].includes(method)).length,
                0,
                label + ': client file interactions cannot initiate write requests',
            );
        },
    };
}
async function pasteFile(page, value) {
    const input = page.getByLabel('Or paste review JSON');
    const button = page.getByRole('button', { name: 'View pasted JSON' });
    await input.fill(value);
    // React state updates asynchronously after the DOM input event. Do not
    // clear/refill the field while the onChange update is still pending.
    await page.waitForFunction(
        () => {
            const control = [...document.querySelectorAll('button')].find(
                (element) => element.textContent?.trim() === 'View pasted JSON',
            );
            return control !== undefined && !control.disabled;
        },
        null,
        { timeout: 15000 },
    );
    await button.click();
}
async function expectAlert(page, text) {
    // Next.js also renders an empty global route-announcer with role=alert.
    // Match only the viewer's own accessible validation error.
    const alert = page.locator('section[data-offline-viewer-ready] [role="alert"]');
    await alert.waitFor();
    const content = await alert.innerText();
    assert.ok(content.includes(text), 'expected accessible error: ' + text);
    return content;
}
function fiftyOneRows() {
    const rows = Array.from({ length: 51 }, (_, i) => ({
        ...golden.checks[0],
        signalId: '00000000-0000-4000-8000-' + String(i + 1).padStart(12, '0'),
        deliveryOrdinal: 0,
    }));
    return {
        ...golden,
        review: {
            ...golden.review,
            status: 'completed',
            completedAt: '2026-12-09T12:00:00.000Z',
            issuedDeliveries: 1,
            issuedChecks: 51,
            uniqueSignals: 51,
            checked: 51,
            skipped: 0,
            withheld: 0,
            pending: 0,
            notFound: 51,
            suspected: 0,
            notApplicable: 0,
            acceptedFindings: 0,
            coverage: 1,
            disclosureCompletion: 1,
            score: 100,
            scoreNumerator: 51,
            scoreDenominator: 51,
        },
        checks: rows,
    };
}

try {
    const backendPort = await openBackend();
    const nextPort = await randomPort();
    const internalUrl = 'http://127.0.0.1:' + nextPort;
    const nextBin = resolve(repoRoot, 'node_modules/next/dist/bin/next');
    const output = nextOutput;
    next = spawn(process.execPath, [nextBin, 'start', '-p', String(nextPort), '-H', '127.0.0.1'], {
        cwd: webRoot,
        env: {
            ...process.env,
            NODE_ENV: 'production',
            NEXT_TELEMETRY_DISABLED: '1',
            IRON_BRO_BACKEND_URL: 'http://127.0.0.1:' + backendPort,
        },
        stdio: ['ignore', 'pipe', 'pipe'],
    });
    next.stdout.on('data', (chunk) => {
        output.push(String(chunk).slice(0, 1000));
    });
    next.stderr.on('data', (chunk) => {
        output.push(String(chunk).slice(0, 1000));
    });
    await waitFor(internalUrl);
    const url = await openSecureBrowserProxy(nextPort);
    assert.ok(process.env.CHROME_EXECUTABLE, 'CI must supply a real installed Chrome executable');
    browser = await chromium.launch({
        executablePath: process.env.CHROME_EXECUTABLE,
        headless: true,
        args: ['--no-sandbox'],
    });
    context = await browser.newContext({ ignoreHTTPSErrors: true });
    await context.addCookies([
        {
            name: '__Host-ironbro_meatbag_session',
            value: 'ibh_' + 'a'.repeat(43),
            url,
            secure: true,
            httpOnly: true,
            sameSite: 'Lax',
        },
    ]);
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(error.message.slice(0, 500)));
    page.on('console', (message) => {
        if (message.type() === 'error') consoleFailures.push(message.text().slice(0, 500));
    });
    page.on('response', (response) => {
        if (response.status() >= 400)
            httpFailures.push({ status: response.status(), path: new URL(response.url()).pathname });
    });
    page.on('requestfailed', (request) =>
        failedRequests.push({
            url: new URL(request.url()).pathname,
            reason: request.failure()?.errorText,
        }),
    );
    const spy = browserChecks(page);
    const response = await page.goto(url + '/reviews/viewer', { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200, 'authenticated offline viewer route should load');
    await page.getByRole('heading', { name: 'Open a local review export' }).waitFor();
    // Next SSR renders disabled buttons before React attaches handlers. Never
    // fire input events until the mounted client component confirms hydration.
    await page.locator('[data-offline-viewer-ready="true"]').waitFor({ timeout: 20000 });
    // RootLayout includes an intentionally playful one-time Reverse CAPTCHA.
    // Use the genuine accessible UI to dismiss its modal before interacting
    // with the review viewer; never bypass app behavior by force-clicking.
    const greeting = page.getByRole('dialog', { name: /Prove you're a robot/i });
    await greeting.waitFor({ state: 'visible' });
    await greeting.getByRole('button', { name: 'Dismiss greeting' }).click();
    await greeting.waitFor({ state: 'hidden' });
    assert.ok(authCalls >= 1, 'page auth is server-only and precedes local processing');
    // Hydration may need to finish resolving the authenticated RSC response.
    // Disconnect AFTER the client has demonstrably handled its first input.
    spy.reset();
    await pasteFile(page, json);
    await page.getByRole('heading', { name: 'Offline review summary' }).waitFor();
    assert.match(await page.locator('body').innerText(), /50%/);
    assert.match(await page.locator('body').innerText(), /Pending[\s\n]+1/);
    spy.assertNoLeak('pasting canonical offline fixture');
    assert.match(await page.locator('body').innerText(), /format ironbro.review/);
    backend.closeAllConnections();
    await new Promise((yes) => backend.close(yes));
    backend = null;
    spy.reset();

    // The real file picker takes the same client-only parsing route.
    const picker = page.getByLabel('Select Iron Bro review JSON (up to 8 MiB)');
    await picker.setInputFiles({
        name: 'review.json',
        mimeType: 'application/json',
        buffer: Buffer.from(json),
    });
    await page.getByRole('heading', { name: 'Offline review summary' }).waitFor();
    spy.assertNoLeak('reading local file without backend');

    await pasteFile(page, JSON.stringify({ ...golden, version: 2030 }));
    await expectAlert(page, 'Invalid or incompatible review JSON');
    assert.equal(
        (await page.locator('body').innerText()).includes(marker),
        false,
        'invalid file contents must not be reflected',
    );
    spy.assertNoLeak('rejecting unsupported legacy version field');

    const poison = '<img src=x onerror="window.__ironbro_xss=1">';
    await pasteFile(
        page,
        JSON.stringify({
            ...golden,
            checks: [{ ...golden.checks[0], signalId: poison }, ...golden.checks.slice(1)],
        }),
    );
    await expectAlert(page, 'Invalid or incompatible review JSON');
    assert.equal(await page.evaluate(() => window.__ironbro_xss), undefined);
    assert.equal(await page.locator('img[src="x"]').count(), 0);
    assert.equal((await page.locator('body').innerText()).includes(poison), false);
    spy.assertNoLeak('rejecting untrusted HTML payload');

    const oversize = 'x'.repeat(8 * 1024 * 1024 + 1);
    await pasteFile(page, oversize);
    await expectAlert(page, 'File is too large');
    spy.assertNoLeak('oversize paste');

    await picker.setInputFiles({
        name: 'too-large.json',
        mimeType: 'application/json',
        buffer: Buffer.alloc(8 * 1024 * 1024 + 1, 0x78),
    });
    await expectAlert(page, 'File is too large');
    spy.assertNoLeak('oversize disk file');

    await pasteFile(page, JSON.stringify(fiftyOneRows()));
    await page.getByRole('heading', { name: 'Individual checks' }).waitFor();
    assert.equal((await page.getByRole('row').count()) >= 50, true);
    const nextPage = page.getByRole('button', { name: 'Next', exact: true });
    await nextPage.focus();
    await page.keyboard.press('Enter');
    assert.match(await page.getByRole('navigation', { name: 'Offline check pages' }).innerText(), /Page 2 of 2/);
    assert.equal(await page.getByRole('button', { name: 'Next', exact: true }).isDisabled(), true);
    assert.equal(await page.getByRole('button', { name: 'Previous' }).isDisabled(), false);
    const headers = await page.getByRole('columnheader').allInnerTexts();
    assert.ok(headers.includes('Signal') && headers.includes('Status'), 'accessible table headers');
    assert.equal(await page.getByLabel('Or paste review JSON').count(), 1, 'file input is explicitly labelled');
    spy.assertNoLeak('keyboard pagination without backend');

    console.log(
        'Offline viewer real Chromium acceptance: PASS (network privacy, strict schema, XSS, size, keyboard and accessibility basics)',
    );
} catch (error) {
    console.error('Offline viewer browser acceptance failed:', error);
    if (typeof pageErrors !== 'undefined') console.error('Client-page errors:', pageErrors);
    if (typeof failedRequests !== 'undefined') console.error('Failed browser requests:', failedRequests);
    console.error('HTTP errors:', httpFailures);
    console.error('Console errors:', consoleFailures);
    console.error('Next startup output (truncated):', nextOutput.slice(-10));
    process.exitCode = 1;
} finally {
    await context?.close().catch(() => {});
    await browser?.close().catch(() => {});
    if (httpsProxy) {
        httpsProxy.closeAllConnections();
        await new Promise((resolveClose) => httpsProxy.close(resolveClose));
    }
    if (temporaryCertificateDirectory) rmSync(temporaryCertificateDirectory, { recursive: true, force: true });
    if (next) {
        next.kill('SIGTERM');
    }
    if (backend) {
        backend.closeAllConnections();
        backend.close();
    }
}
