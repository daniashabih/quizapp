const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

test('1. High-demand starter packs contain 20 verified tracks (500 unique, valid MCQs across Sessions 1–3)', () => {
    const {
        HIGH_DEMAND_TECH_PACKS,
        HIGH_DEMAND_TECH_NAMES,
        getHighDemandPackName,
        getAllHighDemandQuestions
    } = require('../api/_models/techQuestions');
    const Question = require('../api/_models/questionModel');

    const expectedTracks = [
        'CSS', 'Tailwind CSS', 'Bootstrap',
        'TypeScript', 'Next.js', 'Angular', 'Vue',
        'Laravel', 'Django', 'WordPress',
        'Flutter', 'Docker', 'SQL', 'Git', 'GitHub',
        'JavaScript', 'Python', 'Node.js', 'MySQL', 'Programming Fundamentals'
    ];

    assert.strictEqual(HIGH_DEMAND_TECH_NAMES.length, 20, `Expected 20 starter packs, got ${HIGH_DEMAND_TECH_NAMES.length}`);
    for (const track of expectedTracks) {
        assert.ok(HIGH_DEMAND_TECH_PACKS[track], `Missing starter pack for ${track}`);
        const pack = HIGH_DEMAND_TECH_PACKS[track];
        assert.strictEqual(pack.length, 25, `Expected 25 questions in ${track}, got ${pack.length}`);

        const seenNorm = new Set();
        const sessions = new Set();
        for (const q of pack) {
            assert.ok(q.questionText && q.questionText.trim().length >= 15, `Invalid questionText in ${track}`);
            assert.ok(Array.isArray(q.options) && q.options.length === 4, `Expected 4 options in ${track}: ${q.questionText}`);
            assert.strictEqual(new Set(q.options).size, 4, `Options must be distinct in ${track}: ${q.questionText}`);
            assert.ok(q.options.includes(q.correctAnswer), `correctAnswer must match one of the 4 options in ${track}: ${q.questionText}`);
            assert.ok(q.explanation && q.explanation.trim().length >= 15, `Missing explanation in ${track}: ${q.questionText}`);

            const norm = Question.normalizeQuestionText(q.questionText);
            assert.ok(!seenNorm.has(norm), `Duplicate question inside ${track}: ${q.questionText}`);
            seenNorm.add(norm);
            sessions.add(q.session);
        }

        assert.deepStrictEqual([...sessions].sort((a, b) => a - b), [1, 2, 3], `${track} must span Sessions 1, 2, and 3`);
    }

    assert.strictEqual(getAllHighDemandQuestions().length, 500, 'Total curated MCQs should be 500');
    assert.strictEqual(getHighDemandPackName('nodejs'), 'Node.js');
    assert.strictEqual(getHighDemandPackName('nextjs'), 'Next.js');
    assert.strictEqual(getHighDemandPackName('tailwindcss'), 'Tailwind CSS');
    assert.strictEqual(getHighDemandPackName('vuejs'), 'Vue');
});

