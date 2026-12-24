const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

test('1. robots.txt verification: exists in public and dist with valid directives', () => {
    const publicRobots = fs.readFileSync(path.join(ROOT_DIR, 'public', 'robots.txt'), 'utf8');
    const distRobots = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'robots.txt'), 'utf8');

    assert.ok(publicRobots.includes('User-agent: *'), 'public/robots.txt must declare User-agent');
    assert.ok(publicRobots.includes('Allow: /'), 'public/robots.txt must allow root');
    assert.ok(publicRobots.includes('Sitemap: https://www.hangbug.com/sitemap.xml'), 'public/robots.txt must link to sitemap');

    assert.strictEqual(publicRobots, distRobots, 'dist/robots.txt must match public/robots.txt');
});

test('2. sitemap.xml verification: valid XML, includes public pages, excludes auth/utility URLs', () => {
    const publicSitemap = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
    const distSitemap = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'sitemap.xml'), 'utf8');

    assert.ok(publicSitemap.startsWith('<?xml'), 'sitemap must start with XML declaration');
    assert.ok(publicSitemap.includes('<urlset'), 'sitemap must contain urlset root tag');

    // Must include core public pages
    const requiredPages = [
        'https://www.hangbug.com/',
        'https://www.hangbug.com/technologies',
        'https://www.hangbug.com/games',
        'https://www.hangbug.com/leaderboard',
        'https://www.hangbug.com/about',
        'https://www.hangbug.com/contact',
        'https://www.hangbug.com/privacy-policy',
        'https://www.hangbug.com/terms',
        'https://www.hangbug.com/games/code-puzzle',
        'https://www.hangbug.com/games/find-the-bug'
    ];

    for (const url of requiredPages) {
        assert.ok(publicSitemap.includes(`<loc>${url}</loc>`), `sitemap must include ${url}`);
    }

    // Must NOT include authentication or account utility pages
    const prohibitedPages = [
        'https://www.hangbug.com/login',
        'https://www.hangbug.com/signup',
        'https://www.hangbug.com/register',
        'https://www.hangbug.com/forgot-password',
        'https://www.hangbug.com/reset-password',
        'https://www.hangbug.com/delete-account',
        'https://www.hangbug.com/account-deletion'
    ];

    for (const badUrl of prohibitedPages) {
        assert.ok(!publicSitemap.includes(`<loc>${badUrl}</loc>`), `sitemap must NOT include auth/utility url: ${badUrl}`);
    }

    assert.strictEqual(publicSitemap, distSitemap, 'dist/sitemap.xml must match public/sitemap.xml');
});

test('3. vercel.json verification: headers and rewrites protect static files', () => {
    const vercelConfig = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));

    const robotsHeader = vercelConfig.headers.find(h => h.source === '/robots.txt');
    assert.ok(robotsHeader, 'vercel.json must have headers for /robots.txt');
    const robotsContentType = robotsHeader.headers.find(h => h.key === 'Content-Type');
    assert.ok(robotsContentType.value.includes('text/plain'), '/robots.txt must be text/plain');

    const sitemapHeader = vercelConfig.headers.find(h => h.source === '/sitemap.xml');
    assert.ok(sitemapHeader, 'vercel.json must have headers for /sitemap.xml');
    const sitemapContentType = sitemapHeader.headers.find(h => h.key === 'Content-Type');
    assert.ok(sitemapContentType.value.includes('application/xml'), '/sitemap.xml must be application/xml');

    // Rewrite check: must not blindly rewrite /(.*) to index.html without preserving robots/sitemap/static
    const spaRewrite = vercelConfig.rewrites.find(
        r => r.destination === '/index.html' || r.destination === '/api/index.js?__hangbug_route=/$1'
    );
    assert.ok(spaRewrite, 'must have an SPA rewrite to index.html or API renderer');
    assert.notStrictEqual(spaRewrite.source, '/(.*)', 'SPA rewrite must not be unconstrained /(.*) that overrides static files');
    assert.ok(spaRewrite.source.includes('robots\\.txt'), 'SPA route rewrite must exclude robots.txt');
    assert.ok(spaRewrite.source.includes('sitemap\\.xml'), 'SPA route rewrite must exclude sitemap.xml');
    assert.ok(spaRewrite.source.includes('ads\\.txt'), 'SPA route rewrite must exclude ads.txt');
});

