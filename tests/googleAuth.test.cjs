const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const axios = require('axios');
const { OAuth2Client } = require('google-auth-library');

const { googleLogin, resolveGoogleClientId } = require('../api/_controllers/authController');
const User = require('../api/_models/userModel');

const INITIAL_GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const TEST_PLACEHOLDER_CLIENT_ID = 'test-placeholder-client-id.apps.googleusercontent.com';
const RETIRED_PLACEHOLDER_CLIENT_ID = 'retired-placeholder-client-id.apps.googleusercontent.com';
const EXPECTED_CLIENT_ID =
    resolveGoogleClientId(process.env.GOOGLE_CLIENT_ID) || TEST_PLACEHOLDER_CLIENT_ID;

function restoreGoogleClientIdEnv() {
    if (INITIAL_GOOGLE_CLIENT_ID !== undefined) {
        process.env.GOOGLE_CLIENT_ID = INITIAL_GOOGLE_CLIENT_ID;
    } else {
        delete process.env.GOOGLE_CLIENT_ID;
    }
}

test('Google Auth Config: .env and .env.example contain valid config structure and placeholder docs', () => {
    const envPath = path.join(__dirname, '..', '.env');
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        assert.ok(envContent.includes('VITE_GOOGLE_CLIENT_ID='), '.env must define VITE_GOOGLE_CLIENT_ID');
        assert.ok(envContent.includes('GOOGLE_CLIENT_ID='), '.env must define GOOGLE_CLIENT_ID');
        assert.ok(envContent.includes('https://www.hangbug.com'), '.env must define official APP_BASE_URL');
    }

    const envExamplePath = path.join(__dirname, '..', '.env.example');
    const envExampleContent = fs.readFileSync(envExamplePath, 'utf-8');
    assert.ok(envExampleContent.includes('https://www.hangbug.com'), '.env.example must document official production origin');
    assert.ok(envExampleContent.includes('https://hangbug.com'), '.env.example must document apex domain origin');
    assert.ok(envExampleContent.includes('http://localhost:5173'), '.env.example must document local dev origin');

    const googleClientIdLine = envExampleContent.match(/^GOOGLE_CLIENT_ID=(.+)$/m);
    const viteClientIdLine = envExampleContent.match(/^VITE_GOOGLE_CLIENT_ID=(.+)$/m);
    assert.ok(googleClientIdLine, '.env.example must define GOOGLE_CLIENT_ID placeholder');
    assert.ok(viteClientIdLine, '.env.example must define VITE_GOOGLE_CLIENT_ID placeholder');
    assert.equal(resolveGoogleClientId(googleClientIdLine[1]), '', '.env.example GOOGLE_CLIENT_ID must remain a placeholder');
    assert.equal(resolveGoogleClientId(viteClientIdLine[1]), '', '.env.example VITE_GOOGLE_CLIENT_ID must remain a placeholder');
    assert.ok(!/^GOOGLE_CLIENT_SECRET=/m.test(envExampleContent), '.env.example must not set an uncommented GOOGLE_CLIENT_SECRET');
});

test('Google Auth Config: resolveGoogleClientId rejects placeholders, invalid formats, and retired env IDs', () => {
    const origRetired = process.env.RETIRED_GOOGLE_CLIENT_IDS;
    try {
        process.env.RETIRED_GOOGLE_CLIENT_IDS = RETIRED_PLACEHOLDER_CLIENT_ID;
        assert.equal(resolveGoogleClientId(RETIRED_PLACEHOLDER_CLIENT_ID), '');
        assert.equal(resolveGoogleClientId(`"${RETIRED_PLACEHOLDER_CLIENT_ID}"`), '');
        assert.equal(resolveGoogleClientId('your_google_client_id'), '');
        assert.equal(resolveGoogleClientId('replace-with-new-google-web-client-id.apps.googleusercontent.com'), '');
        assert.equal(resolveGoogleClientId('<client-id>.apps.googleusercontent.com'), '');
        assert.equal(resolveGoogleClientId('invalid-client.example.com'), '');
        assert.equal(resolveGoogleClientId('', null, undefined), '');
        assert.equal(resolveGoogleClientId(`"${TEST_PLACEHOLDER_CLIENT_ID}"`), TEST_PLACEHOLDER_CLIENT_ID);
        assert.equal(resolveGoogleClientId(`"${EXPECTED_CLIENT_ID}"`), EXPECTED_CLIENT_ID);
    } finally {
        if (origRetired !== undefined) {
            process.env.RETIRED_GOOGLE_CLIENT_IDS = origRetired;
        } else {
            delete process.env.RETIRED_GOOGLE_CLIENT_IDS;
        }
    }
});

