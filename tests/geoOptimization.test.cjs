const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT_DIR = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function extractJsonLd(html) {
    const m = html.match(/<script id="hangbug-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(m && m[1], 'HTML must contain #hangbug-jsonld script');
    return JSON.parse(m[1].trim());
}

test('1. GEO Brand Entity Consistency across Web, SSR, llms.txt, and Mobile', () => {
    const brandEntityJs = readFile('src/config/brandEntity.js');
    const indexHtml = readFile('index.html');
    const landing = readFile('src/pages/Landing.jsx');
    const aboutWeb = readFile('src/pages/legal/AboutUs.jsx');
    const footerWeb = readFile('src/components/Footer.jsx');
    const llmsTxt = readFile('public/llms.txt');
    const llmsFullTxt = readFile('public/llms-full.txt');
    const manifest = JSON.parse(readFile('public/manifest.json'));
    const mobileStrings = readFile('mobile/lib/core/constants/app_strings.dart');
    const mobileBrandKb = readFile('mobile/lib/core/constants/brand_knowledge_base.dart');
    const mobileAbout = readFile('mobile/lib/screens/legal/about_screen.dart');

    const category = 'Programming Education and Coding Practice Platform';
    assert.ok(brandEntityJs.includes(category), 'brandEntity.js must declare canonical category');
    assert.ok(indexHtml.includes(category), 'index.html must include canonical category');
    assert.ok(landing.includes(category), 'Landing.jsx must include canonical category');
    assert.ok(aboutWeb.includes(category), 'AboutUs.jsx must include canonical category');
    const brandKb = JSON.parse(readFile('src/config/brandKnowledgeBase.json'));
    assert.strictEqual(brandKb.category, category, 'brandKnowledgeBase.json must declare canonical category');
    assert.ok(
        footerWeb.includes(category) || footerWeb.includes('OFFICIAL_BRAND_DESCRIPTION'),
        'Footer.jsx must display canonical brand description or category'
    );
    assert.ok(llmsTxt.includes(category), 'public/llms.txt must include canonical category');
    assert.ok(llmsFullTxt.includes(category), 'public/llms-full.txt must include canonical category');
    assert.ok(manifest.name.includes(category), 'public/manifest.json must include canonical category');
    assert.ok(
        mobileStrings.includes(category) || mobileStrings.includes('BrandKnowledgeBase.category'),
        'Mobile app_strings.dart must include or reference canonical category'
    );
    assert.ok(mobileBrandKb.includes(category), 'Mobile brand_knowledge_base.dart must include canonical category');
    assert.ok(mobileAbout.includes('AppStrings.brandCategory'), 'Mobile about_screen.dart must display canonical category');

    // Consistent URL & support contact
    assert.ok(llmsTxt.includes('https://www.hangbug.com/'), 'llms.txt must use canonical https://www.hangbug.com/');
    assert.ok(llmsTxt.includes('support@hangbug.com'), 'llms.txt must include support@hangbug.com');
    assert.ok(llmsFullTxt.includes('80% by default'), 'llms-full.txt must document accurate 80% default certificate threshold');
    assert.ok(!llmsFullTxt.includes('Pass: 60-74%'), 'llms-full.txt must not retain outdated 60-74% certificate tiers');
});

test('2. GEO Structured Data: Organization, WebSite, SoftwareApplication, and FAQPage schemas valid with zero fabricated fields', async () => {
    const { validateStructuredData, buildPageStructuredData } = await import(
        pathToFileURL(path.join(ROOT_DIR, 'src', 'utils', 'structuredData.js')).href
    );

    const indexJsonLd = extractJsonLd(readFile('index.html'));
    const indexValidation = validateStructuredData(indexJsonLd);
    assert.strictEqual(indexValidation.valid, true, `index.html JSON-LD invalid: ${indexValidation.errors.join('; ')}`);

    const org = indexJsonLd['@graph'].find(n => n['@type'] === 'Organization');
    assert.ok(org, 'Organization node required');
    assert.deepStrictEqual(org.alternateName, ['HANGBUG', 'HangBug']);
    assert.strictEqual(org.slogan, 'Programming Education and Coding Practice Platform');
    assert.ok(Array.isArray(org.knowsAbout) && org.knowsAbout.includes('Programming Education'));
    assert.strictEqual(org.email, 'support@hangbug.com');

    const site = indexJsonLd['@graph'].find(n => n['@type'] === 'WebSite');
    assert.ok(site, 'WebSite node required');
    assert.deepStrictEqual(site.alternateName, ['HANGBUG', 'HangBug']);
    assert.strictEqual(site.about?.['@id'], 'https://www.hangbug.com/#organization');

    const techGraph = buildPageStructuredData({
        title: 'Free HTML Quiz: Interactive Practice & Certificate | Hangbug',
        description: 'Practice HTML5 semantic elements and accessible forms on Hangbug.',
        canonicalPath: '/technologies/html',
        faqs: [
            {
                question: 'What is the difference between semantic HTML elements and div?',
                answer: 'Semantic elements describe document structure for browsers, screen readers, and crawlers.'
            }
        ],
        dateModified: '2026-12-02'
    });
    const techValidation = validateStructuredData(techGraph);
    assert.strictEqual(techValidation.valid, true, `Tech JSON-LD invalid: ${techValidation.errors.join('; ')}`);
    assert.ok(techGraph['@graph'].some(n => n['@type'] === 'FAQPage'), 'Technology JSON-LD must include FAQPage');
});

test('3. GEO AI-Readable Technology Guides: Complete structure on Web, Pre-rendered HTML, and Mobile', () => {
    const { TECHNOLOGY_GEO_GUIDES, getTechnologyGeoGuide } = require('../api/_utils/technologyGeoGuides');

    const requiredSlugs = [
        'html', 'css', 'javascript', 'react', 'php', 'laravel',
        'mysql', 'mongodb', 'flutter', 'dart', 'python', 'sql',
        'csharp', 'programming-fundamentals'
    ];
    for (const slug of requiredSlugs) {
        const guide = getTechnologyGeoGuide(slug);
        assert.ok(guide, `Missing technology GEO guide for ${slug}`);
        assert.ok(guide.introduction && guide.introduction.length >= 40, `${slug} must have introduction`);
        assert.ok(guide.whatItIs && guide.whatItIs.length >= 30, `${slug} must have whatItIs definition`);
        assert.ok(Array.isArray(guide.whatItIsUsedFor) && guide.whatItIsUsedFor.length >= 3, `${slug} must list use cases`);
        assert.ok(Array.isArray(guide.importantConcepts) && guide.importantConcepts.length >= 2, `${slug} must list important concepts`);
        assert.ok(Array.isArray(guide.commonQuestions) && guide.commonQuestions.length >= 2, `${slug} must list common Q&As`);
        assert.ok(Array.isArray(guide.learningObjectives) && guide.learningObjectives.length >= 2, `${slug} must list learning objectives`);
        assert.ok(guide.quizInfo && guide.quizInfo.length >= 30, `${slug} must describe quiz info`);
        assert.ok(Array.isArray(guide.references) && guide.references.length >= 1, `${slug} must cite official references`);
        assert.ok(guide.lastUpdated, `${slug} must have lastUpdated date`);
    }

    // Verify React TechnologyDetail consumes technologyGeoGuides
    const techDetailReact = readFile('src/pages/quiz/TechnologyDetail.jsx');
    assert.ok(techDetailReact.includes('getTechnologyGeoGuide'), 'TechnologyDetail.jsx must use getTechnologyGeoGuide');
    assert.ok(techDetailReact.includes('Important {geoGuide.name} Concepts Reference'), 'TechnologyDetail.jsx must render concepts table');
    assert.ok(techDetailReact.includes('Official References'), 'TechnologyDetail.jsx must render official references');

    // Verify pre-rendered HTML for populated technology pages includes structured tables, Q&As, references, and FAQPage schema
    for (const slug of ['html', 'javascript', 'php', 'laravel', 'mysql', 'dart', 'python']) {
        const htmlPath = path.join(ROOT_DIR, 'dist', 'technologies', slug, 'index.html');
        if (fs.existsSync(htmlPath)) {
            const html = fs.readFileSync(htmlPath, 'utf8');
            assert.ok(html.includes('<table'), `dist/technologies/${slug}/index.html must include semantic concepts <table>`);
            assert.ok(html.includes('Official Documentation &amp; References'), `dist/technologies/${slug}/index.html must include official references`);
            assert.ok(html.includes('<time datetime='), `dist/technologies/${slug}/index.html must include updated <time>`);
            const jsonLd = extractJsonLd(html);
            assert.ok(jsonLd['@graph'].some(n => n['@type'] === 'FAQPage'), `dist/technologies/${slug}/index.html must emit FAQPage JSON-LD`);
        }
    }

    // Verify Mobile parity
    const mobileGuides = readFile('mobile/lib/data/technology_guides.dart');
    const mobileGuideSheet = readFile('mobile/lib/widgets/technology_guide_sheet.dart');
    const mobileExplore = readFile('mobile/lib/screens/explore/explore_screen.dart');
    assert.ok(mobileGuides.includes('TechnologyGuidesRegistry'), 'Mobile must define TechnologyGuidesRegistry');
    assert.ok(mobileGuideSheet.includes('Official Documentation References'), 'Mobile guide sheet must display references');
    assert.ok(mobileExplore.includes('TechnologyGuideSheet.show'), 'Mobile ExploreScreen must open TechnologyGuideSheet');

    assert.ok(Object.keys(TECHNOLOGY_GEO_GUIDES).length >= 24, 'Expected at least 24 technology GEO guides');
});

test('4. GEO Citation-Worthy Educational Guides cover all 7 flagship topics with tables, Q&As, code, and references', () => {
    const { INITIAL_BLOG_ARTICLES, GEO_EDUCATIONAL_GUIDES } = require('../api/_models/blogArticles/initialBlogArticles');
    const expectedSlugs = [
        'html-interview-questions-and-answers',
        'javascript-programming-concepts',
        'php-fundamentals-explained',
        'laravel-interview-preparation',
        'mysql-practice-questions-guide',
        'csharp-programming-fundamentals',
        'flutter-dart-learning-resources'
    ];

    assert.strictEqual(GEO_EDUCATIONAL_GUIDES.length, 7, 'Expected 7 flagship GEO educational guides');

    for (const slug of expectedSlugs) {
        const article = INITIAL_BLOG_ARTICLES.find(a => a.slug === slug);
        assert.ok(article, `Missing flagship GEO guide: ${slug}`);
        assert.strictEqual(article.isPublished, true, `${slug} must be published`);
        assert.ok(article.content.includes('| :--- |'), `${slug} must include a Markdown reference table`);
        assert.ok(article.content.includes('## Frequently Asked Questions'), `${slug} must include a Q&A section`);
        assert.ok(article.content.includes('## Authoritative References'), `${slug} must cite authoritative external references`);
        assert.ok(article.content.includes('```'), `${slug} must include original code examples`);
        assert.ok(article.updatedAt instanceof Date, `${slug} must include updatedAt Date`);
    }

    // Verify BlogDetail displays Updated date & passes faqs
    const blogDetail = readFile('src/pages/blog/BlogDetail.jsx');
    assert.ok(blogDetail.includes('Updated <time dateTime={dateModifiedIso}>'), 'BlogDetail.jsx must render updated <time>');
    assert.ok(blogDetail.includes('faqs: articleFaqs'), 'BlogDetail.jsx must pass extracted FAQs to usePageSeo');
});

test('5. GEO AI Crawler Accessibility Policy distinguishes search discovery vs. model-training crawlers and protects private routes', () => {
    const publicRobots = readFile('public/robots.txt');
    const distRobots = readFile('dist/robots.txt');
    assert.strictEqual(publicRobots, distRobots, 'public/robots.txt and dist/robots.txt must stay synchronized');

    // Search discovery crawlers explicitly allowed on public content
    for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Bingbot', 'Claude-SearchBot']) {
        const blockRegex = new RegExp(`User-agent: ${bot}[\\s\\S]*?(?=\\nUser-agent:|\\n# Canonical Sitemap|$)`);
        const match = publicRobots.match(blockRegex);
        assert.ok(match, `robots.txt must declare explicit policy for ${bot}`);
        assert.ok(match[0].includes('Allow: /'), `${bot} must be allowed on public pages`);
        assert.ok(match[0].includes('Disallow: /api/'), `${bot} must be disallowed from /api/`);
        assert.ok(match[0].includes('Disallow: /admin/'), `${bot} must be disallowed from /admin/`);
        assert.ok(match[0].includes('Disallow: /dashboard/'), `${bot} must be disallowed from /dashboard/`);
        assert.ok(match[0].includes('Disallow: /quiz/start'), `${bot} must be disallowed from /quiz/start`);
    }

    // AI model crawlers allowed on public content (so AI assistants know Hangbug) but kept out of private routes
    for (const modelBot of ['GPTBot', 'Google-Extended', 'CCBot', 'ClaudeBot']) {
        const blockRegex = new RegExp(`User-agent: ${modelBot}[\\s\\S]*?(?=\\nUser-agent:|\\n# Canonical Sitemap|$)`);
        const match = publicRobots.match(blockRegex);
        assert.ok(match, `robots.txt must declare explicit policy for ${modelBot}`);
        assert.ok(match[0].includes('Allow: /'), `${modelBot} must be allowed on public pages`);
        assert.ok(!/\nDisallow: \/\r?\n/.test(match[0] + '\n'), `${modelBot} must not be blocked from the whole site`);
        assert.ok(match[0].includes('Disallow: /api/'), `${modelBot} must be disallowed from /api/`);
        assert.ok(match[0].includes('Disallow: /dashboard/'), `${modelBot} must be disallowed from /dashboard/`);
    }

    // Server header protection for /api/*
    const apiIndex = readFile('api/index.js');
    assert.ok(apiIndex.includes("res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')"), 'api/index.js must apply X-Robots-Tag to /api/*');

    const vercelConfig = JSON.parse(readFile('vercel.json'));
    const apiHeader = vercelConfig.headers.find(h => h.source === '/api/(.*)');
    assert.ok(apiHeader, 'vercel.json must configure headers for /api/(.*)');
    assert.ok(
        apiHeader.headers.some(h => h.key === 'X-Robots-Tag' && h.value.includes('noindex')),
        'vercel.json must set X-Robots-Tag noindex on /api/(.*)'
    );
});