test('4. Canonical tag verification: removed from source index.html and unique per pre-rendered route', () => {
    const srcIndexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const distIndexHtml = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'index.html'), 'utf8');
    const distAboutHtml = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'about', 'index.html'), 'utf8');

    assert.ok(!srcIndexHtml.includes('<link rel="canonical"'), 'index.html must not contain hardcoded canonical');
    assert.ok(distIndexHtml.includes('<link rel="canonical" href="https://www.hangbug.com/" />'), 'dist/index.html must contain homepage canonical');
    assert.ok(distAboutHtml.includes('<link rel="canonical" href="https://www.hangbug.com/about" />'), 'dist/about/index.html must have its own route-specific canonical');
});

test('5. usePageSeo hook verification: exists and handles title, meta description, and canonical', () => {
    const hookCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'hooks', 'usePageSeo.js'), 'utf8');

    assert.ok(hookCode.includes('document.title = title'), 'hook must update document.title');
    assert.ok(hookCode.includes("meta[name=\"description\"]"), 'hook must update meta description');
    assert.ok(hookCode.includes("link[rel=\"canonical\"]"), 'hook must manage canonical tag');
    assert.ok(hookCode.includes("https://www.hangbug.com"), 'hook must use canonical base domain');
});

test('6. Route-specific SEO metadata applied across all specified public pages', () => {
    const seoConfigCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'config', 'seoPagesConfig.js'), 'utf8');
    const pages = [
        { file: 'src/pages/Landing.jsx', title: 'SEO_PAGES_CONFIG.home.title', configTitle: 'Hangbug: Free Interactive Quizzes, Practice & Certificates' },
        { file: 'src/pages/legal/AboutUs.jsx', title: 'SEO_PAGES_CONFIG.about.title', configTitle: 'About Hangbug: Free Interactive Quiz Practice & Certificates' },
        { file: 'src/pages/legal/ContactUs.jsx', title: 'SEO_PAGES_CONFIG.contact.title', configTitle: 'Contact Hangbug: Quiz Practice & Certificate Support' },
        { file: 'src/pages/legal/PrivacyPolicy.jsx', title: 'Privacy Policy — Hangbug Data Protection & Cookie Policy' },
        { file: 'src/pages/legal/TermsOfService.jsx', title: 'Terms of Service — Hangbug Platform Terms & Conditions' },
        { file: 'src/pages/quiz/Technologies.jsx', title: 'SEO_PAGES_CONFIG.technologies.title', configTitle: 'Interactive Tech Quizzes: Free Practice & Certificates' },
        { file: 'src/pages/games/GamesHub.jsx', title: 'SEO_PAGES_CONFIG.games.title', configTitle: 'Interactive Coding & Typing Games: Free Practice | Hangbug' },
        { file: 'src/pages/leaderboard/Leaderboard.jsx', title: 'SEO_PAGES_CONFIG.leaderboard.title', configTitle: 'Quiz Leaderboard: Free Practice & Certificates | Hangbug' }
    ];

    for (const page of pages) {
        const content = fs.readFileSync(path.join(ROOT_DIR, page.file), 'utf8');
        assert.ok(content.includes('usePageSeo'), `${page.file} must import and use usePageSeo`);
        assert.ok(content.includes(page.title), `${page.file} must specify unique title: ${page.title}`);
        if (page.configTitle) {
            assert.ok(seoConfigCode.includes(page.configTitle), `seoPagesConfig.js must specify unique title: ${page.configTitle}`);
        }
    }
});

test('7. 404 Page verification: NotFound component exists and is routed in App.jsx', () => {
    const notFoundCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'NotFound.jsx'), 'utf8');
    assert.ok(notFoundCode.includes('404'), 'NotFound must display 404');
    assert.ok(notFoundCode.includes('Return to Home'), 'NotFound must include return to home button');

    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.jsx'), 'utf8');
    assert.ok(
        appCode.includes('import NotFound from "./pages/NotFound"') ||
        appCode.includes('import("./pages/NotFound")'),
        'App.jsx must import NotFound'
    );
    assert.ok(appCode.includes('<Route path="*" element={<NotFound />} />'), 'App.jsx must route * to <NotFound />');
    assert.ok(!appCode.includes('<Route path="*" element={<Navigate to="/" replace />} />'), 'App.jsx must not redirect * to /');
});

