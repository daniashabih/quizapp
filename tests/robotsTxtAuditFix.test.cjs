const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

test('1. buildRobotsTxt() generates RFC 9309 compliant robots.txt synchronized across public/ and dist/', () => {
    const { buildRobotsTxt } = require('../api/_controllers/seoController');
    const generated = buildRobotsTxt();
    const publicRobots = readFile('public/robots.txt');
    const distRobots = readFile('dist/robots.txt');

    assert.strictEqual(publicRobots, generated, 'public/robots.txt must match buildRobotsTxt()');
    assert.strictEqual(distRobots, generated, 'dist/robots.txt must match buildRobotsTxt()');

    // Wildcard group must not have an internal blank line separating Allow and Disallow rules
    const wildcardBlock = generated.match(/User-agent: \*\r?\n([\s\S]*?)\r?\n\r?\n/);
    assert.ok(wildcardBlock, 'robots.txt must include contiguous User-agent: * block');
    assert.ok(wildcardBlock[1].includes('Allow: /'), 'User-agent: * must include Allow: /');
    assert.ok(wildcardBlock[1].includes('Allow: /brand-facts.json'), 'User-agent: * must allow /brand-facts.json');
    assert.ok(wildcardBlock[1].includes('Disallow: /api/'), 'User-agent: * must disallow /api/ inside the same group');
    assert.ok(wildcardBlock[1].includes('Disallow: /admin/'), 'User-agent: * must disallow /admin/ inside the same group');
    assert.ok(wildcardBlock[1].includes('Disallow: /dashboard/'), 'User-agent: * must disallow /dashboard/ inside the same group');

    // Googlebot-Image must explicitly allow public assets AND disallow private routes
    const imageBotBlock = generated.match(/User-agent: Googlebot-Image\r?\n([\s\S]*?)\r?\n\r?\n/);
    assert.ok(imageBotBlock, 'robots.txt must include User-agent: Googlebot-Image block');
    assert.ok(imageBotBlock[1].includes('Allow: /branding/'), 'Googlebot-Image must allow /branding/');
    assert.ok(imageBotBlock[1].includes('Disallow: /api/'), 'Googlebot-Image must disallow /api/');
    assert.ok(imageBotBlock[1].includes('Disallow: /admin/'), 'Googlebot-Image must disallow /admin/');
    assert.ok(imageBotBlock[1].includes('Disallow: /dashboard/'), 'Googlebot-Image must disallow /dashboard/');

    // Deletion routes remain crawlable so noindex / 301 signals are seen
    assert.ok(!generated.includes('Disallow: /delete-account'));
    assert.ok(!generated.includes('Disallow: /account-deletion'));
    assert.ok(!generated.includes('Disallow: /data-deletion'));
});

