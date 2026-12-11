const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');

const ROOT_DIR = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function countWords(text) {
    return String(text || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean).length;
}

test('1. AEO Content Strategy: All required technology and voice-search question guides exist with direct-answer structure', () => {
    const { AEO_QUESTIONS, getAeoQuestionBySlug, getRelatedAeoQuestions } = require('../api/_data/aeoQuestionsData');

    const requiredSlugs = [
        // HTML
        'what-is-html',
        'what-are-html-semantic-elements',
        'difference-between-div-and-span',
        // CSS
        'what-is-css',
        'what-is-flexbox',
        'what-is-css-grid',
        // JavaScript
        'what-is-javascript',
        'difference-between-let-const-and-var',
        'what-are-javascript-closures',
        // PHP & Laravel
        'what-is-php',
        'what-is-laravel',
        'what-is-mvc-architecture',
        // MySQL
        'what-is-mysql',
        'what-is-a-primary-key',
        'difference-between-sql-join-types',
        // C#
        'what-is-csharp',
        'what-are-arrays-in-csharp',
        'single-dimensional-vs-multidimensional-arrays-csharp',
        // Voice search & conversational
        'where-can-i-practice-programming-quizzes-online',
        'how-can-i-test-my-javascript-knowledge',
        'where-can-i-practice-html-questions',
        'how-can-beginners-improve-coding-skills',
        'best-ways-to-prepare-for-programming-interviews',
        // React, Python, MongoDB, Flutter/Dart, Node.js
        'what-is-react',
        'difference-between-props-and-state-in-react',
        'what-is-python',
        'difference-between-list-and-tuple-in-python',
        'what-is-mongodb',
        'difference-between-sql-and-nosql',
        'what-is-flutter-and-dart',
        'difference-between-stateless-and-stateful-widget-in-flutter',
        'what-is-nodejs',
        'what-is-rest-api'
    ];

    assert.strictEqual(AEO_QUESTIONS.length, 33, 'Expected 33 canonical AEO question guides');

    for (const slug of requiredSlugs) {
        const q = getAeoQuestionBySlug(slug);
        assert.ok(q, `Missing required AEO question slug: ${slug}`);
        assert.ok(q.question.endsWith('?'), `${slug} question must be phrased as a question`);

        const answerWords = countWords(q.directAnswer);
        assert.ok(
            answerWords >= 25 && answerWords <= 75,
            `${slug} directAnswer should be concise (25-75 words), got ${answerWords}`
        );

        assert.ok(Array.isArray(q.keyTakeaways) && q.keyTakeaways.length >= 3, `${slug} must include >= 3 key takeaways`);
        assert.ok(Array.isArray(q.detailedExplanation) && q.detailedExplanation.length >= 1, `${slug} must include detailed explanation`);
        assert.ok(typeof q.practicalExample === 'string' && q.practicalExample.length > 40, `${slug} must include practical example`);

        if (q.trackId !== 'coding-practice') {
            assert.ok(q.codeExample && q.codeExample.code, `${slug} technical question must include a code snippet`);
        }

        const related = getRelatedAeoQuestions(q, 3);
        assert.ok(related.length >= 3, `${slug} must link to at least 3 related questions`);
        assert.ok(q.seoTitle.length <= 60, `${slug} seoTitle must be <= 60 chars (got ${q.seoTitle.length})`);
        assert.ok(q.seoDescription.length <= 160, `${slug} seoDescription must be <= 160 chars (got ${q.seoDescription.length})`);
    }
});

