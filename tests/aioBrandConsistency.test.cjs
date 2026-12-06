const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');

const CANONICAL_DESCRIPTION =
    'HANGBUG is a programming quiz and coding practice platform where developers, students and technology enthusiasts can test their knowledge, practice programming concepts and challenge themselves through interactive learning experiences.';

function readText(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function extractJsonLdScripts(html) {
    const scripts = [];
    const regex = /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = regex.exec(html)) !== null) {
        scripts.push(JSON.parse(m[1]));
    }
    return scripts;
}

test('1. Brand knowledge base JSON is synchronized across src, public, and dist', () => {
    const srcKb = JSON.parse(readText('src/config/brandKnowledgeBase.json'));
    const pubKb = JSON.parse(readText('public/brand-facts.json'));
    const distKb = JSON.parse(readText('dist/brand-facts.json'));

    assert.equal(srcKb.brandDescription, CANONICAL_DESCRIPTION);
    assert.deepEqual(pubKb, srcKb, 'public/brand-facts.json must match src/config/brandKnowledgeBase.json');
    assert.deepEqual(distKb, srcKb, 'dist/brand-facts.json must match src/config/brandKnowledgeBase.json');
    assert.equal(srcKb.websiteUrl, 'https://www.hangbug.com/');
    assert.equal(srcKb.contact.supportEmail, 'support@hangbug.com');
    assert.equal(srcKb.certificateFunctionality.active, true);
    assert.equal(srcKb.certificateFunctionality.defaultPassingThresholdPercent, 80);
    assert.equal(srcKb.certificateFunctionality.verificationIdFormat, 'HB-CERT-XXXXXX');
    assert.deepEqual(srcKb.officialSocialProfiles, [], 'Must not invent unverified social profiles');
    assert.ok(Array.isArray(srcKb.topicResources) && srcKb.topicResources.length >= 8);
});

test('2. Canonical brand description is consistent across AI files, manifest, and source pages', () => {
    const llms = readText('public/llms.txt');
    const llmsFull = readText('public/llms-full.txt');
    const distLlms = readText('dist/llms.txt');
    const distLlmsFull = readText('dist/llms-full.txt');
    const manifest = JSON.parse(readText('public/manifest.json'));
    const indexHtml = readText('index.html');
    const brandEntity = readText('src/config/brandEntity.js');
    const mobileKb = readText('mobile/lib/core/constants/brand_knowledge_base.dart');

    assert.ok(llms.includes(CANONICAL_DESCRIPTION), 'public/llms.txt missing canonical description');
    assert.ok(llmsFull.includes(CANONICAL_DESCRIPTION), 'public/llms-full.txt missing canonical description');
    assert.equal(distLlms, llms, 'dist/llms.txt must match public/llms.txt');
    assert.equal(distLlmsFull, llmsFull, 'dist/llms-full.txt must match public/llms-full.txt');
    assert.equal(manifest.description, CANONICAL_DESCRIPTION, 'manifest.json must use canonical description');
    assert.ok(indexHtml.includes(CANONICAL_DESCRIPTION), 'index.html JSON-LD missing canonical description');
    assert.ok(brandEntity.includes(CANONICAL_DESCRIPTION), 'src/config/brandEntity.js missing canonical description');
    assert.ok(mobileKb.includes(CANONICAL_DESCRIPTION), 'Flutter brand_knowledge_base.dart missing canonical description');

    // No fabricated certificate tiers in AI files
    assert.ok(!/Pass,\s*Merit,\s*or\s*Distinction/i.test(llms), 'llms.txt must not fabricate Pass/Merit/Distinction tiers');
    assert.ok(!/Pass,\s*Merit,\s*or\s*Distinction/i.test(llmsFull), 'llms-full.txt must not fabricate Pass/Merit/Distinction tiers');
});