test('Google Auth Frontend: index.html loads Google Identity Services without duplication', () => {
    const indexPath = path.join(__dirname, '..', 'index.html');
    const indexContent = fs.readFileSync(indexPath, 'utf-8');

    assert.ok(
        indexContent.includes('id="google-gsi-client"'),
        'index.html script tag must have id="google-gsi-client"'
    );
    assert.ok(
        indexContent.includes('src="https://accounts.google.com/gsi/client"'),
        'index.html must load official Google Identity Services client'
    );

    const occurrences = (indexContent.match(/accounts\.google\.com\/gsi\/client/g) || []).length;
    assert.equal(occurrences, 1, 'Google Identity Services must only be loaded once in index.html');
});

test('Google Auth Frontend: Auth.jsx uses GIS ID-token & OAuth2 popup flows with duplicate guard and Client ID sanitization', () => {
    const authPath = path.join(__dirname, '..', 'src', 'pages', 'auth', 'Auth.jsx');
    const authContent = fs.readFileSync(authPath, 'utf-8');

    assert.ok(!authContent.includes('DEFAULT_GOOGLE_CLIENT_ID'), 'Auth.jsx must not fall back to a hardcoded Google Client ID');
    assert.ok(authContent.includes('resolveGoogleClientId'), 'Auth.jsx must sanitize VITE_GOOGLE_CLIENT_ID');
    assert.ok(authContent.includes('initTokenClient'), 'Auth.jsx must support OAuth2 token popup client');
    assert.ok(authContent.includes('renderButton'), 'Auth.jsx must include GIS button support');
    assert.ok(authContent.includes('credential: response.credential'), 'Auth.jsx must send the Google ID token credential');
    assert.ok(authContent.includes('accessToken: tokenResponse.access_token'), 'Auth.jsx must send the Google OAuth2 access token');
    assert.ok(authContent.includes('googleInFlightRef'), 'Auth.jsx must prevent duplicate Google requests');
    assert.ok(!authContent.includes('isDemo'), 'Auth.jsx must not use demo Google login');
    assert.ok(authContent.includes('loadGoogleGsiScript'), 'Auth.jsx must use safe script loader avoiding duplicates');
});

test('Google Auth Frontend: Login, Signup, and Register pages share the exact same Auth implementation', () => {
    const loginPath = path.join(__dirname, '..', 'src', 'pages', 'auth', 'Login.jsx');
    const signupPath = path.join(__dirname, '..', 'src', 'pages', 'auth', 'Signup.jsx');
    const registerPath = path.join(__dirname, '..', 'src', 'pages', 'auth', 'Register.jsx');

    const loginContent = fs.readFileSync(loginPath, 'utf-8');
    const signupContent = fs.readFileSync(signupPath, 'utf-8');
    const registerContent = fs.readFileSync(registerPath, 'utf-8');

    assert.ok(loginContent.includes("<Auth initialMode=\"login\""), 'Login must render Auth with initialMode login');
    assert.ok(signupContent.includes("<Auth initialMode=\"signup\""), 'Signup must render Auth with initialMode signup');
    assert.ok(registerContent.includes("<Auth initialMode=\"signup\""), 'Register must render Auth with initialMode signup');
});

test('Google Auth Backend: api/index.js sets COOP to same-origin-allow-popups for Google Sign-In popup', () => {
    const apiIndexPath = path.join(__dirname, '..', 'api', 'index.js');
    const apiIndexContent = fs.readFileSync(apiIndexPath, 'utf-8');

    assert.ok(
        apiIndexContent.includes("policy: 'same-origin-allow-popups'"),
        "api/index.js helmet config must specify same-origin-allow-popups for COOP"
    );
});

