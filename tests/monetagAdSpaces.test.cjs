const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

test('1. Global unconditional Monetag tag is removed from HTML shells', () => {
    const srcIndex = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const spaShell = fs.readFileSync(path.join(ROOT_DIR, 'api', '_generated', 'spa-shell.html'), 'utf8');
    const mobileWebIndex = fs.readFileSync(path.join(ROOT_DIR, 'mobile', 'web', 'index.html'), 'utf8');

    assert.ok(!srcIndex.includes('nap5k.com/tag.min.js'), 'index.html must not load Monetag globally');
    assert.ok(!spaShell.includes('nap5k.com/tag.min.js'), 'api/_generated/spa-shell.html must not load Monetag globally');
    assert.ok(!mobileWebIndex.includes('nap5k.com/tag.min.js'), 'mobile/web/index.html must not load Monetag globally');
});

test('2. isAllowedMonetagPath allows target pages and blocks restricted routes', async () => {
    const { isAllowedMonetagPath, MONETAG_ZONE_ID, MONETAG_SCRIPT_URL } = await import('../src/services/monetagService.js');

    assert.strictEqual(MONETAG_ZONE_ID, '12511165');
    assert.strictEqual(MONETAG_SCRIPT_URL, 'https://nap5k.com/tag.min.js');

    const allowedPaths = [
        '/',
        '/dashboard',
        '/dashboard/',
        '/quiz/start',
        '/quiz/result',
        '/technologies',
        '/technologies/html',
        '/questions',
        '/questions/what-is-html',
        '/leaderboard',
        '/blog',
        '/blog/html-tutorial-for-beginners',
        '/games'
    ];
    for (const pathname of allowedPaths) {
        assert.ok(isAllowedMonetagPath(pathname), `${pathname} must be allowed for Monetag`);
    }

    const blockedPaths = [
        '/admin',
        '/dashboard/admin',
        '/dashboard/seo',
        '/dashboard/leaderboard',
        '/leaderboard/full',
        '/technologies/level',
        '/login',
        '/signup',
        '/register',
        '/privacy-policy',
        '/terms',
        '/certificate/view',
        '/delete-account',
        '/games/code-puzzle'
    ];
    for (const pathname of blockedPaths) {
        assert.ok(!isAllowedMonetagPath(pathname), `${pathname} must be blocked from Monetag`);
    }
});

test('3. Dedicated MonetagAdSpace is mounted on Home, Dashboard, Quiz, Result, Blog, and Games Hub', () => {
    const pages = [
        'src/pages/Landing.jsx',
        'src/pages/dashboard/UserDashboard.jsx',
        'src/pages/quiz/Quiz.jsx',
        'src/pages/quiz/Result.jsx',
        'src/pages/quiz/Technologies.jsx',
        'src/pages/quiz/TechnologyDetail.jsx',
        'src/pages/questions/QuestionsHub.jsx',
        'src/pages/questions/QuestionDetail.jsx',
        'src/pages/leaderboard/Leaderboard.jsx',
        'src/pages/blog/BlogList.jsx',
        'src/pages/blog/BlogDetail.jsx',
        'src/pages/games/GamesHub.jsx'
    ];

    for (const relPath of pages) {
        const content = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
        assert.ok(content.includes('<MonetagAdSpace'), `${relPath} must mount <MonetagAdSpace />`);
    }
});

test('4. MonetagRouteGate is mounted in App.jsx and Web AdminDashboard syncs SettingsContext', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.jsx'), 'utf8');
    const adminCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'admin', 'AdminDashboard.jsx'), 'utf8');

    assert.ok(appCode.includes('<MonetagRouteGate />'), 'App.jsx must mount <MonetagRouteGate />');
    assert.ok(adminCode.includes('refreshSettings'), 'AdminDashboard.jsx must call refreshSettings after saving');
});

test('5. isKnownAppOrGoogleElement excludes Google AdSense Auto Ads and Funding Choices nodes', async () => {
    const { isKnownAppOrGoogleElement } = await import('../src/services/monetagService.js');

    const makeNode = ({ id = '', name = '', className = '', tagName = 'DIV', attrs = {}, matchSelector = false }) => ({
        nodeType: 1,
        id,
        tagName,
        className,
        classList: {
            contains: (cls) => className.split(/\s+/).includes(cls)
        },
        getAttribute: (key) => (key === 'name' ? name : attrs[key] ?? null),
        hasAttribute: (key) => Object.prototype.hasOwnProperty.call(attrs, key),
        querySelector: (sel) => (matchSelector && sel.includes('adsbygoogle') ? {} : null)
    });

    assert.ok(
        isKnownAppOrGoogleElement(makeNode({ className: 'google-auto-placed' })),
        '.google-auto-placed must be excluded from data-monetag-injected'
    );
    assert.ok(
        isKnownAppOrGoogleElement(makeNode({ tagName: 'INS', className: 'adsbygoogle' })),
        '.adsbygoogle must be excluded from data-monetag-injected'
    );
    assert.ok(
        isKnownAppOrGoogleElement(makeNode({ tagName: 'IFRAME', name: 'google_esf' })),
        'iframe[name^="google"] must be excluded from data-monetag-injected'
    );
    assert.ok(
        isKnownAppOrGoogleElement(makeNode({ tagName: 'IFRAME', id: 'aswift_1', name: 'aswift_1' })),
        'aswift iframes must be excluded from data-monetag-injected'
    );
    assert.ok(
        isKnownAppOrGoogleElement(makeNode({ tagName: 'DIV', matchSelector: true })),
        'wrapper containing Google ad nodes must be excluded from data-monetag-injected'
    );
    assert.ok(
        !isKnownAppOrGoogleElement(makeNode({ tagName: 'DIV', className: 'mt-push-toast' })),
        'non-Google injected floating ad node should still be taggable'
    );
});