test('3. Pre-rendered homepage, About, and Editorial Guidelines share canonical brand description and Organization schema', () => {
    const homeHtml = readText('dist/index.html');
    const aboutHtml = readText('dist/about/index.html');
    const editorialHtml = readText('dist/editorial-guidelines/index.html');

    for (const [name, html] of [
        ['Homepage', homeHtml],
        ['About', aboutHtml],
        ['Editorial Guidelines', editorialHtml]
    ]) {
        assert.ok(html.includes(CANONICAL_DESCRIPTION), `${name} must contain exact canonical description`);
        const schemas = extractJsonLdScripts(html);
        assert.ok(schemas.length > 0, `${name} must include valid JSON-LD`);
        const graph = schemas.flatMap(s => Array.isArray(s['@graph']) ? s['@graph'] : [s]);
        const org = graph.find(n => n['@type'] === 'Organization');
        assert.ok(org, `${name} JSON-LD must include Organization`);
        assert.equal(org.description, CANONICAL_DESCRIPTION, `${name} Organization.description must match canonical description`);
        assert.equal(org.publishingPrinciples, 'https://www.hangbug.com/editorial-guidelines', `${name} Organization.publishingPrinciples must link to editorial guidelines`);
        assert.ok(!org.sameAs, `${name} Organization.sameAs must be omitted while zero verified social profiles exist`);
    }

    // Editorial Guidelines has meaningful content & unique title/H1
    const editorialTitle = editorialHtml.match(/<title>([^<]+)<\/title>/i)?.[1] || '';
    const editorialH1 = editorialHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
    assert.ok(editorialTitle.length > 10 && editorialTitle.length <= 65, `Editorial title invalid: ${editorialTitle}`);
    assert.ok(editorialH1.length > 10, 'Editorial H1 must be non-empty');
    assert.notEqual(editorialTitle.toLowerCase(), editorialH1.toLowerCase(), 'Editorial title and H1 must be distinct');
    assert.ok(editorialHtml.includes('Hangbug Editorial Team'), 'Editorial guidelines must name Hangbug Editorial Team');
    assert.ok(editorialHtml.includes('support@hangbug.com'), 'Editorial guidelines must include support contact');
    assert.ok(editorialHtml.includes('developer.mozilla.org'), 'Editorial guidelines must cite primary documentation');
});

test('4. Sitemap includes /editorial-guidelines and blog hub exposes Topic-Based Educational Resources', () => {
    const sitemap = readText('dist/sitemap.xml');
    assert.ok(sitemap.includes('<loc>https://www.hangbug.com/editorial-guidelines</loc>'), 'sitemap.xml must list /editorial-guidelines');

    const blogHtml = readText('dist/blog/index.html');
    assert.ok(blogHtml.includes(CANONICAL_DESCRIPTION), 'Blog index must include canonical description');
    assert.ok(blogHtml.includes('Topic-Based Educational Resources'), 'Blog index must include topic-based hubs');
    assert.ok(blogHtml.includes('/editorial-guidelines'), 'Blog index must link to /editorial-guidelines');
});

test('5. Pre-rendered blog articles include citations, editorial review link, and Article JSON-LD citation property', () => {
    const articleHtml = readText('dist/blog/html-tutorial-for-beginners/index.html');
    assert.ok(articleHtml.includes('Official Documentation &amp; External References'), 'Article must render Official Documentation & External References');
    assert.ok(articleHtml.includes('Authorship &amp; Editorial Review'), 'Article must render Authorship & Editorial Review box');
    assert.ok(articleHtml.includes('/editorial-guidelines'), 'Article must link to /editorial-guidelines');
    assert.ok(articleHtml.includes('developer.mozilla.org'), 'HTML article must cite MDN');

    const schemas = extractJsonLdScripts(articleHtml);
    const graph = schemas.flatMap(s => Array.isArray(s['@graph']) ? s['@graph'] : [s]);
    const articleNode = graph.find(n => n['@type'] === 'Article');
    assert.ok(articleNode, 'Blog article must emit Article schema');
    assert.equal(articleNode.author?.name, 'Hangbug Editorial Team');
    assert.equal(articleNode.author?.url, 'https://www.hangbug.com/editorial-guidelines');
    assert.ok(Array.isArray(articleNode.citation) && articleNode.citation.length > 0, 'Article JSON-LD must include citation array');
});

test('6. Cross-platform Flutter mobile app implements matching brand knowledge base and About screen', () => {
    const aboutScreen = readText('mobile/lib/screens/legal/about_screen.dart');
    const router = readText('mobile/lib/routes/app_router.dart');
    const footer = readText('mobile/lib/widgets/learning_footer.dart');
    const settings = readText('mobile/lib/screens/profile/settings_screen.dart');
    const appConfig = readText('mobile/lib/core/config/app_config.dart');

    assert.ok(aboutScreen.includes('BrandKnowledgeBase.brandDescription'), 'Mobile AboutScreen must render canonical description');
    assert.ok(aboutScreen.includes('Editorial Guidelines & Content Trust'), 'Mobile AboutScreen must display editorial trust section');
    assert.ok(router.includes("path: '/legal/about'"), 'Mobile router must register /legal/about');
    assert.ok(footer.includes('BrandKnowledgeBase.brandDescription'), 'Mobile LearningFooter must render canonical description');
    assert.ok(footer.includes("'/legal/about'"), 'Mobile LearningFooter must link About Hangbug to /legal/about');
    assert.ok(settings.includes("'/legal/about'"), 'Mobile SettingsScreen must link to /legal/about');
    assert.ok(appConfig.includes('editorialGuidelinesUrl'), 'Mobile AppConfig must define editorialGuidelinesUrl');
});