// ---------- Backend: googleLogin with stubbed Google verification ----------
const ORIGINAL_VERIFY = OAuth2Client.prototype.verifyIdToken;
const ORIGINAL_AXIOS_GET = axios.get;

function makeRes() {
    const res = { statusCode: null, body: null, cookies: [] };
    res.cookie = (...a) => { res.cookies.push(a); };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (d) => { res.body = d; return res; };
    return res;
}

function stubGoogle(payload, { throws } = {}) {
    OAuth2Client.prototype.verifyIdToken = async function (opts) {
        assert.equal(opts.audience, EXPECTED_CLIENT_ID, 'audience must be the Web Client ID');
        if (throws) throw new Error(throws);
        return { getPayload: () => payload };
    };
}

async function withUserStubs(stubs, fn) {
    const originals = {};
    process.env.GOOGLE_CLIENT_ID = EXPECTED_CLIENT_ID;
    for (const k of Object.keys(stubs)) { originals[k] = User[k]; User[k] = stubs[k]; }
    try { await fn(); } finally {
        for (const k of Object.keys(originals)) User[k] = originals[k];
        OAuth2Client.prototype.verifyIdToken = ORIGINAL_VERIFY;
        axios.get = ORIGINAL_AXIOS_GET;
        restoreGoogleClientIdEnv();
    }
}

test('Google Auth Backend: rejects request with no credential (400)', async () => {
    process.env.GOOGLE_CLIENT_ID = EXPECTED_CLIENT_ID;
    try {
        const res = makeRes();
        await googleLogin({ body: {} }, res);
        assert.equal(res.statusCode, 400);
        assert.equal(res.body.success, false);
    } finally {
        restoreGoogleClientIdEnv();
    }
});

test('Google Auth Backend: legacy access-token/demo payloads are not accepted', async () => {
    process.env.GOOGLE_CLIENT_ID = EXPECTED_CLIENT_ID;
    try {
        const res = makeRes();
        await googleLogin({ body: { token: 'x', isDemo: true, email: 'a@b.com' } }, res);
        assert.equal(res.statusCode, 400);
    } finally {
        restoreGoogleClientIdEnv();
    }
});

test('Google Auth Backend: works with safe test-only placeholder GOOGLE_CLIENT_ID when production env is unset', async () => {
    const origClientId = process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_CLIENT_ID = TEST_PLACEHOLDER_CLIENT_ID;
    const origFindByGoogleId = User.findByGoogleId;
    User.findByGoogleId = async () => ({
        id: 'placeholder-u1',
        name: 'Placeholder User',
        email: 'placeholder@hangbug.com',
        role: 'user',
        avatar: '',
        googleId: 'g-placeholder',
        is_verified: true
    });
    OAuth2Client.prototype.verifyIdToken = async (opts) => {
        assert.equal(opts.audience, TEST_PLACEHOLDER_CLIENT_ID);
        return { getPayload: () => ({ sub: 'g-placeholder', email: 'placeholder@hangbug.com', email_verified: true }) };
    };
    try {
        const res = makeRes();
        await googleLogin({ body: { credential: 'test-token' } }, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.user.id, 'placeholder-u1');
    } finally {
        User.findByGoogleId = origFindByGoogleId;
        OAuth2Client.prototype.verifyIdToken = ORIGINAL_VERIFY;
        if (origClientId !== undefined) process.env.GOOGLE_CLIENT_ID = origClientId;
        else delete process.env.GOOGLE_CLIENT_ID;
    }
});

test('Google Auth Backend: invalid/forged/wrong-audience token is rejected (401)', async () => {
    await withUserStubs({}, async () => {
        stubGoogle(null, { throws: 'Wrong recipient, payload audience != requiredAudience' });
        const res = makeRes();
        await googleLogin({ body: { credential: 'forged' } }, res);
        assert.equal(res.statusCode, 401);
        assert.equal(res.cookies.length, 0, 'no session cookie on failure');
    });
});

test('Google Auth Backend: unverified Google email is rejected (401)', async () => {
    await withUserStubs({}, async () => {
        stubGoogle({ sub: '1', email: 'u@example.com', email_verified: false });
        const res = makeRes();
        await googleLogin({ body: { credential: 't' } }, res);
        assert.equal(res.statusCode, 401);
        assert.ok(res.body.message.includes('not verified'));
    });
});

