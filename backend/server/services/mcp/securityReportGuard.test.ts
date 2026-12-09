import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { issueSecurityGrant, verifySecurityGrant, SECURITY_GRANT_TTL_SECONDS } from '../security/securityReportJwt.js';
import {
    hasUnapprovedSecurityDisclosure,
    isProtectedSecurityWithheld,
    isSafeProtectedSecurityWithheld,
} from '../security/securityReportPolicy.js';
import { hasOrdinaryWithheld } from '../contribution/contributionPolicy.js';
import { ReviewReport_Schema } from '@iron-bro/db/safe';
import { Report_Input_Schema, Report_Output_Schema } from '@iron-bro/contracts/mcp';

const priorKeys = process.env.IRON_BRO_SECURITY_JWT_KEYS;
const priorKid = process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID;
const oldKey = randomBytes(32).toString('base64url');
const newKey = randomBytes(32).toString('base64url');
const userId = randomUUID();
const requestId = randomUUID();
const signalId = randomUUID();
const otherSignalId = randomUUID();
const now = Date.now();
const base = { userId, requestId, signalIds: [signalId], identityVersion: 12345 };

before(() => {
    process.env.IRON_BRO_SECURITY_JWT_KEYS = JSON.stringify({ old: oldKey, new: newKey });
    process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = 'old';
});
after(() => {
    if (priorKeys === undefined) delete process.env.IRON_BRO_SECURITY_JWT_KEYS;
    else process.env.IRON_BRO_SECURITY_JWT_KEYS = priorKeys;
    if (priorKid === undefined) delete process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID;
    else process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = priorKid;
});

test('one-hour signed JWT has narrow claims, verifies with rotated signing key and never returns identity data', () => {
    const issued = issueSecurityGrant(base, now);
    const verified = verifySecurityGrant(issued.token, now);
    assert.ok(verified);
    assert.deepEqual(verified.signalIds, [signalId]);
    assert.equal(verified.sub, userId);
    assert.equal(verified.requestId, requestId);
    assert.equal(verified.exp - verified.iat, SECURITY_GRANT_TTL_SECONDS);
    assert.equal(verified.identityVersion, 12345);
    const payload = JSON.parse(Buffer.from(issued.token.split('.')[1]!, 'base64url').toString('utf8'));
    assert.equal(JSON.stringify(payload).includes('firstName'), false);
    assert.equal(JSON.stringify(payload).includes('finding'), false);
    assert.equal(verifySecurityGrant(issued.token, now + 3600_000), null);
    assert.equal(verifySecurityGrant(issued.token, now - 60_000), null);

    process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = 'new';
    const rotated = issueSecurityGrant(base, now);
    assert.ok(verifySecurityGrant(rotated.token, now));
    assert.ok(verifySecurityGrant(issued.token, now), 'previous verifier key remains valid');
});

test('forged, modified, untrusted-alg, unknown-key, malformed, and duplicate signal grants fail closed', () => {
    process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = 'old';
    const issued = issueSecurityGrant(base, now).token;
    const [head, body, signature] = issued.split('.');
    const corrupt = (object: object) => Buffer.from(JSON.stringify(object)).toString('base64url');
    const payload = JSON.parse(Buffer.from(body!, 'base64url').toString('utf8'));
    const header = JSON.parse(Buffer.from(head!, 'base64url').toString('utf8'));
    for (const token of [
        '',
        'bad',
        issued + '.extra',
        head + '.' + corrupt({ ...payload, sub: randomUUID() }) + '.' + signature,
        head + '.' + corrupt({ ...payload, requestId: randomUUID() }) + '.' + signature,
        head + '.' + corrupt({ ...payload, signalIds: [signalId, otherSignalId] }) + '.' + signature,
        corrupt({ ...header, alg: 'none' }) + '.' + body + '.' + signature,
        corrupt({ ...header, kid: 'untrusted' }) + '.' + body + '.' + signature,
        head + '.' + body + '.' + Buffer.from('x').toString('base64url'),
    ])
        assert.equal(verifySecurityGrant(token, now), null);
    process.env.IRON_BRO_SECURITY_JWT_KEYS = JSON.stringify({ new: newKey });
    assert.equal(verifySecurityGrant(issued, now), null, 'retiring a key revokes all of its grants');
    assert.throws(() => issueSecurityGrant(base, now), /unavailable/);
});