test('2. AEO Pre-rendering & Schema Validation: /questions and all 23 /questions/:slug pages are pre-rendered with valid Article + BreadcrumbList JSON-LD', async () => {
    const { AEO_QUESTIONS } = require('../api/_data/aeoQuestionsData');
    const { validateStructuredData } = await import(
        pathToFileURL(path.join(ROOT_DIR, 'src', 'utils', 'structuredData.js')).href
    );

    // Hub page
    const hubPath = path.join(ROOT_DIR, 'dist/questions/index.html');
    assert.ok(fs.existsSync(hubPath), 'dist/questions/index.html must exist');
    const hubHtml = fs.readFileSync(hubPath, 'utf8');
    assert.ok(hubHtml.includes('<link rel="canonical" href="https://www.hangbug.com/questions" />'), '/questions must have canonical link');
    assert.ok(hubHtml.includes('<h1'), '/questions must have an H1');
    const hubJsonMatch = hubHtml.match(/<script id="hangbug-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(hubJsonMatch && hubJsonMatch[1], '/questions must contain JSON-LD');
    const hubJson = JSON.parse(hubJsonMatch[1]);
    const hubValidation = validateStructuredData(hubJson);
    assert.strictEqual(hubValidation.valid, true, `/questions JSON-LD invalid: ${hubValidation.errors.join('; ')}`);
    assert.ok(hubJson['@graph'].some(n => n['@type'] === 'ItemList'), '/questions JSON-LD must include ItemList');
    assert.ok(hubJson['@graph'].some(n => n['@type'] === 'BreadcrumbList'), '/questions JSON-LD must include BreadcrumbList');

    // Individual question pages
    const seenTitles = new Set();
    const seenDescriptions = new Set();

    for (const q of AEO_QUESTIONS) {
        const filePath = path.join(ROOT_DIR, `dist/questions/${q.slug}/index.html`);
        assert.ok(fs.existsSync(filePath), `Pre-rendered question page must exist: dist/questions/${q.slug}/index.html`);
        const html = fs.readFileSync(filePath, 'utf8');

        const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
        const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
        const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/);

        assert.ok(titleMatch && titleMatch[1], `${q.slug} must have <title>`);
        assert.ok(h1Match && h1Match[1], `${q.slug} must have <h1>`);
        assert.ok(descMatch && descMatch[1], `${q.slug} must have meta description`);

        const title = titleMatch[1].trim();
        const h1 = h1Match[1].replace(/<[^>]*>/g, '').trim();
        const desc = descMatch[1].trim();

        assert.notStrictEqual(title.toLowerCase(), h1.toLowerCase(), `${q.slug} <title> must be distinct from <h1>`);
        assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title on ${q.slug}: ${title}`);
        seenTitles.add(title.toLowerCase());
        assert.ok(!seenDescriptions.has(desc.toLowerCase()), `Duplicate description on ${q.slug}: ${desc}`);
        seenDescriptions.add(desc.toLowerCase());
        assert.ok(desc.length <= 160, `${q.slug} meta description exceeds 160 chars: ${desc.length}`);

        assert.ok(
            html.includes(`<link rel="canonical" href="https://www.hangbug.com/questions/${q.slug}" />`),
            `${q.slug} must include exact canonical URL`
        );

        const h1Count = (html.match(/<h1\b/g) || []).length;
        assert.strictEqual(h1Count, 1, `${q.slug} must have exactly one <h1>`);

        assert.ok(html.includes('Direct Answer'), `${q.slug} must render visible Direct Answer block`);
        const rootMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
        assert.ok(rootMatch, `${q.slug} must render semantic <main>`);
        const wc = countWords(rootMatch[1]);
        assert.ok(wc >= 220, `${q.slug} must contain substantial educational content (>= 220 words), got ${wc}`);

        const jsonMatch = html.match(/<script id="hangbug-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
        assert.ok(jsonMatch && jsonMatch[1], `${q.slug} must include JSON-LD`);
        const parsed = JSON.parse(jsonMatch[1]);
        const validation = validateStructuredData(parsed);
        assert.strictEqual(validation.valid, true, `${q.slug} JSON-LD invalid: ${validation.errors.join('; ')}`);

        const types = new Set(parsed['@graph'].map(n => n['@type']));
        assert.ok(types.has('Article'), `${q.slug} JSON-LD must include Article`);
        assert.ok(types.has('BreadcrumbList'), `${q.slug} JSON-LD must include BreadcrumbList`);
        assert.ok(types.has('Organization'), `${q.slug} JSON-LD must include Organization`);
        assert.ok(types.has('WebSite'), `${q.slug} JSON-LD must include WebSite`);
        assert.ok(!types.has('FAQPage'), `${q.slug} should not assume FAQPage rich results`);
    }
});

test('3. AEO Course Schema: Qualifying published technology pages emit valid Course JSON-LD without fabricated ratings', async () => {
    const { validateStructuredData } = await import(
        pathToFileURL(path.join(ROOT_DIR, 'src', 'utils', 'structuredData.js')).href
    );

    const techFiles = [
        'dist/technologies/html/index.html',
        'dist/technologies/javascript/index.html',
        'dist/technologies/mysql/index.html'
    ];

    for (const rel of techFiles) {
        const full = path.join(ROOT_DIR, rel);
        assert.ok(fs.existsSync(full), `${rel} must exist in dist/`);
        const html = fs.readFileSync(full, 'utf8');
        const match = html.match(/<script id="hangbug-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
        assert.ok(match && match[1], `${rel} must contain JSON-LD`);
        const parsed = JSON.parse(match[1]);
        const validation = validateStructuredData(parsed);
        assert.strictEqual(validation.valid, true, `${rel} JSON-LD invalid: ${validation.errors.join('; ')}`);

        const courseNode = parsed['@graph'].find(n => n['@type'] === 'Course');
        assert.ok(courseNode, `${rel} must emit Course schema for qualifying technology track`);
        assert.strictEqual(courseNode.isAccessibleForFree, true);
        assert.ok(!courseNode.aggregateRating && !courseNode.review, 'Course schema must not contain fabricated ratings');
        assert.ok(!parsed['@graph'].some(n => n['@type'] === 'FAQPage'), `${rel} must not assume FAQPage rich results`);
    }
});

test('4. AEO Non-Duplicative FAQs: Unique FAQ questions across Homepage, Technologies, Tech Details, Blog, Games Hub, Questions Hub, and Game Pages', () => {
    const { PAGE_FAQS, TECHNOLOGY_FAQS, getGameFaqs } = require('../api/_data/aeoFaqData');
    const { GAMES_SEO_LIST } = require('../api/_utils/publicPageSeoRenderer');

    const seenQuestions = new Map();

    const record = (source, items) => {
        assert.ok(Array.isArray(items) && items.length >= 2, `${source} must define at least 2 FAQs`);
        for (const item of items) {
            const norm = item.question.trim().toLowerCase();
            assert.ok(
                !seenQuestions.has(norm),
                `Duplicate FAQ detected across "${seenQuestions.get(norm)}" and "${source}": "${item.question}"`
            );
            seenQuestions.set(norm, source);
            assert.ok(item.answer.trim().length >= 40, `FAQ answer in ${source} must be informative`);
        }
    };

    for (const [key, items] of Object.entries(PAGE_FAQS)) {
        record(`PAGE_FAQS.${key}`, items);
    }
    for (const [slug, items] of Object.entries(TECHNOLOGY_FAQS)) {
        record(`TECHNOLOGY_FAQS.${slug}`, items);
    }
    for (const game of GAMES_SEO_LIST.slice(0, 14)) {
        record(`GAME.${game.slug}`, getGameFaqs(game));
    }
});

test('5. AEO Crawlability, Sitemap, llms.txt, Express SSR, and REST API verification', async () => {
    const { AEO_QUESTIONS } = require('../api/_data/aeoQuestionsData');
    const publicSitemap = readFile('public/sitemap.xml');
    const distSitemap = readFile('dist/sitemap.xml');
    const publicLlms = readFile('public/llms.txt');
    const distLlms = readFile('dist/llms.txt');

    assert.ok(publicSitemap.includes('<loc>https://www.hangbug.com/questions</loc>'), 'sitemap must include /questions');
    assert.ok(distSitemap.includes('<loc>https://www.hangbug.com/questions</loc>'), 'dist sitemap must include /questions');
    assert.ok(publicLlms.includes('https://www.hangbug.com/questions'), 'llms.txt must include /questions');
    assert.strictEqual(publicLlms, distLlms, 'public/llms.txt and dist/llms.txt must match');

    for (const q of AEO_QUESTIONS) {
        assert.ok(
            publicSitemap.includes(`<loc>https://www.hangbug.com/questions/${q.slug}</loc>`),
            `sitemap.xml must include /questions/${q.slug}`
        );
        assert.ok(
            publicLlms.includes(`/questions/${q.slug}`),
            `llms.txt must reference /questions/${q.slug}`
        );
    }

    // Internal links check
    assert.ok(readFile('src/components/Navbar.jsx').includes("path: '/questions'"), 'Navbar must link to /questions');
    assert.ok(readFile('src/components/Footer.jsx').includes('to="/questions"'), 'Footer must link to /questions');
    assert.ok(readFile('src/pages/Landing.jsx').includes('to="/questions"'), 'Landing must link to /questions');
    assert.ok(readFile('dist/index.html').includes('href="/questions"'), 'Pre-rendered homepage must link to /questions');

    // Express SSR & API checks
    const app = require('../api/index.js');
    const server = await new Promise((resolve) => {
        const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
        const { port } = server.address();
        const get = (reqPath) => new Promise((resolve, reject) => {
            const req = http.get(`http://127.0.0.1:${port}${reqPath}`, (res) => {
                let body = '';
                res.on('data', chunk => { body += chunk; });
                res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
            });
            req.on('error', reject);
        });

        const hubRes = await get('/questions');
        assert.strictEqual(hubRes.status, 200, '/questions must return HTTP 200');
        assert.ok(hubRes.body.includes('Programming Questions &amp; Direct Answers'), '/questions SSR must render H1');

        const detailRes = await get('/questions/what-is-html');
        assert.strictEqual(detailRes.status, 200, '/questions/what-is-html must return HTTP 200');
        assert.ok(detailRes.body.includes('What is HTML?'), '/questions/what-is-html must render question H1');
        assert.ok(detailRes.body.includes('Direct Answer'), '/questions/what-is-html must render Direct Answer');

        const missingRes = await get('/questions/this-question-does-not-exist-404');
        assert.strictEqual(missingRes.status, 404, 'Unknown question slug must return HTTP 404');
        assert.strictEqual(missingRes.headers['x-robots-tag'], 'noindex, nofollow');

        const apiListRes = await get('/api/aeo/questions');
        assert.strictEqual(apiListRes.status, 200);
        const apiList = JSON.parse(apiListRes.body);
        assert.strictEqual(apiList.success, true);
        assert.strictEqual(apiList.total, 33);

        const apiDetailRes = await get('/api/aeo/questions/what-is-flexbox');
        assert.strictEqual(apiDetailRes.status, 200);
        const apiDetail = JSON.parse(apiDetailRes.body);
        assert.strictEqual(apiDetail.question.slug, 'what-is-flexbox');
        assert.ok(Array.isArray(apiDetail.relatedQuestions) && apiDetail.relatedQuestions.length >= 3);

        const apiFaqRes = await get('/api/aeo/faqs/home');
        assert.strictEqual(apiFaqRes.status, 200);
        const apiFaq = JSON.parse(apiFaqRes.body);
        assert.ok(Array.isArray(apiFaq.faqs) && apiFaq.faqs.length >= 3);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});

test('6. Cross-Platform Mobile Parity: Flutter app includes Q&A Hub, Question Detail, FAQ widget, and AEO API integration', () => {
    const router = readFile('mobile/lib/routes/app_router.dart');
    const endpoints = readFile('mobile/lib/core/constants/api_endpoints.dart');
    const footer = readFile('mobile/lib/widgets/learning_footer.dart');
    const home = readFile('mobile/lib/screens/home/home_screen.dart');
    const explore = readFile('mobile/lib/screens/explore/explore_screen.dart');
    const games = readFile('mobile/lib/screens/games/games_hub_screen.dart');

    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'mobile/lib/models/aeo_question_model.dart')));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'mobile/lib/services/aeo_service.dart')));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'mobile/lib/providers/aeo_provider.dart')));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'mobile/lib/widgets/faq_section_widget.dart')));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'mobile/lib/screens/questions/questions_hub_screen.dart')));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'mobile/lib/screens/questions/question_detail_screen.dart')));

    assert.ok(router.includes("path: '/questions'") && router.includes("path: '/questions/:slug'"));
    assert.ok(endpoints.includes("'/aeo/questions'"));
    assert.ok(footer.includes("'/questions'"));
    assert.ok(home.includes('FaqSectionWidget'));
    assert.ok(explore.includes('FaqSectionWidget'));
    assert.ok(games.includes('FaqSectionWidget'));
});