test('Google Auth Backend: new Google user is registered once with googleId and random password', async () => {
    let created = null;
    await withUserStubs({
        findByGoogleId: async () => null,
        findByEmail: async () => null,
        createFromGoogle: async (d) => { created = d; return { id: 'new1', name: d.name, email: d.email, role: 'user', avatar: d.avatar, createdAt: new Date() }; }
    }, async () => {
        stubGoogle({ sub: 'g-123', email: 'New@HangBug.com', email_verified: true, name: 'New Coder', picture: 'https://x/y.png' });
        const res = makeRes();
        await googleLogin({ body: { credential: 't' } }, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.user.email, 'new@hangbug.com');
        assert.ok(res.body.token);
        assert.equal(res.cookies.length, 1);
        assert.equal(created.googleId, 'g-123');
        assert.ok(created.password.startsWith('$2'), 'password must be a bcrypt hash of random secret');
    });
});

test('Google Auth Backend: OAuth2 accessToken popup flow verifies audience and signs in user', async () => {
    await withUserStubs({
        findByGoogleId: async () => null,
        findByEmail: async () => null,
        createFromGoogle: async (d) => ({ id: 'oauth1', name: d.name, email: d.email, role: 'user', avatar: d.avatar, createdAt: new Date() })
    }, async () => {
        axios.get = async (url) => {
            if (url.includes('tokeninfo')) {
                return { data: { aud: EXPECTED_CLIENT_ID, sub: 'g-oauth-1', email: 'popup@hangbug.com', email_verified: 'true' } };
            }
            return { data: { sub: 'g-oauth-1', email: 'popup@hangbug.com', email_verified: true, name: 'Popup User', picture: 'https://x/p.png' } };
        };
        const res = makeRes();
        await googleLogin({ body: { accessToken: 'ya29.valid_token' } }, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.user.email, 'popup@hangbug.com');
        assert.equal(res.cookies.length, 1);
    });
});

test('Google Auth Backend: existing email/password user is linked without overwriting password or duplicating', async () => {
    let createCalled = false; let linkArgs = null;
    await withUserStubs({
        findByGoogleId: async () => null,
        findByEmail: async () => ({ id: 'u1', name: 'Jane', email: 'jane@hangbug.com', role: 'user', avatar: '', password: 'HASH', is_verified: false }),
        linkGoogleAccount: async (id, gid, avatar) => { linkArgs = { id, gid, avatar }; return { id, googleId: gid, avatar }; },
        createFromGoogle: async () => { createCalled = true; }
    }, async () => {
        stubGoogle({ sub: 'g-9', email: 'jane@hangbug.com', email_verified: true, name: 'Jane', picture: 'p' });
        const res = makeRes();
        await googleLogin({ body: { credential: 't' } }, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.user.id, 'u1');
        assert.equal(createCalled, false);
        assert.deepEqual(linkArgs, { id: 'u1', gid: 'g-9', avatar: 'p' });
        assert.equal(res.body.user.password, undefined);
    });
});

test('Google Auth Backend: email already linked to a different Google account is refused (409)', async () => {
    await withUserStubs({
        findByGoogleId: async () => null,
        findByEmail: async () => ({ id: 'u1', email: 'jane@hangbug.com', googleId: 'other', role: 'user' })
    }, async () => {
        stubGoogle({ sub: 'g-9', email: 'jane@hangbug.com', email_verified: true });
        const res = makeRes();
        await googleLogin({ body: { credential: 't' } }, res);
        assert.equal(res.statusCode, 409);
    });
});

test('Google Auth Backend: returning Google user is matched by googleId (no create)', async () => {
    let createCalled = false;
    await withUserStubs({
        findByGoogleId: async (g) => g === 'g-5' ? { id: 'u5', name: 'X', email: 'x@hangbug.com', role: 'user', avatar: 'a', googleId: 'g-5', is_verified: true } : null,
        createFromGoogle: async () => { createCalled = true; }
    }, async () => {
        stubGoogle({ sub: 'g-5', email: 'x@hangbug.com', email_verified: true });
        const res = makeRes();
        await googleLogin({ body: { credential: 't' } }, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.user.id, 'u5');
        assert.equal(createCalled, false);
    });
});