test('8. Empty category filtering verification: Technologies and Landing filter out 0-question tracks', () => {
    const techCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'quiz/Technologies.jsx'), 'utf8');
    assert.ok(
        techCode.includes('Number(c.questionCount || 0) > 0') || techCode.includes('c.questionCount > 0'),
        'Technologies.jsx must filter out categories where questionCount <= 0'
    );

    const landingCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'Landing.jsx'), 'utf8');
    assert.ok(
        landingCode.includes('Number(t.questionCount || 0) > 0') || landingCode.includes('t.questionCount > 0'),
        'Landing.jsx must filter out categories with 0 questions'
    );

    const categoryControllerCode = fs.readFileSync(path.join(ROOT_DIR, 'api', '_controllers', 'categoryController.js'), 'utf8');
    assert.ok(categoryControllerCode.includes('hasQuestionsOnly'), 'categoryController must support filtering categories by active questions');
});

test('9. AdSense publisher ID verification: publisher metadata, route-gated script, ads.txt, and app-ads.txt use ca-pub-2412757543318629', () => {
    const srcIndexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const distIndexHtml = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'index.html'), 'utf8');
    const adsenseConsent = fs.readFileSync(path.join(ROOT_DIR, 'src', 'services', 'adsenseConsent.js'), 'utf8');
    const publicAdsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public', 'ads.txt'), 'utf8');
    const distAdsTxt = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'ads.txt'), 'utf8');
    const publicAppAdsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public', 'app-ads.txt'), 'utf8');
    const distAppAdsTxt = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'app-ads.txt'), 'utf8');

    const expectedMeta = '<meta name="google-adsense-account" content="ca-pub-2412757543318629">';
    const expectedScript = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2412757543318629';
    const expectedFundingChoices = 'https://fundingchoicesmessages.google.com/i/pub-2412757543318629?ers=1';
    const expectedAdsTxt = 'google.com, pub-2412757543318629, DIRECT, f08c47fec0942fa0';

    assert.ok(srcIndexHtml.includes(expectedMeta), 'index.html must contain the AdSense meta tag for ca-pub-2412757543318629');
    assert.ok(!srcIndexHtml.includes(expectedScript), 'index.html must not load AdSense globally');
    assert.ok(srcIndexHtml.includes(expectedFundingChoices), 'index.html must load the official Google Funding Choices CMP');
    assert.ok(!srcIndexHtml.includes('6869652365081842'), 'index.html must not contain old publisher ID');
    assert.ok(adsenseConsent.includes(expectedScript), 'route-gated service must use the existing AdSense publisher ID');
    assert.ok(adsenseConsent.includes("tcData.purpose?.consents?.[1] === true"), 'AdSense must require TCF Purpose 1 consent when GDPR applies');
    assert.ok(adsenseConsent.includes('if (storageConsentGranted && !signal?.aborted)'), 'AdSense must fail closed if consent is missing or the route has changed');
    assert.ok(adsenseConsent.includes('/^\\/(blog|questions)\\/[^/]+$/'), 'editorial content detail routes must remain eligible for AdSense');
    assert.ok(adsenseConsent.includes('/^\\/technologies\\/(?!level$)[^/]+$/'), 'technology detail routes must be eligible for AdSense');

    assert.ok(distIndexHtml.includes(expectedMeta), 'dist/index.html must contain the AdSense meta tag for ca-pub-2412757543318629');
    assert.ok(!distIndexHtml.includes(expectedScript), 'dist/index.html must not load AdSense globally');
    assert.ok(distIndexHtml.includes(expectedFundingChoices), 'dist/index.html must load the official Google Funding Choices CMP');

    assert.ok(publicAdsTxt.includes(expectedAdsTxt), 'public/ads.txt must authorize pub-2412757543318629');
    assert.strictEqual(publicAdsTxt.trim(), expectedAdsTxt, 'public/ads.txt must contain only the single official publisher declaration');
    assert.strictEqual(publicAdsTxt.trim(), distAdsTxt.trim(), 'dist/ads.txt must match public/ads.txt');

    assert.ok(publicAppAdsTxt.includes(expectedAdsTxt), 'public/app-ads.txt must authorize pub-2412757543318629');
    assert.strictEqual(publicAppAdsTxt.trim(), distAppAdsTxt.trim(), 'dist/app-ads.txt must match public/app-ads.txt');

    // Verify vercel.json headers and rewrites for /ads.txt
    const vercelConfig = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
    const adsTxtHeader = vercelConfig.headers.find(h => h.source === '/ads.txt');
    assert.ok(adsTxtHeader, 'vercel.json must configure explicit headers for /ads.txt');
    const adsContentType = adsTxtHeader.headers.find(h => h.key === 'Content-Type');
    assert.ok(adsContentType && adsContentType.value.includes('text/plain'), '/ads.txt header must specify text/plain');

    const spaRewrite = vercelConfig.rewrites.find(r => r.destination === '/api/index.js?__hangbug_route=/$1');
    assert.ok(spaRewrite, 'public SPA routes must be rewritten through the API renderer');
    assert.ok(spaRewrite.source.includes('ads\\.txt'), 'SPA route rewrite must exclude ads.txt from being rewritten');
});

