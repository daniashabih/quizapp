const fs = require('fs');
const path = require('path');
const { buildSitemapXml, buildRobotsTxt } = require('../api/_controllers/seoController');
const {
    fetchSitemapCatalogFromSource,
    isMongoUriConfigured
} = require('../api/_utils/blogSeoRenderer');

const ROOT_DIR = path.resolve(__dirname, '..');
const publicDir = path.join(ROOT_DIR, 'public');
const distDir = path.join(ROOT_DIR, 'dist');

async function main() {
    let blogEntriesOverride = null;
    let gameEntriesOverride = null;
    let categoriesWithStats = null;

    try {
        const result = await fetchSitemapCatalogFromSource({ allowRemoteApiFallback: true });
        if ((result.source === 'mongodb' || result.source === 'api') && Array.isArray(result.articles)) {
            blogEntriesOverride = result.articles.filter(a => a && a.slug);
            console.log(`✓ Sitemap loaded ${blogEntriesOverride.length} published blog article(s) from ${result.source}`);
        } else {
            console.log(`ℹ Sitemap using fallback static blog list (${(result.articles || []).length} articles)`);
        }

        if (Array.isArray(result.games) && result.games.length > 0) {
            gameEntriesOverride = result.games;
            console.log(`✓ Sitemap loaded ${gameEntriesOverride.length} published game(s)`);
        }

        if (Array.isArray(result.categoriesWithStats) && result.categoriesWithStats.length > 0) {
            categoriesWithStats = result.categoriesWithStats;
            const populatedCount = categoriesWithStats.filter(c => c.isEnabled !== false && Number(c.questionCount || 0) > 0).length;
            console.log(`✓ Sitemap loaded ${categoriesWithStats.length} category records (${populatedCount} populated)`);
        }
    } catch (err) {
        console.warn('⚠ Could not fetch dynamic sitemap catalog, using deterministic fallback:', err.message);
    }

    const sitemapXml = buildSitemapXml([], [], {
        blogEntriesOverride,
        gameEntriesOverride,
        categoriesWithStats
    });
    const robotsTxt = buildRobotsTxt();

    // 1. Sync public/sitemap.xml
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
    console.log('✓ Successfully generated public/sitemap.xml');

    // 2. Sync public/robots.txt and public/brand-facts.json from canonical source
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');
    console.log('✓ Successfully generated public/robots.txt');
    const canonicalBrandKbPath = path.join(ROOT_DIR, 'src', 'config', 'brandKnowledgeBase.json');
    if (fs.existsSync(canonicalBrandKbPath)) {
        fs.copyFileSync(canonicalBrandKbPath, path.join(publicDir, 'brand-facts.json'));
        console.log('✓ Synchronized public/brand-facts.json from src/config/brandKnowledgeBase.json');
    }

    // 3. Sync dist/sitemap.xml, dist/robots.txt, dist/llms.txt, and dist/llms-full.txt if dist directory exists
    if (fs.existsSync(distDir)) {
        fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
        fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
        for (const filename of ['llms.txt', 'llms-full.txt', 'brand-facts.json']) {
            const srcPath = path.join(publicDir, filename);
            if (fs.existsSync(srcPath)) {
                fs.copyFileSync(srcPath, path.join(distDir, filename));
            }
        }
        console.log('✓ Successfully synchronized dist/sitemap.xml, dist/robots.txt, dist/llms.txt, and dist/brand-facts.json');
    }

    if (isMongoUriConfigured(process.env.MONGODB_URI)) {
        try {
            const prisma = require('../api/_config/prisma');
            await prisma.$disconnect();
        } catch {
            // ignore disconnect errors
        }
    }
}

main().catch((err) => {
    console.error('❌ generateSitemap failed:', err);
    process.exit(1);
});
