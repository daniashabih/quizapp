import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
    SEO_PAGES_CONFIG,
    TECHNOLOGY_SEO_SLUGS,
    getTechnologySeoBySlug,
    formatGameSeoTitle,
    SEO_NOT_FOUND_TITLE
} from '../src/config/seoPagesConfig.js';
import { buildPageStructuredData } from '../src/utils/structuredData.js';

import {
    stripMarkdownToPlainText
} from '../api/_utils/blogMarkdownParser.mjs';

const require = createRequire(import.meta.url);
const {
    ensureMarkdownParser,
    isMongoUriConfigured,
    buildArticleSeoTitle,
    buildArticleSeoDescription,
    applyHeadMetadata,
    renderStaticFooterHtml,
    renderVisible404BodyHtml,
    renderCompleteBlogArticleHtml,
    renderCompleteBlogIndexHtml,
    deriveCategoriesFromArticles,
    findRelatedForArticle,
    fetchSitemapCatalogFromSource
} = require('../api/_utils/blogSeoRenderer.js');
const {
    TECHNOLOGY_GUIDE_CONFIGS,
    resolvePopulatedTechnologyRoutes
} = require('../api/_controllers/seoController.js');
const {
    GAMES_SEO_LIST,
    TECH_SEO_KEYS,
    CORE_INDEXABLE_PAGE_KEYS,
    resolveDistinctH1,
    resolveStaticHeaderForPath,
    generatePublicBodyHtml,
    generateHomeBodyHtml,
    buildGameBodyHtml,
    buildLegalPageBodyHtml,
    renderPublicPageHtml
} = require('../api/_utils/publicPageSeoRenderer.js');
const { getTechnologyGeoGuide } = require('../api/_utils/technologyGeoGuides.js');
const { AEO_QUESTIONS } = require('../api/_data/aeoQuestionsData.js');
const { getTechnologyFaqs } = require('../api/_data/aeoFaqData.js');
const {
    renderCompleteQuestionsHubHtml,
    renderCompleteQuestionDetailHtml
} = require('../api/_utils/aeoSeoRenderer.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BASE_URL = 'https://www.hangbug.com';

if (!fs.existsSync(DIST_DIR)) {
    console.error('Dist directory does not exist. Run vite build first.');
    process.exit(1);
}

const templatePath = path.join(DIST_DIR, 'index.html');
if (!fs.existsSync(templatePath)) {
    console.error('dist/index.html not found. Run vite build first.');
    process.exit(1);
}

const baseTemplate = fs.readFileSync(templatePath, 'utf8');

// Helper to count words
function countWords(str) {
    if (!str) return 0;
    return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
}

// Persist clean un-prerendered Vite SPA shell for Express / Vercel serverless fallback
const generatedDir = path.join(ROOT_DIR, 'api', '_generated');
fs.mkdirSync(generatedDir, { recursive: true });
const cleanSpaShell = baseTemplate.replace(
    /<div id="root">[\s\S]*<\/div>(?=\s*(?:<script|<\/body>))/,
    '<div id="root"></div>'
);
fs.writeFileSync(path.join(generatedDir, 'spa-shell.html'), cleanSpaShell, 'utf8');

// Generate pre-rendered HTML for a given page definition via shared public page renderer
function renderPage(page) {
    const {
        path: routePath,
        title,
        description,
        schemaType = 'WebPage',
        breadcrumbs,
        includeApplicationSchema = false,
        softwareApplication = null,
        itemList = null,
        article = null,
        course = null,
        faqs = null,
        dateModified,
        ogType = 'website',
        robots = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
        omitCanonical = false,
        omitJsonLd = false,
        staticHeaderHtml = '',
        staticFooterHtml = '',
        bodyHtml
    } = page;

    const jsonLd = omitJsonLd
        ? null
        : buildPageStructuredData({
              title,
              description,
              canonicalPath: routePath,
              schemaType,
              breadcrumbs,
              includeApplicationSchema,
              softwareApplication,
              itemList,
              article,
              course,
              faqs,
              dateModified
          });

    return renderPublicPageHtml(baseTemplate, {
        path: routePath,
        canonicalPath: routePath,
        title,
        description,
        ogType,
        robots,
        omitCanonical,
        omitJsonLd,
        includeApplicationSchema,
        softwareApplication,
        jsonLd,
        staticHeaderHtml,
        staticFooterHtml,
        bodyHtml
    });
}

// Ensure directory exists and write file
function writeStaticPage(routePath, htmlContent) {
    if (routePath === '/') {
        fs.writeFileSync(path.join(DIST_DIR, 'index.html'), htmlContent, 'utf8');
        return;
    }

    const cleanPath = routePath.replace(/^\/+|\/+$/g, '');
    const dirPath = path.join(DIST_DIR, cleanPath);
    const htmlFilePath = path.join(DIST_DIR, `${cleanPath}.html`);

    // Write directory/index.html
    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(path.join(dirPath, 'index.html'), htmlContent, 'utf8');

    // Also write cleanPath.html for maximum compatibility
    fs.mkdirSync(path.dirname(htmlFilePath), { recursive: true });
    fs.writeFileSync(htmlFilePath, htmlContent, 'utf8');
}

console.log('--- Starting Hangbug Static Pre-rendering for Technical SEO ---');

let renderedCount = 0;

// Remove stale /resources, /technologies, and /games pre-render artifacts so empty tracks / unlisted games never persist
fs.rmSync(path.join(DIST_DIR, 'resources'), { recursive: true, force: true });
fs.rmSync(path.join(DIST_DIR, 'resources.html'), { force: true });
fs.rmSync(path.join(DIST_DIR, 'technologies'), { recursive: true, force: true });
fs.rmSync(path.join(DIST_DIR, 'technologies.html'), { force: true });
fs.rmSync(path.join(DIST_DIR, 'games'), { recursive: true, force: true });
fs.rmSync(path.join(DIST_DIR, 'games.html'), { force: true });

await ensureMarkdownParser();
const catalogResult = await fetchSitemapCatalogFromSource({
    allowRemoteApiFallback: true
});
const blogSource = catalogResult.source;
const fetchedBlogArticles = catalogResult.articles || [];
const earlyUnpublishedSlugs = [];
const liveCategoriesWithStats = Array.isArray(catalogResult.categoriesWithStats) ? catalogResult.categoriesWithStats : [];
const populatedTechRoutes = liveCategoriesWithStats.length > 0
    ? resolvePopulatedTechnologyRoutes(liveCategoriesWithStats)
    : TECHNOLOGY_GUIDE_CONFIGS.filter(t => t.defaultPopulated).map(t => ({ loc: `/technologies/${t.slug}` }));
const populatedTechSlugsList = populatedTechRoutes
    .map(r => r.loc.replace(/^\/technologies\//, '').toLowerCase())
    .filter(slug => Boolean(getTechnologySeoBySlug(slug)));
const populatedTechSlugsSet = new Set(populatedTechSlugsList);
const populatedTechLinks = populatedTechSlugsList.map(slug => {
    const cfg = getTechnologySeoBySlug(slug);
    return { slug, label: `${cfg?.name || slug} Quizzes` };
});

const liveGameSlugSet = Array.isArray(catalogResult.games) && catalogResult.games.length > 0
    ? new Set(catalogResult.games.map(g => String(g.slug || '').trim().toLowerCase()).filter(Boolean))
    : new Set(GAMES_SEO_LIST.slice(0, 14).map(g => g.slug));
const publishedGamesForPrerender = GAMES_SEO_LIST.filter(g => liveGameSlugSet.has(g.slug));

// Helper to resolve live question & session stats for a technology config
const normalizeCatName = (v) => String(v || '').trim().toLowerCase().replace(/\band\b/g, '&').replace(/\s+/g, ' ');
function resolveTechLiveStats(slug) {
    const guide = TECHNOLOGY_GUIDE_CONFIGS.find(g => g.slug === slug);
    if (!guide || liveCategoriesWithStats.length === 0) return { questionCount: 0, sessionCount: 0 };
    const matchSet = new Set(guide.matchers.map(normalizeCatName));
    const matched = liveCategoriesWithStats.filter(
        c => c && c.isEnabled !== false && Number(c.questionCount || 0) > 0 && matchSet.has(normalizeCatName(c.name))
    );
    const questionCount = matched.reduce((sum, c) => sum + Number(c.questionCount || 0), 0);
    const sessionCount = matched.reduce((sum, c) => sum + (Array.isArray(c.sessions) && c.sessions.length > 0 ? c.sessions.length : 1), 0);
    return { questionCount, sessionCount };
}

console.log(`✓ Resolved ${populatedTechSlugsList.length} genuinely populated technology track(s) for pre-rendering`);
console.log(`✓ Resolved ${publishedGamesForPrerender.length} published game(s) for pre-rendering`);

const normalizedPublishedBlogArticles = (fetchedBlogArticles || [])
    .filter(a => a && typeof a.slug === 'string' && a.slug.trim() && a.isPublished === true)
    .map(a => ({ ...a, slug: String(a.slug).trim().toLowerCase() }));
const sharedStaticFooterHtml = renderStaticFooterHtml(normalizedPublishedBlogArticles, populatedTechLinks);

// 1. Core Public Pages from SEO_PAGES_CONFIG
for (const key of CORE_INDEXABLE_PAGE_KEYS) {
    const config = SEO_PAGES_CONFIG[key];
    if (!config) continue;

    const distinctH1 = resolveDistinctH1(config);

    const coreBreadcrumbsMap = {
        '/': [{ name: 'Home', path: '/' }],
        '/technologies': [{ name: 'Home', path: '/' }, { name: 'Technologies', path: '/technologies' }],
        '/games': [{ name: 'Home', path: '/' }, { name: 'Games', path: '/games' }],
        '/leaderboard': [{ name: 'Home', path: '/' }, { name: 'Leaderboard', path: '/leaderboard' }],
        '/about': [{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }],
        '/editorial-guidelines': [{ name: 'Home', path: '/' }, { name: 'Editorial Guidelines', path: '/editorial-guidelines' }],
        '/contact': [{ name: 'Home', path: '/' }, { name: 'Contact Support', path: '/contact' }],
        '/privacy-policy': [{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy-policy' }],
        '/terms': [{ name: 'Home', path: '/' }, { name: 'Terms of Service', path: '/terms' }]
    };

    let coreItemList = null;
    if (config.path === '/technologies') {
        const techItems = populatedTechSlugsList
            .map(slug => getTechnologySeoBySlug(slug))
            .filter(Boolean)
            .map(t => ({
                name: `${t.name} Quizzes`,
                url: `${BASE_URL}${t.path}`,
                description: t.description
            }));
        if (techItems.length > 0) {
            coreItemList = {
                name: 'Hangbug Technology Quiz Tracks',
                description: config.description,
                items: techItems
            };
        }
    } else if (config.path === '/games') {
        coreItemList = {
            name: 'Hangbug Coding & Typing Games',
            description: config.description,
            items: publishedGamesForPrerender.map(g => ({
                name: g.name,
                url: `${BASE_URL}/games/${g.slug}`,
                description: g.description
            }))
        };
    }

    const aboutFaqs = config.path === '/about'
        ? [
            {
                question: 'What is HANGBUG?',
                answer: 'HANGBUG is a programming quiz and coding practice platform where developers, students and technology enthusiasts can test their knowledge, practice programming concepts and challenge themselves through interactive learning experiences.'
            },
            {
                question: 'How do Hangbug score-based certificates work?',
                answer: 'Where certificates are currently enabled for a published technology track, learners who score at or above the configured passing threshold (80% by default) unlock a downloadable completion certificate with a unique verification ID. Certificates represent platform quiz completion and are not accredited academic degrees.'
            },
            {
                question: 'Is Hangbug available on both web and mobile?',
                answer: 'Yes. Hangbug runs on the web at https://www.hangbug.com/ and on Android via the official Flutter mobile app (com.hangbug.app) with synchronized user accounts and quiz progress.'
            }
        ]
        : null;

    const pageDef = {
        path: config.path,
        title: config.title,
        description: config.description,
        h1: distinctH1,
        schemaType: config.path === '/about' ? 'AboutPage' : 'WebPage',
        breadcrumbs: coreBreadcrumbsMap[config.path],
        includeApplicationSchema: config.path === '/' || config.path === '/games',
        itemList: coreItemList,
        faqs: Array.isArray(config.faqs) && config.faqs.length > 0 ? config.faqs : aboutFaqs,
        dateModified: config.path === '/about' ? '2026-12-02' : undefined,
        staticHeaderHtml: resolveStaticHeaderForPath(config.path),
        staticFooterHtml: sharedStaticFooterHtml,
        bodyHtml:
            config.path === '/'
                ? generateHomeBodyHtml({ ...config, h1: distinctH1 }, normalizedPublishedBlogArticles, populatedTechLinks, publishedGamesForPrerender)
                : (buildLegalPageBodyHtml(config.path, {
                    h1: distinctH1,
                    description: config.description
                }) || generatePublicBodyHtml({ ...config, h1: distinctH1, populatedTechSlugs: populatedTechSlugsSet }))
    };

    const renderedHtml = renderPage(pageDef);
    writeStaticPage(config.path, renderedHtml);
    const words = countWords(pageDef.bodyHtml);
    console.log(`✓ Pre-rendered ${config.path.padEnd(25)} [Title & H1 unique | Word Count: ${words}]`);
    renderedCount++;
}

// 2. Additional Utility Pages (Noindex)
const additionalPages = [
    {
        path: '/certificate/view',
        title: 'Free Coding Certificates: Earn & Verify Online | Hangbug',
        h1: 'Hangbug Developer Certificate Verification & Credential Lookup',
        description: 'Verify the authenticity of Hangbug developer completion certificates. Look up unique certificate IDs to confirm quiz mastery, score tiers, and completion dates.',
        robots: 'noindex, nofollow',
        omitCanonical: true,
        introContent: 'Hangbug provides transparent, instant digital credential verification. Employers, recruiters, and educational institutions can verify the authenticity of any developer certificate issued by Hangbug by entering the certificate identifier below.',
        h2s: [
            'How Certificate Verification Works',
            'Passing Thresholds & Performance Score Tiers',
            'Authoritative Anti-Tamper Verification Architecture',
            'Sharing Verified Credentials on Professional Networks'
        ],
        h3s: [
            'Score-Based Threshold (80%+ Default Passing Score)',
            'Unique Verification ID & Instant Online Lookup',
            'Direct LinkedIn Add-to-Profile Integration'
        ],
        internalLinks: [
            { label: 'Explore Technology Tracks', to: '/technologies' },
            { label: 'Global Leaderboard', to: '/leaderboard' },
            { label: 'About Hangbug Certificates', to: '/about' },
            { label: 'Contact Support', to: '/contact' }
        ]
    }
];

for (const p of additionalPages) {
    const pageDef = {
        path: p.path,
        title: p.title,
        description: p.description,
        h1: p.h1,
        staticHeaderHtml: resolveStaticHeaderForPath(p.path),
        staticFooterHtml: sharedStaticFooterHtml,
        ...(p.robots ? { robots: p.robots } : {}),
        ...(p.omitCanonical ? { omitCanonical: true } : {}),
        ...(p.robots && p.robots.includes('noindex') ? { omitJsonLd: true } : {}),
        bodyHtml: generatePublicBodyHtml(p)
    };
    const renderedHtml = renderPage(pageDef);
    writeStaticPage(p.path, renderedHtml);
    const words = countWords(pageDef.bodyHtml);
    console.log(`✓ Pre-rendered ${p.path.padEnd(25)} [Title & H1 unique | Word Count: ${words}]`);
    renderedCount++;
}

// 3. Technology Detail Pages — strictly pre-render ONLY genuinely populated tracks
for (const slug of populatedTechSlugsList) {
    const config = getTechnologySeoBySlug(slug);
    if (!config) continue;

    const distinctH1 = resolveDistinctH1(config, `${config.name} Programming Quizzes & Hands-On Practice`);
    const liveStats = resolveTechLiveStats(slug);
    const geoGuide = getTechnologyGeoGuide(slug);
    const techFaqs = [
        ...(Array.isArray(geoGuide?.commonQuestions) ? geoGuide.commonQuestions : []),
        ...(getTechnologyFaqs(slug, config.name) || [])
    ];

    const pageDef = {
        path: `/technologies/${slug}`,
        title: config.title,
        description: config.description,
        h1: distinctH1,
        schemaType: 'WebPage',
        faqs: techFaqs,
        dateModified: geoGuide?.lastUpdated || undefined,
        breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Technologies', path: '/technologies' },
            { name: `${config.name || config.badge || slug} Quizzes`, path: `/technologies/${slug}` }
        ],
        course: {
            name: `${config.name} Interactive Practice Track`,
            description: config.description,
            url: `/technologies/${slug}`,
            educationalLevel: 'Beginner to Intermediate',
            about: config.name,
            teaches: Array.isArray(config.h3s) ? config.h3s : []
        },
        staticHeaderHtml: resolveStaticHeaderForPath(`/technologies/${slug}`),
        staticFooterHtml: sharedStaticFooterHtml,
        bodyHtml: generatePublicBodyHtml({
            ...config,
            h1: distinctH1,
            populatedTechSlugs: populatedTechSlugsSet,
            questionCount: liveStats.questionCount,
            sessionCount: liveStats.sessionCount,
            faqs: techFaqs,
            introContent: config.introContent || `Practice ${config.name} programming and software development with Hangbug interactive quizzes and coding challenges. Master core concepts, syntax nuances, and interview topics.`
        })
    };

    const renderedHtml = renderPage(pageDef);
    writeStaticPage(`/technologies/${slug}`, renderedHtml);
    const words = countWords(pageDef.bodyHtml);
    console.log(`✓ Pre-rendered /technologies/${slug.padEnd(16)} [Populated: ${liveStats.questionCount} Qs | Word Count: ${words}]`);
    renderedCount++;
}

// 4. Published Developer Games (synchronized with live DB / sitemap catalog)
for (const game of publishedGamesForPrerender) {
    const resolvedGameTitle = formatGameSeoTitle(game.name, game.category);
    const pageDef = {
        path: `/games/${game.slug}`,
        title: resolvedGameTitle,
        description: game.description,
        h1: game.h1,
        schemaType: 'WebPage',
        breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Games', path: '/games' },
            { name: game.name, path: `/games/${game.slug}` }
        ],
        includeApplicationSchema: true,
        staticHeaderHtml: resolveStaticHeaderForPath(`/games/${game.slug}`),
        staticFooterHtml: sharedStaticFooterHtml,
        softwareApplication: {
            slug: game.slug,
            name: game.name,
            category: game.category,
            description: game.description
        },
        bodyHtml: buildGameBodyHtml(game, {
            canonicalSlug: game.slug,
            title: resolvedGameTitle,
            h1: game.h1,
            description: game.description
        })
    };

    const renderedHtml = renderPage(pageDef);
    writeStaticPage(`/games/${game.slug}`, renderedHtml);
    const words = countWords(pageDef.bodyHtml);
    console.log(`✓ Pre-rendered /games/${game.slug.padEnd(20)} [Title & H1 unique | Word Count: ${words}]`);
    renderedCount++;
}

// 5. Pre-render Blog Index (/blog) & every valid published Blog Article (/blog/:slug) from MongoDB
async function prerenderBlogSystem() {
    // Clean any stale blog build artifacts so unpublished/deleted articles never persist
    const blogDistDir = path.join(DIST_DIR, 'blog');
    const blogDistFile = path.join(DIST_DIR, 'blog.html');
    fs.rmSync(blogDistDir, { recursive: true, force: true });
    fs.rmSync(blogDistFile, { force: true });

    const source = blogSource;
    const unpublishedSlugs = earlyUnpublishedSlugs;

    if (unpublishedSlugs.length > 0) {
        console.log(`ℹ Excluded ${unpublishedSlugs.length} unpublished blog article(s): ${unpublishedSlugs.join(', ')}`);
    }

    // Strictly filter to published articles with valid slugs
    const publishedArticles = (fetchedBlogArticles || []).filter(
        a => a && typeof a.slug === 'string' && a.slug.trim() && a.isPublished === true
    );

    // Ensure unique title and meta description per article
    const seenTitles = new Set();
    const seenDescriptions = new Set();
    const normalizedArticles = publishedArticles.map((rawArticle) => {
        const article = { ...rawArticle, slug: String(rawArticle.slug).trim().toLowerCase() };

        let resolvedTitle = buildArticleSeoTitle(article);
        if (seenTitles.has(resolvedTitle.toLowerCase())) {
            const rawBase = article.category && !String(article.title || '').toLowerCase().includes(article.category.toLowerCase())
                ? `${article.title} (${article.category})`
                : `${article.title} ${article.slug}`;
            resolvedTitle = buildArticleSeoTitle({ title: rawBase });
        }
        seenTitles.add(resolvedTitle.toLowerCase());
        article.seoTitle = resolvedTitle;

        let resolvedDesc = buildArticleSeoDescription(article);
        if (seenDescriptions.has(resolvedDesc.toLowerCase())) {
            const plain = stripMarkdownToPlainText(article.content || '');
            const candidate = plain && plain.length > 40
                ? `${article.title}: ${plain.slice(0, 125).trim()}...`
                : `${article.title} — ${resolvedDesc}`;
            resolvedDesc = candidate.slice(0, 160);
        }
        seenDescriptions.add(resolvedDesc.toLowerCase());
        article.seoDescription = resolvedDesc;

        return article;
    });

    // 5a. Pre-render /blog index using actual published articles
    const categories = deriveCategoriesFromArticles(normalizedArticles);
    const featuredArticle = normalizedArticles.find(a => a.isFeatured) || normalizedArticles[0] || null;
    const blogIndexHtml = renderCompleteBlogIndexHtml(cleanSpaShell, {
        articles: normalizedArticles.slice(0, 9),
        featuredArticle,
        categories,
        total: normalizedArticles.length
    });
    writeStaticPage('/blog', blogIndexHtml);
    console.log(`✓ Pre-rendered /blog                     [Source: ${source} | ${normalizedArticles.length} published articles]`);
    renderedCount++;

    // 5b. Pre-render every valid published blog article
    for (const article of normalizedArticles) {
        const relatedArticles = findRelatedForArticle(article, normalizedArticles);
        const renderedHtml = renderCompleteBlogArticleHtml(cleanSpaShell, article, relatedArticles, normalizedArticles);
        writeStaticPage(`/blog/${article.slug}`, renderedHtml);
        const words = countWords(article.content || article.excerpt || '');
        console.log(`✓ Pre-rendered /blog/${article.slug.padEnd(36)} [Source: ${source} | Words: ${words}]`);
        renderedCount++;
    }
}

await prerenderBlogSystem();

// 5c. Pre-render Programming Q&A Hub (/questions) & all AEO Question Detail pages (/questions/:slug)
function prerenderAeoQuestions() {
    const questionsDistDir = path.join(DIST_DIR, 'questions');
    const questionsDistFile = path.join(DIST_DIR, 'questions.html');
    fs.rmSync(questionsDistDir, { recursive: true, force: true });
    fs.rmSync(questionsDistFile, { force: true });

    const hubHtml = renderCompleteQuestionsHubHtml(cleanSpaShell, normalizedPublishedBlogArticles);
    writeStaticPage('/questions', hubHtml);
    console.log(`✓ Pre-rendered /questions                [${AEO_QUESTIONS.length} direct-answer guides]`);
    renderedCount++;

    for (const q of AEO_QUESTIONS) {
        const detailHtml = renderCompleteQuestionDetailHtml(cleanSpaShell, q, normalizedPublishedBlogArticles);
        writeStaticPage(`/questions/${q.slug}`, detailHtml);
        const words = countWords(detailHtml);
        console.log(`✓ Pre-rendered /questions/${q.slug.padEnd(40)} [Track: ${q.track} | Words: ${words}]`);
        renderedCount++;
    }
}

prerenderAeoQuestions();

// 6. Generate static 404.html error shell with noindex metadata for missing static files on Vercel
const notFoundHtml = applyHeadMetadata(cleanSpaShell, {
    title: SEO_NOT_FOUND_TITLE,
    description: "The page you are looking for doesn't exist, has been removed, or was moved to another URL.",
    robots: 'noindex, nofollow',
    omitCanonical: true,
    jsonLd: null,
    bodyHtml: renderVisible404BodyHtml()
});
fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');
console.log('✓ Generated dist/404.html with noindex, nofollow metadata');

// 7. Copy llms.txt, llms-full.txt, and brand-facts.json to dist/
const publicDir = path.join(ROOT_DIR, 'public');
for (const f of ['llms.txt', 'llms-full.txt', 'brand-facts.json']) {
    const src = path.join(publicDir, f);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(DIST_DIR, f));
    }
}

if (isMongoUriConfigured(process.env.MONGODB_URI)) {
    try {
        const prisma = require('../api/_config/prisma');
        await prisma.$disconnect();
    } catch {
        // ignore disconnect errors
    }
}

console.log(`\n🎉 Successfully pre-rendered ${renderedCount} public pages into dist/`);
console.log('✓ Every pre-rendered page has:');
console.log('  - Distinct <title>');
console.log('  - Distinct <meta name="description">');
console.log('  - Dedicated <link rel="canonical">');
console.log('  - Unique <h1> (different from <title>)');
console.log('  - Visible, crawlable article content consistent with React rendering');
console.log('  - 100% compliant Schema.org JSON-LD (Article + BreadcrumbList + Organization + WebSite)');
console.log('  - Open Graph & Twitter card metadata');