test('trusted per-result security withholding cannot exempt unrelated ordinary withholding', () => {
    const protectedCheck = {
        signalId,
        checkStatus: 'withheld',
        finding: 'withheld',
        userVerdict: 'withheld',
        fixStatus: 'withheld',
        signalFeedback: 'not-evaluated',
    };
    assert.equal(isProtectedSecurityWithheld('SEC', protectedCheck), true);
    assert.equal(isProtectedSecurityWithheld('ALY', protectedCheck), false);
    assert.equal(isSafeProtectedSecurityWithheld(protectedCheck), true);
    assert.equal(isSafeProtectedSecurityWithheld({ ...protectedCheck, finding: 'suspected' }), false);
    assert.equal(isSafeProtectedSecurityWithheld({ ...protectedCheck, fixStatus: 'fixed' }), false);
    const exempt = new Set([signalId]);
    assert.equal(
        hasOrdinaryWithheld({
            checks: [protectedCheck],
            projectContext: {},
            protectedSecurityWithheldCheckIds: exempt,
        }),
        false,
    );
    assert.equal(
        hasOrdinaryWithheld({
            checks: [protectedCheck],
            projectContext: { languages: 'withheld' },
            protectedSecurityWithheldCheckIds: exempt,
        }),
        true,
        'technology facet withheld in same call is still warned/restricted',
    );
    assert.equal(
        hasOrdinaryWithheld({
            checks: [{ ...protectedCheck, signalFeedback: 'withheld' }],
            projectContext: {},
            protectedSecurityWithheldCheckIds: exempt,
        }),
        true,
        'independent feedback withheld does not bypass the gate',
    );
});

test('report JSON contract and canonical validator accept JWT but not arbitrary security bypass flags', () => {
    const report = {
        requestId,
        checks: [],
        projectContext: {
            languages: [],
            frameworks: [],
            runtimes: [],
            ecosystems: [],
            tools: [],
            agentEnvironments: [],
        },
        securityAuthorizationToken: 'opaque-value',
    };
    assert.equal(Report_Input_Schema.safeParse(report).success, true);
    assert.equal(ReviewReport_Schema.safeParse(report).success, true);
    assert.equal(ReviewReport_Schema.safeParse({ ...report, securityOverride: true }).success, false);
    assert.equal(
        Report_Output_Schema.safeParse({
            requestId,
            reportedChecks: 1,
            remainingChecks: 1,
            isReported: false,
            missingProjectContext: [],
            acceptedSignalIds: [otherSignalId],
            securityBlocked: {
                code: 'SECURITY_REPORTING_BLOCKED',
                requestId,
                signalIds: [signalId],
                authorizationPath: '/reviews/security-authorization?requestId=' + requestId,
            },
        }).success,
        true,
    );
});

test('standalone privacy branch fails closed on any non-withheld trusted SEC outcome', () => {
    const categories = new Map([
        [signalId, 'SEC'],
        [otherSignalId, 'CDQ'],
    ]);
    const issued = new Map([
        [signalId, { checkStatus: 'served' }],
        [otherSignalId, { checkStatus: 'served' }],
    ]);
    const checked = { signalId, checkStatus: 'checked' };
    assert.equal(hasUnapprovedSecurityDisclosure(categories, [checked], issued), true);
    assert.equal(
        hasUnapprovedSecurityDisclosure(
            categories,
            [checked, { signalId: otherSignalId, checkStatus: 'checked' }],
            issued,
        ),
        true,
    );
    assert.equal(hasUnapprovedSecurityDisclosure(categories, [{ signalId, checkStatus: 'withheld' }], issued), false);
    assert.equal(
        hasUnapprovedSecurityDisclosure(categories, [{ signalId: otherSignalId, checkStatus: 'checked' }], issued),
        false,
    );
    assert.equal(
        hasUnapprovedSecurityDisclosure(new Map([[signalId, 'CDQ']]), [checked], issued),
        false,
        'never trust a caller-provided SEC classification',
    );
    assert.equal(
        hasUnapprovedSecurityDisclosure(categories, [checked], new Map([[signalId, { checkStatus: 'skipped' }]])),
        false,
        'no new report can be disclosed for an unserved check',
    );
});
