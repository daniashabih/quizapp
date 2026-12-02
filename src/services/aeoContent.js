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
    return AEO_QUESTIONS.filter(q => q.trackId === key || q.track.toLowerCase() === key);
}

export const PAGE_FAQS = faqDataset.pageFaqs || {};
export const TECHNOLOGY_FAQS = faqDataset.technologyFaqs || {};

const SPECIFIC_GAME_FIRST_FAQ = {
    'code-puzzle': {
        question: 'What programming skill does Code Puzzle train?',
        answer: 'Code Puzzle strengthens algorithmic sequencing and control-flow intuition by challenging you to reconstruct shuffled code blocks into working functions across multiple languages.'
    },
    'find-the-bug': {
        question: 'What kinds of errors appear in Find the Bug?',
        answer: 'Find the Bug trains real code-review reflexes by hiding syntax mistakes, off-by-one loop bounds, wrong operators, and type errors inside concise multi-language snippets.'
    },
    'output-predictor': {
        question: 'Why is Output Predictor effective for technical interview prep?',
        answer: 'Mentally tracing loops, variable scope, closures, and operator precedence mirrors live whiteboard and screening interviews where you must predict execution without a debugger.'
    },
    'sql-challenge': {
        question: 'Is it safe to run SQL queries in Hangbug SQL Challenge?',
        answer: 'Yes. SQL Challenge executes your SELECT, WHERE, JOIN, and GROUP BY queries against isolated client-side practice tables, giving instant feedback without touching any live database.'
    },
    'code-scramble': {
        question: 'How does Code Scramble differ from Code Puzzle?',
        answer: 'Code Scramble focuses on rapid statement-level sequencing under time pressure so you quickly recognize valid declaration, condition, and return order.'
    },
    'missing-code': {
        question: 'How does Missing Code improve syntax recall?',
        answer: 'By masking critical keywords, operators, and method tokens, Missing Code forces active syntax recall rather than passive recognition.'
    },
    'logic-builder': {
        question: 'Who should play Logic Builder?',
        answer: 'Logic Builder is ideal for learners sharpening algorithmic reasoning, boolean truth tables, conditional branching, and step-by-step state transformations.'
    },
    'memory-match': {
        question: 'How does Coding Memory Match reinforce computer science vocabulary?',
        answer: 'Pairing programming terms with their exact syntax, complexity, or behavior strengthens fast conceptual recall for exams and interviews.'
    }
};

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
    const name = game.title || game.name || 'this challenge';
    const isTyping = String(game.category || '').toLowerCase().includes('typing');
    const slug = String(game.slug).toLowerCase();

    const first = SPECIFIC_GAME_FIRST_FAQ[slug] || (isTyping
        ? {
            question: `How does ${name} improve developer typing fluency?`,
            answer: `${name} trains finger muscle memory on real programming identifiers, brackets, operators, and technical keywords while measuring live WPM and accuracy.`
        }
        : {
            question: `What developer skills does ${name} help you build?`,
            answer: `${name} turns active coding concepts into short, repeatable interactive rounds with instant feedback so you spot patterns and syntax rules faster.`
        });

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
