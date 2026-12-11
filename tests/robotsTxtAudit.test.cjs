const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function read(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('1. buildRobotsTxt() stays synchronized with public/robots.txt & dist/robots.txt and follows RFC 9309 group rules', () => {
    const { buildRobotsTxt } = require('../api/_controllers/seoController');
    const generated = buildRobotsTxt();
    const publicRobots = read('public/robots.txt');
    const distRobots = read('dist/robots.txt');

    assert.strictEqual(publicRobots, generated, 'public/robots.txt must match buildRobotsTxt()');
    assert.strictEqual(distRobots, generated, 'dist/robots.txt must match buildRobotsTxt()');

    // User-agent: * block must keep Allow and Disallow contiguous (no blank line splitting the group)
    const wildcardBlockMatch = generated.match(/User-agent:\s*\*[\s\S]*?(?=\n\n# =+|\n\nUser-agent:|$)/);
    assert.ok(wildcardBlockMatch, 'robots.txt must contain a contiguous User-agent: * block');
    assert.ok(wildcardBlockMatch[0].includes('Allow: /'), 'User-agent: * must allow /');
    assert.ok(wildcardBlockMatch[0].includes('Allow: /brand-facts.json'), 'User-agent: * must explicitly allow /brand-facts.json');
    assert.ok(wildcardBlockMatch[0].includes('Disallow: /api/'), 'User-agent: * must disallow /api/');
    assert.ok(wildcardBlockMatch[0].includes('Disallow: /admin/'), 'User-agent: * must disallow /admin/');
    assert.ok(wildcardBlockMatch[0].includes('Disallow: /dashboard/'), 'User-agent: * must disallow /dashboard/');

    // Googlebot-Image must explicitly allow public assets AND disallow private routes
    const imageBotMatch = generated.match(/User-agent:\s*Googlebot-Image[\s\S]*?(?=\n\n# =+|\n\nUser-agent:|$)/);
    assert.ok(imageBotMatch, 'robots.txt must contain Googlebot-Image group');
    assert.ok(imageBotMatch[0].includes('Allow: /'), 'Googlebot-Image must allow /');
    assert.ok(imageBotMatch[0].includes('Allow: /branding/'), 'Googlebot-Image must allow /branding/');
    assert.ok(imageBotMatch[0].includes('Disallow: /api/'), 'Googlebot-Image must disallow /api/');
    assert.ok(imageBotMatch[0].includes('Disallow: /admin/'), 'Googlebot-Image must disallow /admin/');
    assert.ok(imageBotMatch[0].includes('Disallow: /dashboard/'), 'Googlebot-Image must disallow /dashboard/');
});

test('2. analyzeRobotsTxt() accurately parses User-agent groups without false positives from AI training bot blocks', () => {
    const { buildRobotsTxt } = require('../api/_controllers/seoController');
    const { analyzeRobotsTxt } = require('../api/_services/seoAuditService');

    const analysis = analyzeRobotsTxt(buildRobotsTxt());
    assert.strictEqual(analysis.valid, true, 'Generated Hangbug robots.txt must validate as valid');
    assert.strictEqual(analysis.blocksRoot, false, 'Training-bot Disallow: / must NOT trigger blocksRoot');
    assert.strictEqual(analysis.blocksWildcardRoot, false);
    assert.strictEqual(analysis.blocksGooglebotRoot, false);
    assert.strictEqual(analysis.disallowsAdmin, true);
    assert.strictEqual(analysis.disallowsApi, true);
    assert.strictEqual(analysis.hasSitemapDirective, true);
    assert.deepStrictEqual(analysis.blockedAiSearchBots, []);
    assert.deepStrictEqual(analysis.allowedAiSearchBots, [
        'OAI-SearchBot',
        'ChatGPT-User',
        'PerplexityBot',
        'Bingbot',
        'Claude-SearchBot'
    ]);
    assert.deepStrictEqual(analysis.restrictedTrainingBots, []);
    assert.deepStrictEqual(analysis.allowedTrainingBots, [
        'GPTBot',
        'Google-Extended',
        'CCBot',
        'ClaudeBot'
    ]);

    // Real wildcard root block must fail
    const wildcardBlocked = analyzeRobotsTxt([
        'User-agent: *',
        'Disallow: /',
        'Sitemap: https://www.hangbug.com/sitemap.xml'
    ].join('\n'));
    assert.strictEqual(wildcardBlocked.blocksRoot, true);
    assert.strictEqual(wildcardBlocked.blocksWildcardRoot, true);
    assert.strictEqual(wildcardBlocked.valid, false);

    // Allow: /$ only permits homepage and still blocks all other routes
    const homepageOnlyBlocked = analyzeRobotsTxt([
        'User-agent: *',
        'Allow: /$',
        'Disallow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        'Sitemap: https://www.hangbug.com/sitemap.xml'
    ].join('\n'));
    assert.strictEqual(homepageOnlyBlocked.blocksRoot, true, 'Allow: /$ with Disallow: / must still be flagged as blocking site routes');
    assert.strictEqual(homepageOnlyBlocked.valid, false);

    // Blocking Googlebot specifically must fail
    const googlebotBlocked = analyzeRobotsTxt([
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        '',
        'User-agent: Googlebot',
        'Disallow: /',
        '',
        'Sitemap: https://www.hangbug.com/sitemap.xml'
    ].join('\n'));
    assert.strictEqual(googlebotBlocked.blocksRoot, true);
    assert.strictEqual(googlebotBlocked.blocksGooglebotRoot, true);
    assert.strictEqual(googlebotBlocked.valid, false);

    // Missing /admin/ or /api/ in User-agent: * must fail even if disallowed in another bot block
    const missingWildcardDisallows = analyzeRobotsTxt([
        'User-agent: *',
        'Allow: /',
        '',
        'User-agent: OAI-SearchBot',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        '',
        'Sitemap: https://www.hangbug.com/sitemap.xml'
    ].join('\n'));
    assert.strictEqual(missingWildcardDisallows.disallowsAdmin, false);
    assert.strictEqual(missingWildcardDisallows.disallowsApi, false);
    assert.strictEqual(missingWildcardDisallows.valid, false);

    // Blocking only one AI search bot must isolate that bot without bleeding across groups
    const singleSearchBotBlocked = analyzeRobotsTxt([
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        '',
        'User-agent: PerplexityBot',
        'Disallow: /',
        '',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        '',
        'Sitemap: https://www.hangbug.com/sitemap.xml'
    ].join('\n'));
    assert.strictEqual(singleSearchBotBlocked.valid, true);
    assert.deepStrictEqual(singleSearchBotBlocked.blockedAiSearchBots, ['PerplexityBot']);
    assert.ok(singleSearchBotBlocked.allowedAiSearchBots.includes('OAI-SearchBot'));
});

test('3. runFullSeoAudit() reports Robots.txt and AI Search Discovery Access as Good with zero robots_txt_issue', async () => {
    const auditService = require('../api/_services/seoAuditService');
    const run = await auditService.runFullSeoAudit({
        domain: 'www.hangbug.com',
        useLiveHttp: false
    });

    const robotsIssue = run.issues.find(i => i.id === 'robots_txt_issue');
    assert.strictEqual(robotsIssue, undefined, 'Audit must not emit false-positive robots_txt_issue');

    const robotsPassed = run.issues.find(i => i.id === 'robots_txt_passed');
    assert.ok(robotsPassed, 'Audit must emit robots_txt_passed');
    assert.strictEqual(robotsPassed.status, 'Good');

    const techRobots = run.summary?.technicalReport?.robotsTxt;
    assert.ok(techRobots, 'summary.technicalReport.robotsTxt must be populated');
    assert.strictEqual(techRobots.valid, true);
    assert.strictEqual(techRobots.status, 'Good');

    const aiBotCheck = (run.summary?.aiReadinessChecks || []).find(c => c.id === 'ai_bots_robots');
    assert.ok(aiBotCheck, 'summary.aiReadinessChecks must contain ai_bots_robots');
    assert.strictEqual(aiBotCheck.status, 'Good');
    assert.ok(aiBotCheck.detail.includes('OAI-SearchBot'));
    assert.ok(aiBotCheck.detail.includes('GPTBot'));
});

test('4. Cross-platform Web and Mobile Technical SEO UI display parsed AI crawler policies consistently', () => {
    const webTechnical = read('src/components/seo/SeoTechnicalSection.jsx');
    const mobileTechnical = read('mobile/lib/screens/admin/seo/widgets/seo_sections_secondary.dart');

    for (const field of ['allowedAiSearchBots', 'blockedAiSearchBots', 'restrictedTrainingBots']) {
        assert.ok(webTechnical.includes(field), `Web SeoTechnicalSection.jsx must display ${field}`);
        assert.ok(mobileTechnical.includes(field), `Mobile seo_sections_secondary.dart must display ${field}`);
    }
});
