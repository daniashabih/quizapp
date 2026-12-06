/**
 * CommonJS accessor for the canonical Hangbug AEO Questions dataset (aeoQuestionsData.json).
 */
const dataset = require('./aeoQuestionsData.json');

const AEO_TRACKS = dataset.tracks || [];
const AEO_QUESTIONS = dataset.questions || [];
const AEO_QUESTIONS_MAP = new Map(AEO_QUESTIONS.map(q => [q.slug, q]));

function getAeoQuestionBySlug(slug) {
    if (!slug || typeof slug !== 'string') return null;
    return AEO_QUESTIONS_MAP.get(slug.trim().toLowerCase()) || null;
}

function getRelatedAeoQuestions(questionObj, limit = 4) {
    if (!questionObj) return [];
    const slugs = Array.isArray(questionObj.relatedQuestionSlugs) ? questionObj.relatedQuestionSlugs : [];
    const matched = slugs
        .map(s => AEO_QUESTIONS_MAP.get(s))
        .filter(q => q && q.slug !== questionObj.slug);
    if (matched.length >= limit) return matched.slice(0, limit);
    for (const q of AEO_QUESTIONS) {
        if (q.slug !== questionObj.slug && !matched.some(m => m.slug === q.slug)) {
            if (q.trackId === questionObj.trackId || matched.length < limit) {
                matched.push(q);
            }
        }
        if (matched.length >= limit) break;
    }
    return matched.slice(0, limit);
}

function getAeoQuestionsByTrack(trackIdOrSlug) {
    const key = String(trackIdOrSlug || '').trim().toLowerCase();
    if (!key || key === 'all') return AEO_QUESTIONS;
    if (key === 'php' || key === 'laravel' || key === 'php-laravel') {
        return AEO_QUESTIONS.filter(q => q.trackId === 'php-laravel');
    }
    if (key === 'dart' || key === 'flutter' || key === 'dart-flutter') {
        return AEO_QUESTIONS.filter(q => q.trackId === 'dart-flutter');
    }
    if (key === 'react' || key === 'react.js' || key === 'reactjs') {
        return AEO_QUESTIONS.filter(q => q.trackId === 'react');
    }
    if (key === 'nodejs' || key === 'node' || key === 'node.js' || key === 'express' || key === 'expressjs') {
        return AEO_QUESTIONS.filter(q => q.trackId === 'nodejs');
    }
    if (key === 'csharp' || key === 'c#') {
        return AEO_QUESTIONS.filter(q => q.trackId === 'csharp');
    }
    if (key === 'sql' || key === 'mysql' || key === 'sql-server') {
        return AEO_QUESTIONS.filter(q => q.trackId === 'mysql');
    }
    return AEO_QUESTIONS.filter(q => q.trackId === key || q.track.toLowerCase() === key);
}

module.exports = {
    AEO_TRACKS,
    AEO_QUESTIONS,
    AEO_QUESTIONS_MAP,
    getAeoQuestionBySlug,
    getRelatedAeoQuestions,
    getAeoQuestionsByTrack
};
