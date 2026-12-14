const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT_DIR = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function decodeHtmlEntities(str) {
    return String(str || '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

function extractHeadMeta(html) {
    const title = decodeHtmlEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
    const description = decodeHtmlEntities((html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '').trim();
    const ogTitle = decodeHtmlEntities((html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i) || [])[1] || '').trim();
    const ogDescription = decodeHtmlEntities((html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i) || [])[1] || '').trim();
    const twitterTitle = decodeHtmlEntities((html.match(/<meta\s+name="twitter:title"\s+content="([^"]*)"/i) || [])[1] || '').trim();
    const twitterDescription = decodeHtmlEntities((html.match(/<meta\s+name="twitter:description"\s+content="([^"]*)"/i) || [])[1] || '').trim();
    const robots = decodeHtmlEntities((html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i) || [])[1] || '').trim();
    return { title, description, ogTitle, ogDescription, twitterTitle, twitterDescription, robots };
}

function assertHighAppealMetadata(label, title, description) {
    assert.ok(title && title.length >= 45 && title.length <= 60, `${label} title length ${title.length} outside 45–60: "${title}"`);
    assert.ok(description && description.length >= 110 && description.length <= 160, `${label} description length ${description.length} outside 110–160: "${description}"`);
    assert.ok(!description.endsWith('...'), `${label} description must not truncate with ellipsis: "${description}"`);

    const combined = `${title} ${description}`.toLowerCase();
    assert.ok(/\bquiz(zes)?\b/.test(combined), `${label} metadata must highlight quizzes: "${title} | ${description}"`);
    assert.ok(/\bfree\b/.test(combined), `${label} metadata must highlight free access: "${title} | ${description}"`);
    assert.ok(/\bpractice\b/.test(combined), `${label} metadata must highlight practice: "${title} | ${description}"`);
    assert.ok(/\bcertificate(s)?\b/.test(combined), `${label} metadata must highlight certificates: "${title} | ${description}"`);
}

test('1. All 7 High-Impression, Low-CTR pages have compelling 45-60 char titles and 110-160 char descriptions', async () => {
    const seoConfigMod = await import(pathToFileURL(path.join(ROOT_DIR, 'src', 'config', 'seoPagesConfig.js')).href);
    const { SEO_PAGES_CONFIG, formatBlogSeoTitle, formatBlogSeoDescription } = seoConfigMod;
    const { INITIAL_BLOG_ARTICLES } = require('../api/_models/blogArticles/initialBlogArticles');
    const { INITIAL_BLOG_ARTICLES: CLIENT_BLOG_ARTICLES } = await import(
        pathToFileURL(path.join(ROOT_DIR, 'src', 'services', 'blogArticles.js')).href
    );
    const { getAeoQuestionBySlug } = require('../api/_data/aeoQuestionsData');
    const { buildArticleSeoTitle, buildArticleSeoDescription } = require('../api/_utils/blogSeoRenderer');
    const seoController = require('../api/_controllers/seoController');

    // 1. /technologies/mysql & /technologies/mongodb
    assertHighAppealMetadata('/technologies/mysql', SEO_PAGES_CONFIG.mysql.title, SEO_PAGES_CONFIG.mysql.description);
    assertHighAppealMetadata('/technologies/mongodb', SEO_PAGES_CONFIG.mongodb.title, SEO_PAGES_CONFIG.mongodb.description);

    // 2. Blog articles (/blog/html-tutorial-for-beginners, /blog/csharp-programming-beginners-guide, /blog/mysql-database-tutorial-beginners)
    for (const slug of ['html-tutorial-for-beginners', 'csharp-programming-beginners-guide', 'mysql-database-tutorial-beginners']) {
        const serverArt = INITIAL_BLOG_ARTICLES.find(a => a.slug === slug);
        const clientArt = CLIENT_BLOG_ARTICLES.find(a => a.slug === slug);
        assert.ok(serverArt && clientArt, `Missing article ${slug}`);
        assert.strictEqual(serverArt.seoTitle, clientArt.seoTitle, `${slug} server/client seoTitle mismatch`);
        assert.strictEqual(serverArt.seoDescription, clientArt.seoDescription, `${slug} server/client seoDescription mismatch`);

        const renderedTitle = buildArticleSeoTitle(serverArt);
        const renderedDesc = buildArticleSeoDescription(serverArt);
        assert.strictEqual(renderedTitle, formatBlogSeoTitle(clientArt.seoTitle, clientArt.title));
        assert.strictEqual(renderedDesc, formatBlogSeoDescription(clientArt.seoDescription, clientArt.excerpt, clientArt.title));
        assertHighAppealMetadata(`/blog/${slug}`, renderedTitle, renderedDesc);
    }

    // 3. /login (SSR + React Auth.jsx parity, noindex preserved)
    const loginRes = await seoController.resolveAppRoute('/login');
    assert.strictEqual(loginRes.statusCode, 200);
    assert.strictEqual(loginRes.noindex, true);
    const loginHtml = seoController.renderStatusHtml(loginRes);
    const loginMeta = extractHeadMeta(loginHtml);
    assert.strictEqual(loginMeta.robots, 'noindex, nofollow');
    assertHighAppealMetadata('/login (SSR)', loginMeta.title, loginMeta.description);

    const authJsx = readFile('src/pages/auth/Auth.jsx');
    assert.ok(authJsx.includes(loginMeta.title), 'Auth.jsx must match SSR /login title');
    assert.ok(authJsx.includes(loginMeta.description), 'Auth.jsx must match SSR /login description');

    // 4. 7th GSC page: /questions/best-ways-to-prepare-for-programming-interviews
    const q = getAeoQuestionBySlug('best-ways-to-prepare-for-programming-interviews');
    assert.ok(q, 'Missing best-ways-to-prepare-for-programming-interviews AEO question');
    assertHighAppealMetadata('/questions/best-ways-to-prepare-for-programming-interviews', q.seoTitle, q.seoDescription);
});

test('2. Single-pass legacy MongoDB metadata upgrades work identically on Server and Client without breaking dangling-word test', async () => {
    const seoConfigMod = await import(pathToFileURL(path.join(ROOT_DIR, 'src', 'config', 'seoPagesConfig.js')).href);
    const { formatBlogSeoTitle, formatBlogSeoDescription } = seoConfigMod;
    const { buildArticleSeoTitle, buildArticleSeoDescription } = require('../api/_utils/blogSeoRenderer');
    const BlogPostModel = require('../api/_models/blogPostModel');
    const prisma = require('../api/_config/prisma');

    const legacyDbTitle = 'HTML Tutorial for Beginners: Learn HTML5 Step by Step | Hangbug';
    const legacyDbDesc = 'Master modern HTML5 step by step. Learn semantic elements, document structure, accessible web forms, and SEO markup with practical examples and practice quizzes.';

    const expectedTitle = 'HTML Tutorial: Free Quiz, Practice & Certificate | Hangbug';
    const expectedDesc = 'Learn HTML5 step by step with code examples, semantic tags & forms. Take free interactive HTML quizzes, practice online & earn a Hangbug certificate.';

    assert.strictEqual(buildArticleSeoTitle({ title: 'HTML Tutorial', seoTitle: legacyDbTitle }), expectedTitle);
    assert.strictEqual(formatBlogSeoTitle(legacyDbTitle, 'HTML Tutorial'), expectedTitle);
    assert.strictEqual(buildArticleSeoDescription({ title: 'HTML Tutorial', seoDescription: legacyDbDesc }), expectedDesc);
    assert.strictEqual(formatBlogSeoDescription(legacyDbDesc, '', 'HTML Tutorial'), expectedDesc);

    // Dangling-word test expectation preserved
    assert.strictEqual(
        buildArticleSeoTitle({ title: 'HTML Tutorial for Beginners: Learn HTML5 Step by Step', seoTitle: 'HTML Tutorial for Beginners: Learn HTML5 Step by | Hangbug' }),
        'HTML Tutorial for Beginners: Learn HTML5 | Hangbug'
    );
    assert.strictEqual(
        formatBlogSeoTitle('HTML Tutorial for Beginners: Learn HTML5 Step by | Hangbug', 'HTML Tutorial for Beginners: Learn HTML5 Step by Step'),
        'HTML Tutorial for Beginners: Learn HTML5 | Hangbug'
    );

    // BlogPostModel.getBySlug upgrades stale MongoDB seoTitle & seoDescription in-flight
    const origBlogPost = prisma.blogPost;
    prisma.blogPost = {
        findFirst: async () => ({
            id: 'mock_html',
            slug: 'html-tutorial-for-beginners',
            title: 'HTML Tutorial for Beginners: Learn HTML Step by Step',
            excerpt: 'Short excerpt',
            content: '## Intro\nHTML content',
            category: 'HTML',
            tags: ['HTML'],
            seoTitle: legacyDbTitle,
            seoDescription: legacyDbDesc,
            isPublished: true
        }),
        findMany: async () => [],
        update: async () => null,
        count: async () => 1
    };

    try {
        const result = await BlogPostModel.getBySlug('html-tutorial-for-beginners', { incrementView: false });
        assert.ok(result && result.article);
        assert.strictEqual(result.article.seoTitle, expectedTitle);
        assert.strictEqual(result.article.seoDescription, expectedDesc);
    } finally {
        prisma.blogPost = origBlogPost;
    }
});

test('3. Pre-rendered dist/ HTML for live low-CTR pages contains synchronized title, description, og, and twitter metadata', () => {
    const targets = [
        'dist/blog/html-tutorial-for-beginners/index.html',
        'dist/technologies/mysql/index.html',
        'dist/technologies/mongodb/index.html',
        'dist/questions/best-ways-to-prepare-for-programming-interviews/index.html'
    ];

    for (const rel of targets) {
        const html = readFile(rel);
        const meta = extractHeadMeta(html);
        assertHighAppealMetadata(rel, meta.title, meta.description);
        assert.strictEqual(meta.ogTitle, meta.title, `${rel} og:title mismatch`);
        assert.strictEqual(meta.twitterTitle, meta.title, `${rel} twitter:title mismatch`);
        assert.strictEqual(meta.ogDescription, meta.description, `${rel} og:description mismatch`);
        assert.strictEqual(meta.twitterDescription, meta.description, `${rel} twitter:description mismatch`);
    }
});

test('4. Web & Flutter Mobile parity: expandable affected pages chips, AEO model fields, MySQL/MongoDB guides, and login subtitle', () => {
    const webRecs = readFile('src/components/seo/SeoRecommendationsSection.jsx');
    assert.ok(webRecs.includes('expandedRecKeys'), 'Web SeoRecommendationsSection must support expanding all affected pages');
    assert.ok(webRecs.includes('Show less'), 'Web SeoRecommendationsSection must allow collapsing expanded affected pages');
    assert.ok(!/semrush/i.test(webRecs) && !/#4F5BD5/i.test(webRecs), 'Web SeoRecommendationsSection must preserve Hangbug branding');

    const mobileTokens = readFile('mobile/lib/screens/admin/seo/widgets/seo_theme_tokens.dart');
    assert.ok(mobileTokens.includes('class SeoAffectedChipsWrap extends StatefulWidget'), 'Mobile SeoAffectedChipsWrap must be StatefulWidget');
    assert.ok(mobileTokens.includes("Show less"), 'Mobile SeoAffectedChipsWrap must toggle Show less');

    const mobileAeoModel = readFile('mobile/lib/models/aeo_question_model.dart');
    assert.ok(mobileAeoModel.includes('final String? seoTitle;') && mobileAeoModel.includes('final String? seoDescription;'));

    const mobileGuides = readFile('mobile/lib/data/technology_guides.dart');
    assert.ok(mobileGuides.includes('free interactive SQL quizzes'), 'Mobile MySQL guide must highlight free interactive SQL quizzes');
    assert.ok(mobileGuides.includes('free interactive NoSQL quizzes'), 'Mobile MongoDB guide must highlight free interactive NoSQL quizzes');

    const mobileLogin = readFile('mobile/lib/screens/auth/login_screen.dart');
    assert.ok(mobileLogin.includes('free interactive coding quizzes, hands-on practice, and verifiable certificates'));
});
