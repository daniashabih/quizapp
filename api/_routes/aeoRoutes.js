const express = require('express');
const {
    AEO_TRACKS,
    AEO_QUESTIONS,
    getAeoQuestionBySlug,
    getRelatedAeoQuestions,
    getAeoQuestionsByTrack
} = require('../_data/aeoQuestionsData');
const {
    PAGE_FAQS,
    getTechnologyFaqs,
    getGameFaqs
} = require('../_data/aeoFaqData');
const { GAMES_SEO_MAP } = require('../_utils/publicPageSeoRenderer');
const BRAND_KB = require('../../src/config/brandKnowledgeBase.json');

const router = express.Router();

/**
 * GET /api/aeo/brand-facts
 * Returns the canonical Hangbug Brand Knowledge Base JSON for web, mobile, and discovery clients.
 */
router.get('/brand-facts', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
    return res.json({
        success: true,
        ...BRAND_KB
    });
});

/**
 * GET /api/aeo/questions
 * Lists published educational Q&A resources with optional ?track= and ?q= filtering.
 */
router.get('/questions', (req, res) => {
    const track = String(req.query.track || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();

    let results = track && track !== 'all' ? getAeoQuestionsByTrack(track) : AEO_QUESTIONS;

    if (q) {
        results = results.filter(item => {
            const haystack = [
                item.question,
                item.directAnswer,
                item.track,
                ...(item.keywords || []),
                ...(item.voiceQueries || [])
            ].join(' ').toLowerCase();
            return haystack.includes(q);
        });
    }

    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
    return res.json({
        success: true,
        total: results.length,
        tracks: AEO_TRACKS,
        questions: results
    });
});

/**
 * GET /api/aeo/questions/:slug
 * Retrieves a single question guide with its resolved related questions.
 */
router.get('/questions/:slug', (req, res) => {
    const question = getAeoQuestionBySlug(req.params.slug);
    if (!question) {
        return res.status(404).json({
            success: false,
            message: 'Programming question guide not found.'
        });
    }

    const relatedQuestions = getRelatedAeoQuestions(question, 4).map(item => ({
        slug: item.slug,
        question: item.question,
        track: item.track,
        directAnswer: item.directAnswer,
        difficulty: item.difficulty,
        readingTimeMinutes: item.readingTimeMinutes
    }));

    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
    return res.json({
        success: true,
        question,
        relatedQuestions
    });
});

/**
 * GET /api/aeo/faqs/:pageKey
 * Returns unique, non-duplicative FAQ items for a given public page or track.
 * Supports: /api/aeo/faqs/home, /api/aeo/faqs/technologies, /api/aeo/faqs/games,
 * /api/aeo/faqs/blog, /api/aeo/faqs/questions, /api/aeo/faqs/technology?slug=javascript,
 * /api/aeo/faqs/game?slug=code-puzzle
 */
router.get('/faqs/:pageKey', (req, res) => {
    const pageKey = String(req.params.pageKey || '').trim().toLowerCase();
    let faqs = [];

    if (PAGE_FAQS[pageKey]) {
        faqs = PAGE_FAQS[pageKey];
    } else if (pageKey === 'technology') {
        const slug = String(req.query.slug || '').trim().toLowerCase();
        const name = String(req.query.name || '').trim();
        faqs = getTechnologyFaqs(slug, name || undefined);
    } else if (pageKey === 'game') {
        const slug = String(req.query.slug || '').trim().toLowerCase();
        const game = GAMES_SEO_MAP.get(slug) || { slug, name: String(req.query.name || 'Coding Game'), category: String(req.query.category || 'Coding Games') };
        faqs = getGameFaqs(game);
    }

    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
    return res.json({
        success: true,
        pageKey,
        faqs
    });
});

module.exports = router;
