const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function countMainWords(html) {
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    const body = mainMatch ? mainMatch[1] : html;
    const plain = body
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    return plain ? plain.split(/\s+/).filter(Boolean).length : 0;
}

test('1. Recommended Fix #1: All pre-rendered sitemap pages (including /contact & /technologies/sql) have >= 200 words', () => {
    const sitemapXml = readFile('dist/sitemap.xml');
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname || '/');
    assert.ok(locs.length >= 30, `Expected at least 30 sitemap URLs, got ${locs.length}`);

    for (const routePath of locs) {
        const filePath = routePath === '/'
            ? path.join(ROOT_DIR, 'dist', 'index.html')
            : path.join(ROOT_DIR, 'dist', routePath.replace(/^\//, ''), 'index.html');
        assert.ok(fs.existsSync(filePath), `Pre-rendered file must exist for sitemap URL ${routePath}`);
        const html = fs.readFileSync(filePath, 'utf8');
        const words = countMainWords(html);
        assert.ok(
            words >= 200,
            `Pre-rendered ${routePath} must have >= 200 words (got ${words})`
        );
    }

    const contactHtml = readFile('dist/contact/index.html');
    assert.ok(contactHtml.includes('Frequently Asked Questions'), '/contact SSR must include FAQs');
    assert.ok(contactHtml.includes('Topics Our Support Team Helps With'), '/contact SSR must include support topics summary');

    const contactWeb = readFile('src/pages/legal/ContactUs.jsx');
    assert.ok(contactWeb.includes('Topics Our Team Helps With'), 'Web ContactUs.jsx must include support topics summary');
    assert.ok(contactWeb.includes('Explore Quizzes, Coding Games'), 'Web ContactUs.jsx must link to related quizzes & tutorials');

    const contactMobile = readFile('mobile/lib/screens/legal/contact_screen.dart');
    assert.ok(contactMobile.includes('Topics Our Team Helps With'), 'Mobile contact_screen.dart must include support topics summary');
    assert.ok(contactMobile.includes('Frequently Asked Questions'), 'Mobile contact_screen.dart must include FAQs');
});

test('2. Recommended Fix #2: Backend, Web, and Mobile support populating high-demand packs AND disabling unused/duplicate empty categories', () => {
    const adminRoutes = readFile('api/_routes/adminRoutes.js');
    assert.ok(adminRoutes.includes("'/technologies/disable-empty'"), 'adminRoutes.js must expose POST /technologies/disable-empty');
    assert.ok(adminRoutes.includes("'/questions/seed-high-demand'"), 'adminRoutes.js must expose POST /questions/seed-high-demand');
    assert.ok(adminRoutes.includes("'/questions/coverage'"), 'adminRoutes.js must expose GET /questions/coverage');

    const categoryController = readFile('api/_controllers/categoryController.js');
    assert.ok(categoryController.includes('disableEmptyCategories'), 'categoryController.js must implement disableEmptyCategories');

    const questionController = readFile('api/_controllers/questionController.js');
    assert.ok(questionController.includes('unusedOrDuplicateCategories'), 'questionController.js must classify unusedOrDuplicateCategories');

    const webAdmin = readFile('src/pages/admin/AdminDashboard.jsx');
    assert.ok(webAdmin.includes('handleDisableEmptyCategories'), 'Web AdminDashboard must support disabling unused/duplicate empty categories');
    assert.ok(webAdmin.includes('handleSeedHighDemand'), 'Web AdminDashboard must support seeding high-demand packs');

    const webSeoModal = readFile('src/components/seo/SeoIssueDetailModal.jsx');
    assert.ok(webSeoModal.includes('/admin?tab=categories'), 'Web SeoIssueDetailModal must link to Manage Categories');

    const mobileEndpoints = readFile('mobile/lib/core/constants/api_endpoints.dart');
    assert.ok(mobileEndpoints.includes("'/admin/questions/coverage'"), 'Mobile api_endpoints.dart must include adminQuestionCoverage');
    assert.ok(mobileEndpoints.includes("'/admin/questions/seed-high-demand'"), 'Mobile api_endpoints.dart must include adminSeedHighDemand');
    assert.ok(mobileEndpoints.includes("'/admin/technologies/disable-empty'"), 'Mobile api_endpoints.dart must include adminDisableEmptyCategories');

    const mobileQuestions = readFile('mobile/lib/screens/admin/admin_questions_screen.dart');
    assert.ok(mobileQuestions.includes('seedHighDemandQuestions'), 'Mobile AdminQuestionsScreen must support seeding high-demand tracks');
    assert.ok(mobileQuestions.includes('disableEmptyCategories'), 'Mobile AdminQuestionsScreen must support disabling empty/duplicate categories');

    const mobileCategories = readFile('mobile/lib/screens/admin/admin_categories_screen.dart');
    assert.ok(mobileCategories.includes('seedHighDemandQuestions'), 'Mobile AdminCategoriesScreen must support seeding starter packs');
    assert.ok(mobileCategories.includes('disableEmptyCategories'), 'Mobile AdminCategoriesScreen must support disabling unused categories');

    const mobileSeoSheet = readFile('mobile/lib/screens/admin/seo/widgets/seo_issue_detail_sheet.dart');
    assert.ok(mobileSeoSheet.includes("'/admin/questions'"), 'Mobile SEO sheet must link to Question Bank');
    assert.ok(mobileSeoSheet.includes("'/admin/categories'"), 'Mobile SEO sheet must link to Manage Categories');
    assert.ok(mobileSeoSheet.includes("'/admin/ai-generator'"), 'Mobile SEO sheet must link to AI Generator');
});

test('3. Recommended Fix #3: Zero orphan sitemap pages in pre-rendered HTML & full contextual linking on Web and Mobile', () => {
    const sitemapXml = readFile('dist/sitemap.xml');
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname || '/');
    const inboundCounts = new Map(locs.map(p => [p, 0]));

    for (const routePath of locs) {
        const filePath = routePath === '/'
            ? path.join(ROOT_DIR, 'dist', 'index.html')
            : path.join(ROOT_DIR, 'dist', routePath.replace(/^\//, ''), 'index.html');
        const html = fs.readFileSync(filePath, 'utf8');
        const hrefs = new Set(
            [...html.matchAll(/<a\s+[^>]*href=["']([^"'#]+)["']/gi)]
                .map(m => m[1].split('?')[0].replace(/\/+$/, '') || '/')
        );
        for (const href of hrefs) {
            if (inboundCounts.has(href) && href !== routePath) {
                inboundCounts.set(href, inboundCounts.get(href) + 1);
            }
        }
    }

    const orphans = [...inboundCounts.entries()].filter(([p, count]) => p !== '/' && count === 0);
    assert.deepStrictEqual(orphans, [], `Found orphan sitemap pages with 0 inbound links: ${JSON.stringify(orphans)}`);

    for (const target of ['/technologies/react', '/technologies/mongodb', '/technologies/python', '/contact']) {
        assert.ok(
            (inboundCounts.get(target) || 0) >= 3,
            `Expected ${target} to have >= 3 contextual inbound links, got ${inboundCounts.get(target)}`
        );
    }

    const webFooter = readFile('src/components/Footer.jsx');
    assert.ok(webFooter.includes("slug: 'sql'"), 'Web Footer.jsx must include SQL technology link');
    assert.ok(webFooter.includes("slug: 'typescript'"), 'Web Footer.jsx must include high-demand technology links');

    const mobileFooter = readFile('mobile/lib/widgets/learning_footer.dart');
    assert.ok(mobileFooter.includes("'/technologies/sql'"), 'Mobile LearningFooter must include SQL technology link');
    assert.ok(mobileFooter.includes("'/technologies/typescript'"), 'Mobile LearningFooter must include high-demand technology links');
});

test('4. Curated High-Demand Starter Packs cover 20 flagship tracks (500 verified MCQs, zero duplicates, valid answers)', () => {
    const {
        HIGH_DEMAND_TECH_NAMES,
        getHighDemandPackName,
        getHighDemandPack,
        getAllHighDemandQuestions
    } = require('../api/_models/techQuestions');
    const Question = require('../api/_models/questionModel');

    assert.strictEqual(HIGH_DEMAND_TECH_NAMES.length, 20, `Expected 20 curated packs, got ${HIGH_DEMAND_TECH_NAMES.length}`);
    for (const requiredTrack of [
        'CSS', 'Tailwind CSS', 'Bootstrap', 'TypeScript', 'Next.js',
        'Angular', 'Vue', 'Laravel', 'Django', 'WordPress',
        'Flutter', 'Docker', 'SQL', 'Git', 'GitHub',
        'JavaScript', 'Python', 'Node.js', 'MySQL', 'Programming Fundamentals'
    ]) {
        assert.ok(
            HIGH_DEMAND_TECH_NAMES.includes(requiredTrack),
            `Missing starter pack for high-demand track: ${requiredTrack}`
        );
    }

    assert.strictEqual(getHighDemandPackName('nodejs'), 'Node.js');
    assert.strictEqual(getHighDemandPackName('tailwindcss'), 'Tailwind CSS');
    assert.strictEqual(getHighDemandPackName('nextjs'), 'Next.js');
    assert.strictEqual(getHighDemandPackName('vue.js'), 'Vue');

    const allQuestions = getAllHighDemandQuestions();
    assert.strictEqual(allQuestions.length, 500, `Expected 500 total starter questions, got ${allQuestions.length}`);

    for (const track of HIGH_DEMAND_TECH_NAMES) {
        const pack = getHighDemandPack(track);
        assert.strictEqual(pack.length, 25, `Expected 25 questions for ${track}, got ${pack.length}`);
        const seen = new Set();
        const sessions = new Set();
        for (const q of pack) {
            assert.ok(q.questionText && q.questionText.length > 10, `Empty questionText in ${track}`);
            const norm = Question.normalizeQuestionText(q.questionText);
            assert.ok(!seen.has(norm), `Duplicate question detected in ${track}: ${q.questionText}`);
            seen.add(norm);
            assert.ok(Array.isArray(q.options) && q.options.length === 4, `Expected 4 options in ${track}`);
            assert.ok(q.options.includes(q.correctAnswer), `correctAnswer not in options for ${track}: ${q.questionText}`);
            assert.ok(q.explanation && q.explanation.length > 10, `Missing explanation in ${track}`);
            sessions.add(q.session);
        }
        assert.deepStrictEqual([...sessions].sort(), [1, 2, 3], `${track} must span Sessions 1, 2, and 3`);
    }
});

test('5. One-click SEO Empty/Low-Coverage Tech Auto-Fix works consistently across Backend, Web, and Mobile', () => {
    const adminRoutes = readFile('api/_routes/adminRoutes.js');
    assert.ok(adminRoutes.includes("'/seo/fix-empty-categories'"), 'adminRoutes.js must expose POST /seo/fix-empty-categories');

    const seoController = readFile('api/_controllers/seoDashboardController.js');
    assert.ok(seoController.includes('exports.fixEmptyTechCategories'), 'seoDashboardController.js must export fixEmptyTechCategories');
    assert.ok(seoController.includes('seedHighDemandQuestionsCore'), 'fixEmptyTechCategories must call seedHighDemandQuestionsCore');
    assert.ok(seoController.includes('disableEmptyCategoriesCore'), 'fixEmptyTechCategories must call disableEmptyCategoriesCore');

    const auditService = require('../api/_services/seoAuditService');
    const enriched = auditService.enrichCategoriesWithQuestionCounts(
        [
            { id: '1', name: 'React.js', isEnabled: true },
            { id: '2', name: 'React', isEnabled: true },
            { id: '3', name: 'JavaScript', isEnabled: true },
            { id: '4', name: 'CSS', isEnabled: true },
            { id: '5', name: 'Azure, Agile and DevOps, Dart', isEnabled: true }
        ],
        [
            { category: 'React.js', _count: { _all: 399 } },
            { category: 'JavaScript', _count: { _all: 6 } }
        ]
    );
    const reactAlias = enriched.find(c => c.name === 'React');
    const jsLow = enriched.find(c => c.name === 'JavaScript');
    const cssEmpty = enriched.find(c => c.name === 'CSS');
    const unusedCombined = enriched.find(c => c.name.includes(','));
    assert.strictEqual(reactAlias.isDuplicateAlias, true, 'React should be flagged as duplicate alias of React.js');
    assert.strictEqual(reactAlias.coveredByAlias, 'React.js');
    assert.strictEqual(jsLow.hasStarterPack, true, 'JavaScript must expose a starter pack');
    assert.strictEqual(jsLow.recommendedAction, 'seed', 'Low-coverage JavaScript (<15 Qs) should recommend seed');
    assert.strictEqual(cssEmpty.hasStarterPack, true, 'CSS must expose a starter pack');
    assert.strictEqual(unusedCombined.recommendedAction, 'disable', 'Empty combined track should recommend disable');

    // Web parity checks
    const webSeoService = readFile('src/services/seoService.js');
    assert.ok(webSeoService.includes('/admin/seo/fix-empty-categories'), 'Web seoService must call /admin/seo/fix-empty-categories');
    const webSeoDashboard = readFile('src/pages/seo/SeoDashboard.jsx');
    assert.ok(webSeoDashboard.includes('handleFixEmptyCategories'), 'Web SeoDashboard must wire handleFixEmptyCategories');
    const webSeoAudit = readFile('src/components/seo/SeoAuditSection.jsx');
    assert.ok(webSeoAudit.includes('Auto-Fix & Re-Audit'), 'Web SeoAuditSection must offer Auto-Fix & Re-Audit');
    assert.ok(webSeoAudit.includes('/admin?tab=categories'), 'Web SeoAuditSection must link to Manage Categories');
    const webSeoContent = readFile('src/components/seo/SeoContentSection.jsx');
    assert.ok(webSeoContent.includes('onFixEmptyCategories'), 'Web SeoContentSection must wire one-click starter pack & disable actions');

    // Mobile parity checks
    const mobileEndpoints = readFile('mobile/lib/core/constants/api_endpoints.dart');
    assert.ok(mobileEndpoints.includes('/admin/seo/fix-empty-categories'), 'Mobile ApiEndpoints must include adminSeoFixEmptyCategories');
    const mobileSeoService = readFile('mobile/lib/services/seo_service.dart');
    assert.ok(mobileSeoService.includes('fixEmptyCategories'), 'Mobile SeoService must implement fixEmptyCategories');
    const mobileSeoScreen = readFile('mobile/lib/screens/admin/seo/admin_seo_dashboard_screen.dart');
    assert.ok(mobileSeoScreen.includes('_fixEmptyCategories'), 'Mobile AdminSeoDashboardScreen must wire _fixEmptyCategories');
    const mobilePrimary = readFile('mobile/lib/screens/admin/seo/widgets/seo_sections_primary.dart');
    assert.ok(mobilePrimary.includes('Technology Track Quiz Coverage'), 'Mobile SeoContentTab must render Technology Track Quiz Coverage');
    assert.ok(mobilePrimary.includes('Auto-Fix & Re-Audit'), 'Mobile SeoAuditTab must offer Auto-Fix & Re-Audit');
    const mobileSecondary = readFile('mobile/lib/screens/admin/seo/widgets/seo_sections_secondary.dart');
    assert.ok(mobileSecondary.includes('audit_empty_tech_categories_opportunity'), 'Mobile SeoRecommendationsTab must surface quick actions');
    const mobileAiGen = readFile('mobile/lib/screens/admin/admin_ai_generator_screen.dart');
    assert.ok(mobileAiGen.includes('initialTopic') && mobileAiGen.includes('max: 20'), 'Mobile AdminAiGeneratorScreen must accept initialTopic and support up to 20 questions');
});