test('10. Restricted routes do not initialize AdSense and broken footer article links are removed', async () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'App.jsx'), 'utf8');
    const routeGateCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'components', 'AdSenseRouteGate.jsx'), 'utf8');
    const footerCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'components', 'Footer.jsx'), 'utf8');
    const blogDetailCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'blog', 'BlogDetail.jsx'), 'utf8');
    const questionDetailCode = fs.readFileSync(path.join(ROOT_DIR, 'src', 'pages', 'questions', 'QuestionDetail.jsx'), 'utf8');
    const spaShell = fs.readFileSync(path.join(ROOT_DIR, 'api', '_generated', 'spa-shell.html'), 'utf8');
    const { isAllowedContentPath } = await import('../src/services/adsenseConsent.js');
    const prohibitedLinks = [
        '/blog/html-interview-questions-and-answers',
        '/blog/javascript-programming-concepts',
        '/blog/php-fundamentals-explained',
        '/blog/laravel-interview-preparation',
        '/blog/mysql-practice-questions-guide',
        '/blog/csharp-programming-fundamentals',
        '/blog/flutter-dart-learning-resources'
    ];

    assert.ok(appCode.includes('<AdSenseRouteGate />'), 'App must mount the route gate');
    assert.ok(routeGateCode.includes('window.location.assign'), 'leaving an ad-enabled route without router state must force a fresh document without AdSense');
    assert.ok(routeGateCode.includes('teardownAdSenseInPlace'), 'leaving an ad-enabled route with router state must tear down AdSense in place');
    assert.ok(!spaShell.includes('adsbygoogle.js'), 'API fallback shell must not load AdSense globally');
    for (const pathname of [
        '/',
        '/blog',
        '/blog/html-tutorial-for-beginners',
        '/questions',
        '/questions/what-is-html',
        '/technologies',
        '/technologies/html',
        '/games',
        '/leaderboard'
    ]) {
        assert.ok(isAllowedContentPath(pathname), `${pathname} should be an eligible public content route`);
    }
    for (const pathname of [
        '/login',
        '/signup',
        '/register',
        '/forgot-password',
        '/reset-password',
        '/delete-account',
        '/dashboard',
        '/dashboard/technologies',
        '/dashboard/leaderboard',
        '/admin',
        '/quiz/start',
        '/quiz/result',
        '/certificate/view',
        '/leaderboard/full',
        '/privacy-policy',
        '/terms',
        '/games/code-puzzle',
        '/technologies/level',
        '/blog/article/section'
    ]) {
        assert.ok(!isAllowedContentPath(pathname), `${pathname} must not be an eligible ad route`);
    }
    assert.ok(routeGateCode.includes('[data-adsense-content="published"]'), 'route gate must wait for an actual published article');
    assert.ok(blogDetailCode.includes('data-adsense-content="published"'), 'blog pages must mark actual articles as published');
    assert.ok(questionDetailCode.includes('data-adsense-content="published"'), 'Q&A pages must mark actual answers as published');
    for (const href of prohibitedLinks) {
        assert.ok(!footerCode.includes(href), `footer must not link to missing article ${href}`);
    }
});