test('Google Auth Backend: expired credential returns 401 GOOGLE_TOKEN_EXPIRED with no cookie', async () => {
    await withUserStubs({}, async () => {
        stubGoogle(null, { throws: 'Token used too late, 1700000000 > 1699999999' });
        const res = makeRes();
        await googleLogin({ body: { credential: 'expired.jwt.token' } }, res);
        assert.equal(res.statusCode, 401);
        assert.equal(res.body.code, 'GOOGLE_TOKEN_EXPIRED');
        assert.ok(res.body.message.toLowerCase().includes('expired'));
        assert.equal(res.cookies.length, 0);
    });
});

test('Google Auth Backend: payload with past exp is rejected as expired (401)', async () => {
    await withUserStubs({}, async () => {
        stubGoogle({
            sub: 'g-exp',
            email: 'exp@hangbug.com',
            email_verified: true,
            iss: 'https://accounts.google.com',
            aud: EXPECTED_CLIENT_ID,
            exp: Math.floor(Date.now() / 1000) - 60
        });
        const res = makeRes();
        await googleLogin({ body: { credential: 'past-exp' } }, res);
        assert.equal(res.statusCode, 401);
        assert.equal(res.body.code, 'GOOGLE_TOKEN_EXPIRED');
        assert.equal(res.cookies.length, 0);
    });
});

test('Google Auth Backend: invalid issuer or mismatched aud payload is rejected (401)', async () => {
    await withUserStubs({}, async () => {
        stubGoogle({
            sub: 'g-bad-iss',
            email: 'bad@hangbug.com',
            email_verified: true,
            iss: 'https://evil.example.com',
            aud: EXPECTED_CLIENT_ID,
            exp: Math.floor(Date.now() / 1000) + 300
        });
        const res1 = makeRes();
        await googleLogin({ body: { credential: 'bad-iss' } }, res1);
        assert.equal(res1.statusCode, 401);
        assert.equal(res1.cookies.length, 0);

        stubGoogle({
            sub: 'g-bad-aud',
            email: 'bad@hangbug.com',
            email_verified: true,
            iss: 'accounts.google.com',
            aud: 'other-client.apps.googleusercontent.com',
            exp: Math.floor(Date.now() / 1000) + 300
        });
        const res2 = makeRes();
        await googleLogin({ body: { credential: 'bad-aud' } }, res2);
        assert.equal(res2.statusCode, 401);
        assert.equal(res2.cookies.length, 0);
    });
});

test('Google Auth Backend: P2002 race condition refuses cross-linking to a different googleId (409)', async () => {
    await withUserStubs({
        findByGoogleId: async () => null,
        findByEmail: async () => null,
        createFromGoogle: async () => {
            // Simulate another request creating the user with a different googleId first
            User.findByEmail = async () => ({
                id: 'race1',
                email: 'race@hangbug.com',
                googleId: 'different-google-id',
                role: 'user'
            });
            const err = new Error('Unique constraint failed');
            err.code = 'P2002';
            throw err;
        }
    }, async () => {
        stubGoogle({ sub: 'g-race', email: 'race@hangbug.com', email_verified: true });
        const res = makeRes();
        await googleLogin({ body: { credential: 't' } }, res);
        assert.equal(res.statusCode, 409);
        assert.equal(res.cookies.length, 0);
    });
});

