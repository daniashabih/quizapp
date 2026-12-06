/**
 * CommonJS accessor for the canonical Hangbug AEO FAQ dataset (aeoFaqData.json).
 */
const faqDataset = require('./aeoFaqData.json');

const PAGE_FAQS = faqDataset.pageFaqs || {};
const TECHNOLOGY_FAQS = faqDataset.technologyFaqs || {};
const GAME_FAQS = faqDataset.gameFaqs || {};

function getTechnologyFaqs(slug, techName, blogGuide = null) {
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

function getGameFaqs(game) {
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

module.exports = {
    PAGE_FAQS,
    TECHNOLOGY_FAQS,
    GAME_FAQS,
    getTechnologyFaqs,
    getGameFaqs
};