test('2. Live SEO audit reconciliation updates empty/duplicate categories and auto-clears recommendation when resolved', async () => {
    const {
        enrichCategoriesWithQuestionCounts,
        reconcileLiveTechCoverageIntoAudit,
        buildPrioritizedRecommendations
    } = require('../api/_services/seoAuditService');

    const staleAudit = {
        overallScore: 92,
        criticalCount: 0,
        warningCount: 0,
        opportunityCount: 1,
        passedCount: 2,
        issues: [
            {
                id: 'robots_txt_passed',
                title: 'Robots OK',
                bucket: 'passed',
                severity: 'Info',
                status: 'Good',
                type: 'technical',
                whatIsIssue: 'OK',
                whyItMatters: 'OK',
                affectedUrls: [],
                affectedCount: 0,
                recommendedAction: 'None',
                howToFix: 'None',
                source: 'Crawler'
            },
            {
                id: 'empty_tech_categories_opportunity',
                title: 'Technology Tracks Ready for Quiz Questions & Landing Guides',
                bucket: 'opportunity',
                severity: 'Low',
                status: 'Needs attention',
                type: 'content',
                whatIsIssue: '18 enabled category record(s) in MongoDB currently have 0 quiz questions.',
                whyItMatters: 'Capture search demand.',
                affectedUrls: [{ url: '/technologies/css', label: 'CSS (/technologies/css)', detail: '0 questions' }],
                affectedCount: 1,
                recommendedAction: 'Add quiz questions via Admin -> Questions Bank or AI Generator for high-demand technologies (or disable unused/duplicate categories).',
                howToFix: 'Populate questions.',
                source: 'MongoDB'
            }
        ],
        summary: {
            contentReport: {
                technologyCoverage: []
            }
        }
    };

    // Case A: 1 empty track + 1 duplicate alias ("React" alias of "React.js")
    const partialLive = enrichCategoriesWithQuestionCounts(
        [
            { id: 'c1', name: 'CSS', isEnabled: true },
            { id: 'c2', name: 'React.js', isEnabled: true },
            { id: 'c3', name: 'React', isEnabled: true },
            { id: 'c4', name: 'Unused Track', isEnabled: false }
        ],
        [
            { category: 'React.js', _count: { _all: 399 } }
        ]
    );

    const updatedPartial = await reconcileLiveTechCoverageIntoAudit(staleAudit, partialLive);
    const partialIssue = updatedPartial.issues.find(i => i.id === 'empty_tech_categories_opportunity');
    assert.ok(partialIssue, 'empty_tech_categories_opportunity should remain while CSS is empty and React is duplicate alias');
    assert.strictEqual(partialIssue.affectedCount, 2);
    assert.strictEqual(updatedPartial.summary.contentReport.technologyCoverageSummary.emptyCount, 1);
    assert.strictEqual(updatedPartial.summary.contentReport.technologyCoverageSummary.duplicateAliasCount, 1);

    // Case B: All enabled tracks populated and unused/duplicate categories disabled
    const resolvedLive = enrichCategoriesWithQuestionCounts(
        [
            { id: 'c1', name: 'CSS', isEnabled: true },
            { id: 'c2', name: 'React.js', isEnabled: true },
            { id: 'c3', name: 'React', isEnabled: false },
            { id: 'c4', name: 'Unused Track', isEnabled: false }
        ],
        [
            { category: 'CSS', _count: { _all: 25 } },
            { category: 'React.js', _count: { _all: 399 } }
        ]
    );

    const updatedResolved = await reconcileLiveTechCoverageIntoAudit(staleAudit, resolvedLive);
    assert.strictEqual(
        updatedResolved.issues.find(i => i.id === 'empty_tech_categories_opportunity'),
        undefined,
        'empty_tech_categories_opportunity must clear automatically once all enabled tracks are populated'
    );
    const passedCheck = updatedResolved.issues.find(i => i.id === 'all_tech_categories_populated');
    assert.ok(passedCheck && passedCheck.bucket === 'passed' && passedCheck.status === 'Good');
    assert.strictEqual(updatedResolved.opportunityCount, 0);
    assert.strictEqual(updatedResolved.summary.contentReport.technologyCoverageSummary.emptyCount, 0);

    const recs = await buildPrioritizedRecommendations('www.hangbug.com', updatedResolved, null);
    assert.strictEqual(
        recs.items.find(r => r.recKey === 'audit_empty_tech_categories_opportunity'),
        undefined,
        'Recommendations list must drop audit_empty_tech_categories_opportunity once resolved'
    );
});

test('3. Backend batch-seeding & cross-platform Web + Mobile one-click SEO actions and timeouts are wired', () => {
    const questionController = readFile('api/_controllers/questionController.js');
    assert.ok(questionController.includes('prisma.question.createMany'), 'questionController must batch-insert starter packs with createMany');
    assert.ok(questionController.includes('seedableLowCoverageCount'), 'questionController coverage summary must expose seedableLowCoverageCount');

    const seoDashboardController = readFile('api/_controllers/seoDashboardController.js');
    assert.ok(seoDashboardController.includes('reconcileLiveTechCoverageIntoAudit'), 'getSeoDashboard must live-reconcile category coverage');
    assert.ok(seoDashboardController.includes('fixEmptyTechCategories'), 'seoDashboardController must expose fixEmptyTechCategories');

    const seedScript = readFile('scripts/seedHighDemandTechnologies.js');
    assert.ok(seedScript.includes('createMany') && seedScript.includes('--disable-unused'));

    // Web checks
    const webRecs = readFile('src/components/seo/SeoRecommendationsSection.jsx');
    assert.ok(webRecs.includes('Auto-Fix & Re-Audit') && webRecs.includes('Disable Unused/Duplicate'));
    assert.ok(webRecs.includes('/admin?tab=categories') && webRecs.includes('/admin?tab=questions'));

    const webAdmin = readFile('src/pages/admin/AdminDashboard.jsx');
    assert.ok(webAdmin.includes('timeout: 60000'), 'Web AdminDashboard must configure 60s timeout for bulk seeding & AI generation');

    // Mobile checks
    const mobileAdminService = readFile('mobile/lib/services/admin_service.dart');
    assert.ok(mobileAdminService.includes('Duration(seconds: 60)'), 'Mobile AdminService must override 12s Dio timeout for seeding & AI generation');

    const mobileAdminProvider = readFile('mobile/lib/providers/admin_provider.dart');
    assert.ok(mobileAdminProvider.includes('ref.invalidate(seoDashboardProvider)'), 'Mobile AdminController must invalidate seoDashboardProvider on question/category changes');

    const mobileSeoSecondary = readFile('mobile/lib/screens/admin/seo/widgets/seo_sections_secondary.dart');
    assert.ok(mobileSeoSecondary.includes('Auto-Fix & Re-Audit') && mobileSeoSecondary.includes('Disable Unused'));

    const mobileAiScreen = readFile('mobile/lib/screens/admin/admin_ai_generator_screen.dart');
    assert.ok(mobileAiScreen.includes('initialTopic') && mobileAiScreen.includes('initialCount') && mobileAiScreen.includes('max: 20'));
});