test('2. analyzeRobotsTxt() scopes rules per User-agent group without false-positive blocksRoot or cross-section bleed', () => {
    const { buildRobotsTxt } = require('../api/_controllers/seoController');
    const { analyzeRobotsTxt } = require('../api/_services/seoAuditService');

    const analysis = analyzeRobotsTxt(buildRobotsTxt());
    assert.strictEqual(analysis.present, true);
    assert.strictEqual(analysis.hasUserAgent, true);
    assert.strictEqual(analysis.hasSitemapDirective, true);
    assert.strictEqual(analysis.blocksRoot, false, 'Training bot Disallow: / must not flag blocksRoot');
    assert.strictEqual(analysis.blocksWildcardRoot, false);
    assert.strictEqual(analysis.blocksGooglebotRoot, false);
    assert.strictEqual(analysis.disallowsAdmin, true);
    assert.strictEqual(analysis.disallowsApi, true);
    assert.strictEqual(analysis.valid, true, 'Hangbug robots.txt must evaluate as valid');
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

    // Wildcard root block MUST still be flagged
    const blockedAll = analyzeRobotsTxt(`
User-agent: *
Disallow: /
Sitemap: https://www.hangbug.com/sitemap.xml
`);
    assert.strictEqual(blockedAll.blocksRoot, true);
    assert.strictEqual(blockedAll.blocksWildcardRoot, true);
    assert.strictEqual(blockedAll.valid, false);

    // Googlebot-specific root block MUST still be flagged
    const blockedGooglebot = analyzeRobotsTxt(`
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard/

User-agent: Googlebot
Disallow: /

Sitemap: https://www.hangbug.com/sitemap.xml
`);
    assert.strictEqual(blockedGooglebot.blocksWildcardRoot, false);
    assert.strictEqual(blockedGooglebot.blocksGooglebotRoot, true);
    assert.strictEqual(blockedGooglebot.blocksRoot, true);
    assert.strictEqual(blockedGooglebot.valid, false);

    // Commented-out Sitemap or missing /api/ disallow MUST be flagged invalid
    const missingDirectives = analyzeRobotsTxt(`
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /dashboard/
# Sitemap: https://www.hangbug.com/sitemap.xml
`);
    assert.strictEqual(missingDirectives.hasSitemapDirective, false);
    assert.strictEqual(missingDirectives.disallowsApi, false);
    assert.strictEqual(missingDirectives.valid, false);

    // Blocking a single AI search bot must ONLY report that bot, not unrelated bots
    const blockedOneSearchBot = analyzeRobotsTxt(`
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard/

User-agent: OAI-SearchBot
Disallow: /

User-agent: PerplexityBot
Allow: /
Disallow: /api/

Sitemap: https://www.hangbug.com/sitemap.xml
`);
    assert.strictEqual(blockedOneSearchBot.valid, true);
    assert.deepStrictEqual(blockedOneSearchBot.blockedAiSearchBots, ['OAI-SearchBot']);
    assert.ok(blockedOneSearchBot.allowedAiSearchBots.includes('PerplexityBot'));
});

test('3. runFullSeoAudit() passes robots.txt and AI Search Discovery checks with zero robots_txt_issue', async () => {
    const { runFullSeoAudit } = require('../api/_services/seoAuditService');
    const run = await runFullSeoAudit({
        domain: 'www.hangbug.com',
        useLiveHttp: false
    });

    const robotsIssue = run.issues.find(i => i.id === 'robots_txt_issue');
    assert.strictEqual(robotsIssue, undefined, 'Audit must not raise false-positive robots_txt_issue');

    const robotsPassed = run.issues.find(i => i.id === 'robots_txt_passed');
    assert.ok(robotsPassed, 'Audit must record robots_txt_passed');
    assert.strictEqual(robotsPassed.status, 'Good');

    const techRobots = run.summary?.technicalReport?.robotsTxt;
    assert.ok(techRobots, 'technicalReport.robotsTxt must exist');
    assert.strictEqual(techRobots.status, 'Good');
    assert.strictEqual(techRobots.valid, true);
    assert.strictEqual(techRobots.blocksRoot, false);
    assert.deepStrictEqual(techRobots.blockedAiSearchBots, []);

    const aiCheck = (run.summary?.aiReadinessChecks || []).find(c => c.id === 'ai_bots_robots');
    assert.ok(aiCheck, 'aiReadinessChecks must include ai_bots_robots');
    assert.strictEqual(aiCheck.status, 'Good');
    assert.ok(aiCheck.detail.includes('OAI-SearchBot'));
    assert.ok(aiCheck.detail.includes('GPTBot'));
});

test('4. Cross-Platform Parity: Web and Mobile Technical SEO UIs surface robots.txt crawler policy breakdown', () => {
    const webTechnical = readFile('src/components/seo/SeoTechnicalSection.jsx');
    const mobileSecondary = readFile('mobile/lib/screens/admin/seo/widgets/seo_sections_secondary.dart');

    for (const key of ['allowedAiSearchBots', 'blockedAiSearchBots', 'restrictedTrainingBots']) {
        assert.ok(webTechnical.includes(key), `Web SeoTechnicalSection.jsx must render ${key}`);
        assert.ok(mobileSecondary.includes(key), `Mobile seo_sections_secondary.dart must render ${key}`);
    }
});