test('Google Auth Backend: email/password signup, login, session persistence (/me), and logout work after Google integration', async () => {
    const bcrypt = require('bcryptjs');
    const { signup, login, logout, getMe } = require('../api/_controllers/authController');
    const { authMiddleware } = require('../api/_middlewares/authMiddleware');

    const storedUsers = new Map();
    const origCreate = User.create;
    const origFindByEmail = User.findByEmail;
    const origFindById = User.findById;

    User.create = async (name, email, password, role = 'user') => {
        const u = {
            id: 'ep-user-1',
            name,
            email,
            password,
            role,
            avatar: '',
            isVerified: false,
            is_verified: false,
            createdAt: new Date(),
            created_at: new Date()
        };
        storedUsers.set(email, u);
        return u;
    };
    User.findByEmail = async (email) => storedUsers.get(email) || null;
    User.findById = async (id) => [...storedUsers.values()].find((u) => u.id === id) || null;

    try {
        // 1. Signup with email/password
        const signupRes = makeRes();
        await signup({ body: { name: 'Dev User', email: 'dev@hangbug.com', password: 'Password123' } }, signupRes);
        assert.equal(signupRes.statusCode, 201);
        assert.equal(signupRes.body.success, true);
        assert.ok(signupRes.body.token);
        assert.equal(signupRes.cookies.length, 1);

        // 2. Duplicate email signup rejected (409)
        const dupRes = makeRes();
        await signup({ body: { name: 'Dup User', email: 'dev@hangbug.com', password: 'Password123' } }, dupRes);
        assert.equal(dupRes.statusCode, 409);

        // 3. Link Google account to same email (password must remain intact)
        const origHash = storedUsers.get('dev@hangbug.com').password;
        await withUserStubs({
            findByGoogleId: async () => null,
            linkGoogleAccount: async (id, gid, avatar) => {
                const u = [...storedUsers.values()].find((x) => x.id === id);
                u.googleId = gid;
                u.avatar = avatar;
                u.is_verified = true;
                return u;
            }
        }, async () => {
            stubGoogle({ sub: 'g-linked-1', email: 'dev@hangbug.com', email_verified: true, picture: 'https://img/a.png' });
            const gRes = makeRes();
            await googleLogin({ body: { credential: 'valid-google' } }, gRes);
            assert.equal(gRes.statusCode, 200);
            assert.equal(gRes.body.user.id, 'ep-user-1');
            assert.equal(storedUsers.get('dev@hangbug.com').password, origHash, 'password hash must not change on Google link');
        });

        // 4. Email/password login still works for the linked account
        const loginRes = makeRes();
        await login({ body: { email: 'dev@hangbug.com', password: 'Password123' } }, loginRes);
        assert.equal(loginRes.statusCode, 200);
        assert.equal(loginRes.body.success, true);
        const sessionToken = loginRes.body.token;
        assert.ok(await bcrypt.compare('Password123', storedUsers.get('dev@hangbug.com').password));

        // 5. Session persistence via authMiddleware + getMe (cookie and Bearer header)
        let nextCalled = false;
        const mwReq = { cookies: { token: sessionToken }, headers: {} };
        const mwRes = makeRes();
        await authMiddleware(mwReq, mwRes, () => { nextCalled = true; });
        assert.equal(nextCalled, true);
        const meRes = makeRes();
        await getMe(mwReq, meRes);
        assert.equal(meRes.statusCode, 200);
        assert.equal(meRes.body.user.email, 'dev@hangbug.com');

        let bearerNext = false;
        const bearerReq = { cookies: {}, headers: { authorization: `Bearer ${sessionToken}` } };
        await authMiddleware(bearerReq, makeRes(), () => { bearerNext = true; });
        assert.equal(bearerNext, true);

        // 6. Logout clears the HttpOnly cookie
        const cleared = [];
        const logoutRes = makeRes();
        logoutRes.clearCookie = (...args) => cleared.push(args);
        await logout({}, logoutRes);
        assert.equal(logoutRes.statusCode, 200);
        assert.equal(cleared.length, 1);
        assert.equal(cleared[0][0], 'token');
        assert.equal(cleared[0][1].httpOnly, true);
    } finally {
        User.create = origCreate;
        User.findByEmail = origFindByEmail;
        User.findById = origFindById;
    }
});

