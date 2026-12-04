/**
 * Frontend ESM accessor for the canonical Hangbug AEO Questions & FAQ JSON datasets.
 * Single source of truth shared across Web, SSR, Static Pre-rendering, and Backend API.
 */
import questionsDataset from '../../api/_data/aeoQuestionsData.json';
import faqDataset from '../../api/_data/aeoFaqData.json';

export const AEO_TRACKS = questionsDataset.tracks || [];
export const AEO_QUESTIONS = questionsDataset.questions || [];
const AEO_QUESTIONS_MAP = new Map(AEO_QUESTIONS.map(q => [q.slug, q]));

export function getAeoQuestionBySlug(slug) {
    if (!slug || typeof slug !== 'string') return null;
    return AEO_QUESTIONS_MAP.get(slug.trim().toLowerCase()) || null;
}

export function getRelatedAeoQuestions(questionObj, limit = 4) {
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

export function getAeoQuestionsByTrack(trackIdOrSlug) {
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

export const PAGE_FAQS = faqDataset.pageFaqs || {};
export const TECHNOLOGY_FAQS = faqDataset.technologyFaqs || {};
export const GAME_FAQS = faqDataset.gameFaqs || {};

export function getTechnologyFaqs(slug, techName, blogGuide = null) {
    const cleanSlug = String(slug || '').trim().toLowerCase();
    if (TECHNOLOGY_FAQS[cleanSlug]) {
        return TECHNOLOGY_FAQS[cleanSlug];
    }
    const label = techName || 'this technology';
    const guideRef = blogGuide?.blogLabel ? ` and our ${blogGuide.blogLabel}` : '';
    return [
        {
            question: `What skills are evaluated in the ${label} practice track?`,
            answer: `Hangbug’s ${label} track tests core syntax, real-world architecture patterns, edge-case debugging, and production best practices through structured question sessions with immediate technical explanations.`
        },
        {
            question: `How can I study ${label} effectively before taking a timed quiz?`,
            answer: `Start by reviewing foundational concepts in our Programming Q&A guides${guideRef}, practice code snippets in Hangbug coding games, and then take individual ${label} sessions to pinpoint gaps.`
        },
        {
            question: `How do I earn a score-based certificate for ${label}?`,
            answer: `When quiz sessions are published for ${label}, scoring 80% or higher unlocks a downloadable Hangbug Certificate of Completion with a unique verification ID.`
        }
    ];
}

export function getGameFaqs(game) {
    if (!game || !game.slug) return [];
    const slug = String(game.slug).trim().toLowerCase();
    if (Array.isArray(GAME_FAQS[slug]) && GAME_FAQS[slug].length > 0) {
        return GAME_FAQS[slug];
    }

    const name = game.title || game.name || 'this challenge';
    const isTyping = String(game.category || '').toLowerCase().includes('typing');

    const first = isTyping
        ? {
            question: `How does ${name} improve developer typing fluency?`,
            answer: `${name} trains finger muscle memory on real programming identifiers, brackets, operators, and technical keywords while measuring live WPM and accuracy.`
        }
        : {
            question: `What developer skills does ${name} help you build?`,
            answer: `${name} turns active coding concepts into short, repeatable interactive rounds with instant feedback so you spot patterns and syntax rules faster.`
        };

    const second = isTyping
        ? {
            question: `Can I switch difficulty or programming tracks in ${name}?`,
            answer: `Yes. Use the Technology and Difficulty selectors above the ${name} arena to switch between Beginner, Intermediate, and Advanced code prompts at any time.`
        }
        : {
            question: `How are points and difficulty handled in ${name}?`,
            answer: `Each solved round in ${name} awards score points based on accuracy and speed. You can filter by technology track or difficulty level, and sign in to save personal high scores.`
        };

    return [first, second];
}