test('11. AdSense consent runtime handles googlefcInactive, TCF decline, and TCF consent accurately', async () => {
    const consentModule = await import('../src/services/adsenseConsent.js');
    const prevWindow = global.window;
    const prevDocument = global.document;

    function setupMockDom({ hasGoogleFcInactive = false, tcfHandler = null } = {}) {
        const appendedScripts = [];
        const elementsById = new Map();
        const fundingChoicesScript = {
            id: 'google-funding-choices',
            addEventListener: () => {},
            removeEventListener: () => {}
        };
        elementsById.set('google-funding-choices', fundingChoicesScript);

        const mockWindow = {
            googlefc: { callbackQueue: [] },
            frames: hasGoogleFcInactive ? { googlefcInactive: {} } : {},
            setTimeout: global.setTimeout.bind(global),
            clearTimeout: global.clearTimeout.bind(global),
            setInterval: global.setInterval.bind(global),
            clearInterval: global.clearInterval.bind(global)
        };
        if (tcfHandler) {
            mockWindow.__tcfapi = tcfHandler;
        }

        const mockDocument = {
            head: {
                appendChild: (node) => {
                    appendedScripts.push(node);
                    if (node.id) elementsById.set(node.id, node);
                    return node;
                }
            },
            getElementById: (id) => elementsById.get(id) || null,
            querySelector: (selector) => {
                if (selector.includes('googlefcInactive') && hasGoogleFcInactive) {
                    return { name: 'googlefcInactive' };
                }
                if (selector.includes('adsbygoogle.js')) {
                    return appendedScripts.find(s => String(s.src || '').includes('adsbygoogle.js')) || null;
                }
                return null;
            },
            querySelectorAll: () => [],
            createElement: (tag) => ({
                tagName: tag.toUpperCase(),
                id: '',
                src: '',
                async: false,
                crossOrigin: '',
                addEventListener: () => {},
                removeEventListener: () => {}
            })
        };

        global.window = mockWindow;
        global.document = mockDocument;
        consentModule.__resetAdSenseConsentForTests();
        return { appendedScripts };
    }

    try {
        // Case 1: Funding Choices loaded and reported googlefcInactive (no TCF message configured)
        const case1 = setupMockDom({ hasGoogleFcInactive: true });
        const result1 = await consentModule.initializeAdSenseForContentPage(new AbortController().signal);
        assert.strictEqual(result1, true, 'googlefcInactive should allow AdSense initialization');
        assert.strictEqual(case1.appendedScripts.length, 1, 'adsbygoogle.js must be injected when googlefcInactive');
        assert.ok(case1.appendedScripts[0].src.includes('adsbygoogle.js?client=ca-pub-2412757543318629'));

        // Case 2: GDPR applies and Purpose 1 consent is declined -> fail closed
        const case2 = setupMockDom({
            tcfHandler: (cmd, version, cb) => {
                if (cmd === 'addEventListener') {
                    cb({ listenerId: 1, eventStatus: 'tcloaded', gdprApplies: true, purpose: { consents: { 1: false } } }, true);
                }
            }
        });
        const result2 = await consentModule.initializeAdSenseForContentPage(new AbortController().signal);
        assert.strictEqual(result2, false, 'declined GDPR Purpose 1 consent must fail closed');
        assert.strictEqual(case2.appendedScripts.length, 0, 'adsbygoogle.js must NOT be injected when GDPR consent is declined');

        // Case 3: GDPR applies and Purpose 1 consent is granted -> inject script
        const case3 = setupMockDom({
            tcfHandler: (cmd, version, cb) => {
                if (cmd === 'addEventListener') {
                    cb({ listenerId: 2, eventStatus: 'useractioncomplete', gdprApplies: true, purpose: { consents: { 1: true } } }, true);
                }
            }
        });
        const result3 = await consentModule.initializeAdSenseForContentPage(new AbortController().signal);
        assert.strictEqual(result3, true, 'granted GDPR Purpose 1 consent must allow AdSense');
        assert.strictEqual(case3.appendedScripts.length, 1, 'adsbygoogle.js must be injected when GDPR consent is granted');
    } finally {
        consentModule.__resetAdSenseConsentForTests();
        if (prevWindow === undefined) delete global.window;
        else global.window = prevWindow;
        if (prevDocument === undefined) delete global.document;
        else global.document = prevDocument;
    }
});