test('Google Auth Security: client secret and real OAuth Client IDs are never exposed in repo files', async () => {
    const Setting = require('../api/_models/settingModel');
    const { getSettings } = require('../api/_controllers/settingController');
    const origSettingGet = Setting.get;
    const origClientId = process.env.GOOGLE_CLIENT_ID;
    const origSecret = process.env.GOOGLE_CLIENT_SECRET;
    const GOOGLE_SECRET_PREFIX = 'GOC' + 'SPX-';
    const DUMMY_TEST_SECRET = 'test_only_oauth_secret_placeholder_never_expose';
    const REAL_GOOGLE_CLIENT_ID_REGEX = /\b\d{10,}-[0-9a-zA-Z_-]{15,}\.apps\.googleusercontent\.com\b/;

    try {
        process.env.GOOGLE_CLIENT_ID = EXPECTED_CLIENT_ID;
        process.env.GOOGLE_CLIENT_SECRET = DUMMY_TEST_SECRET;
        Setting.get = async () => ({ appName: 'HangBug', passingScore: 70 });

        let settingsPayload = null;
        await getSettings({}, { json: (d) => { settingsPayload = d; }, status: () => ({ json: () => {} }) });
        assert.equal(settingsPayload.success, true);
        assert.equal(settingsPayload.data.googleClientId, EXPECTED_CLIENT_ID);
        assert.ok(!JSON.stringify(settingsPayload).includes(DUMMY_TEST_SECRET), 'GET /api/settings must never leak GOOGLE_CLIENT_SECRET');
        assert.ok(!JSON.stringify(settingsPayload).includes(GOOGLE_SECRET_PREFIX), 'GET /api/settings must never leak Google client secret prefix');
        assert.ok(!JSON.stringify(settingsPayload).includes('googleClientSecret'), 'GET /api/settings must never include secret key');
    } finally {
        Setting.get = origSettingGet;
        if (origClientId !== undefined) process.env.GOOGLE_CLIENT_ID = origClientId; else delete process.env.GOOGLE_CLIENT_ID;
        if (origSecret !== undefined) process.env.GOOGLE_CLIENT_SECRET = origSecret; else delete process.env.GOOGLE_CLIENT_SECRET;
    }

    const rootDir = path.join(__dirname, '..');
    const singleFiles = [
        path.join(rootDir, '.env.example'),
        path.join(rootDir, 'vite.config.js'),
    ];
    const secretScanDirs = [
        path.join(rootDir, 'src'),
        path.join(rootDir, 'api'),
        path.join(rootDir, 'mobile', 'lib'),
        path.join(rootDir, 'mobile', 'test'),
        path.join(rootDir, 'tests'),
        path.join(rootDir, 'scripts'),
    ];
    const viteSecretCheckDirs = [
        path.join(rootDir, 'src'),
        path.join(rootDir, 'api'),
        path.join(rootDir, 'mobile', 'lib'),
    ];
    const walk = (dir) => {
        if (!fs.existsSync(dir)) return [];
        const out = [];
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) out.push(...walk(full));
            else if (/\.(js|jsx|ts|tsx|mjs|cjs|dart|json)$/.test(entry.name)) out.push(full);
        }
        return out;
    };
    for (const file of [...singleFiles, ...secretScanDirs.flatMap(walk)]) {
        if (!fs.existsSync(file)) continue;
        const content = fs.readFileSync(file, 'utf-8');
        assert.ok(!content.includes(GOOGLE_SECRET_PREFIX), `Google OAuth secret prefix must never appear in ${file}`);
        assert.ok(!REAL_GOOGLE_CLIENT_ID_REGEX.test(content), `Real Google OAuth Client ID must never be hardcoded in ${file}`);
    }
    for (const dir of viteSecretCheckDirs) {
        for (const file of walk(dir)) {
            const content = fs.readFileSync(file, 'utf-8');
            assert.ok(!content.includes('VITE_GOOGLE_CLIENT_SECRET'), `VITE_GOOGLE_CLIENT_SECRET must never appear in ${file}`);
        }
    }
});

test('Google Auth Config: rate limiter is attached to POST /api/auth/google and COOP header is set in vercel.json', () => {
    const authRoutes = fs.readFileSync(path.join(__dirname, '..', 'api', '_routes', 'authRoutes.js'), 'utf-8');
    assert.ok(authRoutes.includes('googleAuthLimiter'), 'authRoutes.js must define googleAuthLimiter');
    assert.ok(authRoutes.includes("router.post('/google', googleAuthLimiter, googleLogin)"), 'POST /api/auth/google must use googleAuthLimiter');

    const vercelConfig = fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf-8');
    assert.ok(vercelConfig.includes('Cross-Origin-Opener-Policy'), 'vercel.json must configure COOP header for auth popups');
    assert.ok(vercelConfig.includes('same-origin-allow-popups'), 'vercel.json COOP must be same-origin-allow-popups');
});
