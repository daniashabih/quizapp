const {
    BASE_URL,
    SITE_HOME_URL,
    SITE_NAME,
    SITE_ALTERNATE_NAME,
    OFFICIAL_DESCRIPTION,
    DEFAULT_LOGO_URL,
    DEFAULT_POPULATED_TECH_LINKS,
    formatGameSeoTitle,
    normalizeCanonicalUrl,
    renderStaticNavbarHtml,
    renderStaticFooterHtml,
    applyHeadMetadata,
    buildOrganizationNode,
    buildWebSiteNode,
    buildBreadcrumbListNode,
    buildFaqPageNode
} = require('./blogSeoRenderer');
const { AEO_QUESTIONS, getAeoQuestionsByTrack } = require('../_data/aeoQuestionsData');
const { PAGE_FAQS, getTechnologyFaqs, getGameFaqs } = require('../_data/aeoFaqData');
const BRAND_KB = require('../../src/config/brandKnowledgeBase.json');
const { getTechnologyGeoGuide } = require('./technologyGeoGuides');

const DEFAULT_POPULATED_TECH_SLUGS = new Set(DEFAULT_POPULATED_TECH_LINKS.map(t => t.slug));

const GAMES_SEO_LIST = [
    {
        slug: 'code-puzzle',
        name: 'Code Puzzle',
        category: 'Coding Games',
        title: formatGameSeoTitle('Code Puzzle', 'Coding Games'),
        h1: 'Code Puzzle: Master Algorithm Logic by Arranging Code Blocks',
        description: 'Reconstruct scrambled code blocks into functioning algorithms. Test and improve your algorithmic thinking, syntax understanding, and control flow intuition on Hangbug.'
    },
    {
        slug: 'find-the-bug',
        name: 'Find The Bug',
        category: 'Coding Games',
        title: formatGameSeoTitle('Find The Bug', 'Coding Games'),
        h1: 'Find The Bug: Spot Hidden Syntax & Runtime Errors in Real Code',
        description: 'Sharpen your code review skills by identifying subtle syntax bugs, logical errors, off-by-one indices, and type mismatches across multi-language snippets on Hangbug.'
    },
    {
        slug: 'output-predictor',
        name: 'Output Predictor',
        category: 'Coding Games',
        title: formatGameSeoTitle('Output Predictor', 'Coding Games'),
        h1: 'Output Predictor: Mentally Trace Code & Predict Console Output',
        description: 'Test your understanding of scopes, closures, operator precedence, and type coercion by mentally executing code and predicting the exact program output.'
    },
    {
        slug: 'code-scramble',
        name: 'Code Scramble',
        category: 'Coding Games',
        title: formatGameSeoTitle('Code Scramble', 'Coding Games'),
        h1: 'Code Scramble: Piece Together Scrambled Statements & Logic',
        description: 'Solve code sequencing challenges under time constraints. Reassemble shuffled statement lines into working methods and verify your programming flow.'
    },
    {
        slug: 'missing-code',
        name: 'Missing Code',
        category: 'Coding Games',
        title: formatGameSeoTitle('Missing Code', 'Coding Games'),
        h1: 'Missing Code: Fill in Critical Keywords, Operators & Syntax',
        description: 'Complete truncated code snippets by inserting missing keywords, method calls, and operators to restore full program compilation and functionality.'
    },
    {
        slug: 'logic-builder',
        name: 'Logic Builder',
        category: 'Coding Games',
        title: formatGameSeoTitle('Logic Builder', 'Coding Games'),
        h1: 'Logic Builder: Construct Step-by-Step Problem Solving Workflows',
        description: 'Assemble conditional branching, looping, and state transformations to solve complex computational puzzles and enhance your core software engineering logic.'
    },
    {
        slug: 'sql-challenge',
        name: 'SQL Challenge',
        category: 'Coding Games',
        title: formatGameSeoTitle('SQL Challenge', 'Coding Games'),
        h1: 'SQL Challenge: Solve Real Relational Queries & Database Puzzles',
        description: 'Practice writing relational SQL queries against dynamic schemas. Formulate JOINs, GROUP BY aggregations, WHERE filters, and subqueries against simulated databases.'
    },
    {
        slug: 'memory-match',
        name: 'Memory Match',
        category: 'Coding Games',
        title: formatGameSeoTitle('Memory Match', 'Coding Games'),
        h1: 'Coding Memory Match: Pair Programming Terms, Syntax & Concepts',
        description: 'Boost technical recall by matching programming concepts with their corresponding code implementations, time complexities, and architectural definitions.'
    },
    {
        slug: 'speed-typing',
        name: 'Speed Typing',
        category: 'Typing Games',
        title: formatGameSeoTitle('Speed Typing', 'Typing Games'),
        h1: 'Speed Typing: Benchmark Your Developer Keystrokes & WPM',
        description: 'Measure your coding typing speed and raw typing accuracy with developer-centric prose, variable names, and technical terminology in words per minute.'
    },
    {
        slug: 'code-typing',
        name: 'Code Typing',
        category: 'Typing Games',
        title: formatGameSeoTitle('Code Typing', 'Typing Games'),
        h1: 'Code Typing: Type Real Syntax, Braces, Arrows & Operators',
        description: 'Train muscle memory for programming symbols including brackets, arrow functions, semicolons, and operators using real code samples across diverse languages.'
    },
    {
        slug: 'sixty-second-challenge',
        name: '60-Second Challenge',
        category: 'Typing Games',
        title: formatGameSeoTitle('60-Second Challenge', 'Typing Games'),
        h1: '60-Second Challenge: Fast-Paced Coding Typing Sprints',
        description: 'Push your coding throughput to the limit with high-intensity 60-second sprints. Maximize accurate keystrokes under strict time pressure.'
    },
    {
        slug: 'error-free-typing',
        name: 'Error-Free Typing',
        category: 'Typing Games',
        title: formatGameSeoTitle('Error-Free Typing', 'Typing Games'),
        h1: 'Error-Free Typing: Practice Pure Precision & Flawless Accuracy',
        description: 'Cultivate precision typing where a single miskeyed character interrupts the streak. Perfect your rhythm for cleaner, error-free production code.'
    },
    {
        slug: 'syntax-typing',
        name: 'Syntax Typing',
        category: 'Typing Games',
        title: formatGameSeoTitle('Syntax Typing', 'Typing Games'),
        h1: 'Syntax Typing: Master Language-Specific Keywords & Grammar',
        description: 'Focus exclusively on language keywords, type annotations, imports, and declarative syntax across JavaScript, Python, Dart, C#, and PHP.'
    },
    {
        slug: 'word-rain',
        name: 'Word Rain',
        category: 'Typing Games',
        title: formatGameSeoTitle('Word Rain', 'Typing Games'),
        h1: 'Word Rain: Intercept Falling Coding Terms Before They Hit Bottom',
        description: 'Type falling software development keywords and technical concepts before they reach the ground. Fast-paced arcade action designed to sharpen keyboard reaction speed.'
    },
    {
        slug: 'csharp-oop-challenge',
        name: 'C# OOP Challenge',
        category: 'Coding Games',
        title: formatGameSeoTitle('C# OOP Challenge', 'Coding Games'),
        h1: 'C# OOP Challenge: Master Classes, Interfaces, Inheritance & Polymorphism',
        description: 'Explore C# object-oriented programming with interactive challenges covering encapsulation, abstract classes, polymorphism, interfaces, and virtual method overrides.'
    },
    {
        slug: 'csharp-collections-challenge',
        name: 'C# Collections Challenge',
        category: 'Coding Games',
        title: formatGameSeoTitle('C# Collections Challenge', 'Coding Games'),
        h1: 'C# Collections Challenge: Practice Generic Lists, Dictionaries & Sets',
        description: 'Practice working with .NET generic collections, including List<T>, Dictionary<TKey, TValue>, Queue<T>, Stack<T>, and HashSet<T> with practical manipulation tasks.'
    },
    {
        slug: 'csharp-linq-challenge',
        name: 'C# LINQ Challenge',
        category: 'Coding Games',
        title: formatGameSeoTitle('C# LINQ Challenge', 'Coding Games'),
        h1: 'C# LINQ Challenge: Write Fluent Queries, Select, Where & GroupBy',
        description: 'Master .NET LINQ expressions with hands-on transformation puzzles. Practice Select, Where, OrderBy, GroupBy, Any, All, and complex method chaining.'
    },
    {
        slug: 'csharp-exception-handling',
        name: 'C# Exception Handling',
        category: 'Coding Games',
        title: formatGameSeoTitle('C# Exception Handling', 'Coding Games'),
        h1: 'C# Exception Handling: Build Resilient Error Management Workflows',
        description: 'Learn robust exception handling patterns in C# using try, catch, finally, when filter clauses, custom exception types, and proper resource disposal.'
    },
    {
        slug: 'complete-the-code',
        name: 'Complete The Code',
        category: 'Coding Games',
        title: formatGameSeoTitle('Complete The Code', 'Coding Games'),
        h1: 'Complete The Code: Supply Missing Method Bodies & Return Logic',
        description: 'Implement missing function bodies, return statements, and loop boundaries to make automated unit tests pass in this interactive coding challenge.'
    },
    {
        slug: 'csharp-quiz-challenge',
        name: 'C# Quiz Challenge',
        category: 'Coding Games',
        title: formatGameSeoTitle('C# Quiz Challenge', 'Coding Games'),
        h1: 'C# Quiz Challenge: Rapid .NET Runtime, CLR & Language Knowledge',
        description: 'Fast-paced multi-round quiz evaluating your grasp of modern C#, memory management, garbage collection, value vs reference types, and async Tasks.'
    }
];

const GAMES_SEO_MAP = new Map(GAMES_SEO_LIST.map(g => [g.slug, g]));

const TECH_SEO_KEYS = [
    'html',
    'javascript',
    'react',
    'php',
    'laravel',
    'mysql',
    'mongodb',
    'dart',
    'python',
    'agile-devops',
    'sql-server',
    'azure',
    'seo',
    'material-ui',
    'nodejs',
    'excel',
    'power-bi',
    'css',
    'flutter',
    'programming-fundamentals',
    'typescript',
    'nextjs',
    'docker',
    'sql',
    'tailwindcss',
    'git',
    'github',
    'angular',
    'vue',
    'django',
    'bootstrap',
    'wordpress'
];

const CORE_INDEXABLE_PAGE_KEYS = [
    'home',
    'technologies',
    'games',
    'leaderboard',
    'about',
    'editorialGuidelines',
    'contact',
    'privacyPolicy',
    'terms'
];

function escapeAttrPreserveEntities(str) {
    return String(str || '')
        .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)(?=[a-zA-Z#])/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escapeTextPreserveEntities(str) {
    return String(str || '')
        .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)(?=[a-zA-Z#])/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function resolveDistinctH1(config, fallbackH1 = '') {
    if (!config) return fallbackH1;
    let distinctH1 = config.h1 || fallbackH1 || config.name || config.title || '';
    if (config.title && distinctH1.toLowerCase() === config.title.toLowerCase()) {
        if (config.name) {
            distinctH1 = `${config.name} Programming Quizzes & Hands-On Practice`;
        } else {
            distinctH1 = config.title.replace(/^Hangbug\s*[–—-]\s*/, '').replace(/\s*[|–—-]\s*Hangbug$/, '');
        }
    }
    return distinctH1;
}

function resolveStaticHeaderForPath(routePath = '/') {
    if (routePath === '/') return renderStaticNavbarHtml({ activeNav: 'home' });
    if (routePath.startsWith('/technologies')) return renderStaticNavbarHtml({ activeNav: 'technologies' });
    if (routePath.startsWith('/games')) return renderStaticNavbarHtml({ activeNav: 'games' });
    if (routePath.startsWith('/questions')) return renderStaticNavbarHtml({ activeNav: 'questions' });
    if (routePath.startsWith('/leaderboard')) return renderStaticNavbarHtml({ activeNav: 'leaderboard' });
    return renderStaticNavbarHtml({ activeNav: null });
}

function resolveContextualLinksForGame(game) {
    const slug = game.slug;
    const isTyping = game.category === 'Typing Games';
    const isCsharp = slug.startsWith('csharp-') || slug === 'complete-the-code';
    const gameCrossMap = {
        'code-puzzle': [
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'CSS Basics Guide', to: '/blog/css-basics-beginners-guide' },
            { label: 'Find The Bug', to: '/games/find-the-bug' },
            { label: 'Code Scramble', to: '/games/code-scramble' }
        ],
        'find-the-bug': [
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'HTML Tutorial', to: '/blog/html-tutorial-for-beginners' },
            { label: 'Missing Code', to: '/games/missing-code' },
            { label: 'Output Predictor', to: '/games/output-predictor' }
        ],
        'output-predictor': [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'JavaScript Fundamentals', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'Logic Builder', to: '/games/logic-builder' },
            { label: 'Code Puzzle', to: '/games/code-puzzle' }
        ],
        'sql-challenge': [
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'Laravel MVC Guide', to: '/blog/laravel-basics-mvc-architecture' },
            { label: 'Find The Bug', to: '/games/find-the-bug' },
            { label: 'Memory Match', to: '/games/memory-match' }
        ],
        'code-scramble': [
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'Flutter & Dart Guide', to: '/blog/flutter-dart-mobile-app-development' },
            { label: 'Code Puzzle', to: '/games/code-puzzle' },
            { label: 'Missing Code', to: '/games/missing-code' }
        ],
        'missing-code': [
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'PHP Programming Guide', to: '/blog/php-programming-beginners-guide' },
            { label: 'Find The Bug', to: '/games/find-the-bug' },
            { label: 'Complete The Code', to: '/games/complete-the-code' }
        ],
        'logic-builder': [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'JavaScript Fundamentals', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'Output Predictor', to: '/games/output-predictor' },
            { label: 'Code Scramble', to: '/games/code-scramble' }
        ],
        'memory-match': [
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'HTML Tutorial', to: '/blog/html-tutorial-for-beginners' },
            { label: 'Logic Builder', to: '/games/logic-builder' },
            { label: 'Word Rain', to: '/games/word-rain' }
        ]
    };

    if (gameCrossMap[slug]) return gameCrossMap[slug];

    if (isCsharp) {
        return [
            { label: 'Technology Quizzes', to: '/technologies' },
            { label: 'C# Programming Q&A', to: '/questions?track=csharp' },
            { label: 'Complete The Code', to: '/games/complete-the-code' },
            { label: 'C# OOP Challenge', to: '/games/csharp-oop-challenge' },
            { label: 'C# LINQ Challenge', to: '/games/csharp-linq-challenge' }
        ].filter(item => item.to !== `/games/${slug}`);
    }

    if (isTyping) {
        return [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'JavaScript Fundamentals', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'Speed Typing', to: '/games/speed-typing' },
            { label: 'Code Typing', to: '/games/code-typing' },
            { label: '60-Second Challenge', to: '/games/sixty-second-challenge' },
            { label: 'Syntax Typing', to: '/games/syntax-typing' }
        ].filter(item => item.to !== `/games/${slug}`);
    }

    return [
        { label: 'HTML Quizzes', to: '/technologies/html' },
        { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
        { label: 'Code Puzzle', to: '/games/code-puzzle' }
    ];
}

function renderTechnologyGeoSectionsHtml(geoGuide) {
    if (!geoGuide) return '';
    const useCasesHtml = Array.isArray(geoGuide.whatItIsUsedFor) && geoGuide.whatItIsUsedFor.length > 0
        ? `<ul class="list-disc pl-6 space-y-1.5 text-[var(--foreground-muted)]">
            ${geoGuide.whatItIsUsedFor.map(u => `<li>${escapeTextPreserveEntities(u)}</li>`).join('\n            ')}
          </ul>`
        : '';

    const conceptsTableHtml = Array.isArray(geoGuide.importantConcepts) && geoGuide.importantConcepts.length > 0
        ? `<section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">Important ${escapeTextPreserveEntities(geoGuide.name)} Concepts</h2>
            <div class="overflow-x-auto rounded-2xl border border-[var(--card-border)]">
              <table class="w-full border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th class="px-4 py-2 font-bold">Concept</th>
                    <th class="px-4 py-2 font-bold">Clear Explanation</th>
                    <th class="px-4 py-2 font-bold">Example / Pattern</th>
                  </tr>
                </thead>
                <tbody>
                  ${geoGuide.importantConcepts.map(c => `<tr>
                    <th scope="row" class="px-4 py-2 font-semibold">${escapeTextPreserveEntities(c.concept)}</th>
                    <td class="px-4 py-2">${escapeTextPreserveEntities(c.definition)}</td>
                    <td class="px-4 py-2"><code>${escapeTextPreserveEntities(c.example)}</code></td>
                  </tr>`).join('\n                  ')}
                </tbody>
              </table>
            </div>
          </section>`
        : '';

    const objectivesHtml = Array.isArray(geoGuide.learningObjectives) && geoGuide.learningObjectives.length > 0
        ? `<section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${escapeTextPreserveEntities(geoGuide.name)} Learning Objectives</h2>
            <ul class="list-disc pl-6 space-y-1.5 text-[var(--foreground-muted)]">
              ${geoGuide.learningObjectives.map(o => `<li>${escapeTextPreserveEntities(o)}</li>`).join('\n              ')}
            </ul>
          </section>`
        : '';

    const quizInfoHtml = geoGuide.quizInfo
        ? `<section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${escapeTextPreserveEntities(geoGuide.name)} Quiz &amp; Assessment Information</h2>
            <p class="text-[var(--foreground-muted)] leading-relaxed">${escapeTextPreserveEntities(geoGuide.quizInfo)}</p>
          </section>`
        : '';

    const referencesHtml = Array.isArray(geoGuide.references) && geoGuide.references.length > 0
        ? `<section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">Official Documentation &amp; References</h2>
            <ul class="list-disc pl-6 space-y-1.5 text-[var(--foreground-muted)]">
              ${geoGuide.references.map(r => `<li><a href="${escapeAttrPreserveEntities(r.url)}" rel="noopener noreferrer">${escapeTextPreserveEntities(r.title)}</a> (${escapeTextPreserveEntities(r.publisher)})</li>`).join('\n              ')}
            </ul>
          </section>`
        : '';

    return `
      <article class="my-8 space-y-6">
        <section class="my-6">
          <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">What is ${escapeTextPreserveEntities(geoGuide.name)}?</h2>
          ${geoGuide.lastUpdated ? `<p class="text-xs text-[var(--foreground-muted)] mb-2">Last updated: <time datetime="${escapeAttrPreserveEntities(geoGuide.lastUpdated)}">${escapeTextPreserveEntities(geoGuide.lastUpdated)}</time></p>` : ''}
          <p class="text-[var(--foreground-muted)] leading-relaxed mb-3">${escapeTextPreserveEntities(geoGuide.introduction)}</p>
          <p class="text-[var(--foreground-muted)] leading-relaxed"><strong>Definition:</strong> ${escapeTextPreserveEntities(geoGuide.whatItIs)}</p>
        </section>
        ${useCasesHtml ? `<section class="my-6">
          <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">What ${escapeTextPreserveEntities(geoGuide.name)} Is Used For</h2>
          ${useCasesHtml}
        </section>` : ''}
        ${conceptsTableHtml}
        ${objectivesHtml}
        ${quizInfoHtml}
        ${referencesHtml}
      </article>
    `;
}

function generatePublicBodyHtml(pageConfig) {
    const {
        h1,
        h2s = [],
        h3s = [],
        introContent = '',
        primaryKeyword = 'programming practice',
        secondaryKeywords = [],
        internalLinks = [],
        faqs = [],
        questionCount = 0,
        sessionCount = 0
    } = pageConfig;

    const sections = [];
    const liveStatsLine = questionCount > 0
        ? `<p class="text-sm font-semibold text-[#193D35] dark:text-emerald-400 mt-3">${escapeTextPreserveEntities(String(questionCount))} published multiple-choice questions across ${escapeTextPreserveEntities(String(sessionCount || 1))} structured ${sessionCount === 1 ? 'session' : 'sessions'}.</p>`
        : '';

    sections.push(`
      <header class="mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-[var(--foreground)] tracking-tight mb-4">${h1}</h1>
        <p class="text-base sm:text-lg text-[var(--foreground-muted)] leading-relaxed max-w-3xl">${introContent}</p>
        ${liveStatsLine}
      </header>
    `);

    if (h2s.length > 0) {
        sections.push(`
          <section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${h2s[0]}</h2>
            <p class="text-[var(--foreground-muted)] leading-relaxed mb-4">
              Hangbug is a comprehensive platform built to help software developers and computer science learners master ${primaryKeyword} through deliberate, active practice. By combining sequential multiple-choice quizzes with interactive coding and typing games, learners gain immediate, actionable feedback on their technical understanding.
            </p>
            <p class="text-[var(--foreground-muted)] leading-relaxed mb-4">
              Unlike static reading or passive video courses, active self-assessment requires you to analyze real code snippets, predict outputs, trace control flows, and apply core principles under realistic conditions. Every answered question is coupled with detailed technical explanations to reinforce best practices and eliminate misconceptions.
            </p>
          </section>
        `);
    }

    if (h2s.length > 1) {
        sections.push(`
          <section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${h2s[1]}</h2>
            <p class="text-[var(--foreground-muted)] leading-relaxed mb-3">
              Explore key areas of study designed to prepare you for technical interviews, university exams, and daily production development:
            </p>
            <ul class="list-disc pl-6 space-y-2 text-[var(--foreground-muted)] mb-4">
              ${(h3s.length > 0 ? h3s : secondaryKeywords).map(item => `<li><strong>${item}:</strong> Practical challenges and assessments designed to test theoretical foundation and hands-on implementation skills.</li>`).join('\n              ')}
            </ul>
          </section>
        `);
    }

    const geoGuide = pageConfig.slug ? getTechnologyGeoGuide(pageConfig.slug) : null;
    if (geoGuide) {
        sections.push(renderTechnologyGeoSectionsHtml(geoGuide));
    }

    if (pageConfig.slug && String(pageConfig.path || '').startsWith('/technologies/')) {
        const trackQuestions = getAeoQuestionsByTrack(pageConfig.slug);
        if (Array.isArray(trackQuestions) && trackQuestions.length > 0) {
            sections.push(`
              <section class="my-6">
                <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${escapeTextPreserveEntities(pageConfig.name || pageConfig.slug)} Direct-Answer Study Questions</h2>
                <ul class="space-y-3 text-[var(--foreground-muted)]">
                  ${trackQuestions.slice(0, 4).map(q => `<li>
                    <h3 class="text-base font-bold text-[var(--foreground)]"><a href="/questions/${escapeAttrPreserveEntities(q.slug)}" class="underline">${escapeTextPreserveEntities(q.question)}</a></h3>
                    <p class="text-sm leading-relaxed">${escapeTextPreserveEntities(q.directAnswer)}</p>
                  </li>`).join('\n                  ')}
                </ul>
              </section>
            `);
        }
    }

    sections.push(`
      <section class="my-6">
        <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${h2s[2] || 'How Learning and Progress Tracking Works'}</h2>
        <p class="text-[var(--foreground-muted)] leading-relaxed mb-3">
          Each curriculum track is divided into structured practice sessions containing curated questions. Your progress is saved automatically across sessions on web and Android, enabling flexible learning at your own pace.
        </p>
        <p class="text-[var(--foreground-muted)] leading-relaxed mb-4">
          Where certificates are currently supported for a published technology track, learners who score at or above the configured passing threshold (80% by default) unlock a downloadable score-based completion certificate with a unique verification ID and public lookup link.
        </p>
      </section>
    `);

    sections.push(`
      <section class="my-6">
        <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${h2s[3] || 'Interactive Games & Speed Challenges'}</h2>
        <p class="text-[var(--foreground-muted)] leading-relaxed mb-4">
          Reinforce conceptual quiz learning with hands-on browser games. Tackle algorithmic ordering in Code Puzzle, spot defects in Find The Bug, trace execution in Output Predictor, write database queries in SQL Challenge, and sharpen your coding cadence with developer speed and syntax typing challenges.
        </p>
      </section>
    `);

    const allowedTechSlugs = pageConfig.populatedTechSlugs instanceof Set && pageConfig.populatedTechSlugs.size > 0
        ? pageConfig.populatedTechSlugs
        : DEFAULT_POPULATED_TECH_SLUGS;

    const safeInternalLinks = internalLinks.filter(link => {
        if (!link || !link.to) return false;
        if (!link.to.startsWith('/technologies/')) return true;
        const slug = link.to.slice('/technologies/'.length).split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase();
        return allowedTechSlugs.has(slug);
    });

    const outcomeItems = (h3s.length > 0 ? h3s : secondaryKeywords).slice(0, 4);
    let resolvedFaqs = Array.isArray(faqs) && faqs.length > 0 ? faqs : null;
    if (!resolvedFaqs) {
        if (pageConfig.path === '/technologies') {
            resolvedFaqs = PAGE_FAQS.technologies;
        } else if (pageConfig.path === '/games') {
            resolvedFaqs = PAGE_FAQS.games;
        } else if (pageConfig.slug && String(pageConfig.path || '').startsWith('/technologies/')) {
            const techPlatformFaqs = getTechnologyFaqs(pageConfig.slug, pageConfig.name) || [];
            resolvedFaqs = [
                ...(Array.isArray(geoGuide?.commonQuestions) ? geoGuide.commonQuestions : []),
                ...techPlatformFaqs
            ];
        }
    }
    if (Array.isArray(resolvedFaqs) && resolvedFaqs.length > 0) {
        sections.push(`
          <section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">${escapeTextPreserveEntities(pageConfig.name ? `${pageConfig.name} Frequently Asked Questions` : 'Frequently Asked Questions')}</h2>
            ${outcomeItems.length > 0 ? `<p class="text-[var(--foreground-muted)] leading-relaxed mb-3">
              Learners practicing ${escapeTextPreserveEntities(primaryKeyword)} on Hangbug build practical confidence across ${escapeTextPreserveEntities(outcomeItems.join(', '))}. Each session checks answers immediately, highlights technical reasoning, and records score history across web and Android.
            </p>` : ''}
            <dl class="space-y-3 text-[var(--foreground-muted)]">
              ${resolvedFaqs.map(item => `<div>
                <dt class="font-semibold text-[var(--foreground)]">${escapeTextPreserveEntities(item.question)}</dt>
                <dd>${escapeTextPreserveEntities(item.answer)}</dd>
              </div>`).join('\n              ')}
            </dl>
          </section>
        `);
    } else if (outcomeItems.length > 0) {
        sections.push(`
          <section class="my-6">
            <h2 class="text-2xl font-bold text-[var(--foreground)] mb-3">Key Learning Outcomes</h2>
            <p class="text-[var(--foreground-muted)] leading-relaxed mb-3">
              Learners practicing ${escapeTextPreserveEntities(primaryKeyword)} on Hangbug build practical confidence across ${escapeTextPreserveEntities(outcomeItems.join(', '))}. Each session checks answers immediately, highlights technical reasoning, and records score history across web and Android.
            </p>
          </section>
        `);
    }

    if (safeInternalLinks.length > 0) {
        sections.push(`
          <nav aria-label="Related Topics and Practice Tracks" class="mt-8 pt-6 border-t border-[var(--border)]">
            <h3 class="text-lg font-semibold text-[var(--foreground)] mb-3">Explore Related Practice Tracks &amp; Resources</h3>
            <p class="flex flex-wrap gap-3">
              ${safeInternalLinks.map(l => `<a href="${l.to}"${l.rel ? ` rel="${escapeAttrPreserveEntities(l.rel)}"` : ''} class="text-sm font-medium text-[var(--brand)] hover:underline">${l.label}</a>`).join(' • ')}
            </p>
          </nav>
        `);
    }

    return `
      <main id="main-content" class="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        ${sections.join('\n')}
      </main>
    `;
}

function generateHomeBodyHtml(pageConfig, publishedBlogArticles = [], populatedTechLinks = null, publishedGames = null) {
    const { h1, introContent } = pageConfig;
    const gameLinks = Array.isArray(publishedGames) && publishedGames.length > 0
        ? publishedGames.filter(g => g && g.slug).map(g => ({ slug: g.slug, name: g.title || g.name || g.slug }))
        : GAMES_SEO_LIST;
    const techLinks = Array.isArray(populatedTechLinks) && populatedTechLinks.length > 0
        ? populatedTechLinks.filter(t => t && t.slug && t.label)
        : DEFAULT_POPULATED_TECH_LINKS;
    const blogLinks = Array.isArray(publishedBlogArticles) && publishedBlogArticles.length > 0
        ? publishedBlogArticles.filter(a => a && a.slug)
        : [
            { slug: 'html-tutorial-for-beginners', title: 'HTML Tutorial for Beginners' },
            { slug: 'css-basics-beginners-guide', title: 'CSS Basics Beginner Guide' },
            { slug: 'javascript-fundamentals-beginners-guide', title: 'JavaScript Fundamentals Guide' },
            { slug: 'php-programming-beginners-guide', title: 'PHP Programming Guide' },
            { slug: 'laravel-basics-mvc-architecture', title: 'Laravel MVC Architecture' },
            { slug: 'flutter-dart-mobile-app-development', title: 'Flutter and Dart Development' }
        ];

    return `
      <main id="main-content" class="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <section class="space-y-4">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-[var(--foreground)] tracking-tight">${h1}</h1>
          <p class="text-base sm:text-lg text-[var(--foreground-muted)] leading-relaxed max-w-3xl">${introContent}</p>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">What is Hangbug?</h2>
          <p class="text-[var(--foreground-muted)] leading-relaxed">
            ${escapeTextPreserveEntities(OFFICIAL_DESCRIPTION)}
          </p>
          <p class="text-sm text-[var(--foreground-muted)] leading-relaxed">
            Review our <a href="/about" class="underline font-semibold text-[#193D35] dark:text-emerald-400">About Hangbug</a> platform overview or read how tutorials and quiz content are authored and reviewed in our <a href="/editorial-guidelines" class="underline font-semibold text-[#193D35] dark:text-emerald-400">Editorial Guidelines</a>.
          </p>
          <ul class="list-disc pl-6 space-y-2 text-[var(--foreground-muted)]">
            <li><strong>Programming Quizzes &amp; Knowledge Testing:</strong> Practice structured, session-based multiple-choice quizzes with immediate answer verification, technical explanations, and saved progress resumption across web and Android.</li>
            <li><strong>Interactive Coding &amp; Typing Games:</strong> Reinforce syntax and logic with code arrangement puzzles, bug detection, output prediction, SQL challenges, and developer typing speed drills.</li>
            <li><strong>Quiz-Based Skill Assessment:</strong> Track quiz scores, accuracy rates, completed sessions, typing speed (WPM), and rankings on the global developer leaderboard.</li>
            <li><strong>Score-Based Certificates (Where Supported):</strong> Where certificates are enabled for a published track, scoring 80% or higher unlocks a downloadable certificate with a unique verification ID.</li>
          </ul>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">Technology Quiz Categories Covered</h2>
          <p class="text-[var(--foreground-muted)] leading-relaxed">
            Start online coding practice across technology tracks with published questions. The live catalog shows which quiz tracks are currently available across frontend, backend, cloud, DevOps, database, analytics, and mobile stacks.
          </p>
          <nav aria-label="Technology Quiz Guides" class="flex flex-wrap gap-3 text-sm font-medium">
            <a href="/technologies">Browse available technology quizzes</a>
            ${techLinks.map(t => `<a href="/technologies/${escapeAttrPreserveEntities(t.slug)}">${escapeTextPreserveEntities(t.label)}</a>`).join('\n            ')}
          </nav>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">Interactive Coding &amp; Typing Games</h2>
          <p class="text-[var(--foreground-muted)] leading-relaxed">
            Alongside programming quizzes, Hangbug offers ${gameLinks.length} interactive browser-based coding and typing games to help developers practice programming logic, code comprehension, and keyboard fluency.
          </p>
          <nav aria-label="Coding and Typing Games" class="flex flex-wrap gap-3 text-sm font-medium">
            <a href="/games">Explore Games Hub</a>
            ${gameLinks.map(g => `<a href="/games/${escapeAttrPreserveEntities(g.slug)}">${escapeTextPreserveEntities(g.name)}</a>`).join('\n            ')}
          </nav>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">Featured Developer Tutorials &amp; Guides</h2>
          <p class="text-[var(--foreground-muted)] leading-relaxed">
            Explore step-by-step engineering tutorials connecting semantic web markup, styling layouts, interactive JavaScript, PHP backends, Laravel MVC architecture, and cross-platform Flutter apps directly with quizzes and coding challenges:
          </p>
          <nav aria-label="Published Blog Tutorials" class="flex flex-wrap gap-3 text-sm font-medium">
            <a href="/blog">Browse All Tutorials</a>
            ${blogLinks.map(b => `<a href="/blog/${escapeAttrPreserveEntities(b.slug)}">${escapeTextPreserveEntities(b.title)}</a>`).join('\n            ')}
          </nav>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">Popular Programming Questions &amp; Direct Answers</h2>
          <p class="text-[var(--foreground-muted)] leading-relaxed">
            Explore concise direct answers, comparison tables, and practical code examples across HTML, CSS, JavaScript, React.js, PHP, Laravel, MySQL, MongoDB, Python, Dart, Flutter, Node.js, C#, and coding interview preparation:
          </p>
          <nav aria-label="Programming Q&amp;A Guides" class="flex flex-wrap gap-3 text-sm font-medium">
            <a href="/questions">Browse All Programming Q&amp;A Guides</a>
            ${AEO_QUESTIONS.map(q => `<a href="/questions/${escapeAttrPreserveEntities(q.slug)}">${escapeTextPreserveEntities(q.question)}</a>`).join('\n            ')}
          </nav>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">Hangbug Frequently Asked Questions</h2>
          <dl class="space-y-3 text-[var(--foreground-muted)]">
            ${(PAGE_FAQS.home || []).map(item => `<div>
              <dt class="font-semibold text-[var(--foreground)]">${escapeTextPreserveEntities(item.question)}</dt>
              <dd>${escapeTextPreserveEntities(item.answer)}</dd>
            </div>`).join('\n            ')}
          </dl>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-[var(--foreground)]">How Hangbug Works &amp; Score-Based Certificates</h2>
          <p class="text-[var(--foreground-muted)] leading-relaxed">
            Select a technology track, practice session-based multiple-choice quizzes with instant verification, track accuracy across sessions, and pass with 80% or higher to earn a shareable score-based certificate with a unique verification ID on the <a href="/certificate/view" rel="nofollow">certificate verification page</a>.
          </p>
        </section>
      </main>
    `;
}

function deriveBreadcrumbs(canonicalPath = '/', pageTitle = '') {
    const cleanPath = !canonicalPath || canonicalPath === '/'
        ? '/'
        : (canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`).replace(/\/+$/, '');

    if (cleanPath === '/') return [{ name: 'Home', path: '/' }];
    const labelMap = {
        '/': 'Home',
        '/technologies': 'Technologies',
        '/games': 'Games',
        '/blog': 'Blog & Tutorials',
        '/questions': 'Programming Q&A',
        '/leaderboard': 'Leaderboard',
        '/about': 'About Us',
        '/editorial-guidelines': 'Editorial Guidelines',
        '/contact': 'Contact Support',
        '/privacy-policy': 'Privacy Policy',
        '/terms': 'Terms of Service'
    };
    const crumbs = [{ name: 'Home', path: '/' }];
    const segments = cleanPath.split('/').filter(Boolean);
    let currentPath = '';
    segments.forEach((seg, idx) => {
        currentPath += `/${seg}`;
        const isLast = idx === segments.length - 1;
        let label = labelMap[currentPath];
        if (!label) {
            label = isLast && pageTitle
                ? pageTitle.split(/[—|]/)[0].trim()
                : seg.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        }
        crumbs.push({ name: label, path: currentPath });
    });
    return crumbs;
}

function buildPlatformSoftwareAppNode() {
    return {
        '@type': 'SoftwareApplication',
        '@id': `${BASE_URL}/#application`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        url: SITE_HOME_URL,
        description: OFFICIAL_DESCRIPTION,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Programming Education and Coding Practice Platform',
        operatingSystem: 'Web, Android',
        softwareVersion: '1.3.3',
        identifier: 'com.hangbug.app',
        offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
        },
        inLanguage: 'en',
        image: DEFAULT_LOGO_URL,
        featureList: [
            'Programming quizzes and technology knowledge testing with instant answer explanations',
            'Hands-on coding practice across published frontend, backend, database, and mobile tracks',
            'Interactive coding and developer typing games for debugging, logic, and SQL practice',
            'Quiz-based skill assessment with saved cross-platform progress and accuracy tracking',
            'Score-based completion certificates with unique verification IDs where currently supported'
        ],
        author: { '@id': `${BASE_URL}/#organization` },
        publisher: { '@id': `${BASE_URL}/#organization` }
    };
}

function buildPublicPageStructuredDataFallback({
    title,
    description,
    canonicalPath = '/',
    includeApplicationSchema = false,
    softwareApplication = null,
    course = null
} = {}) {
    const pageUrl = normalizeCanonicalUrl(canonicalPath);
    const resolvedTitle = title || 'Hangbug: Free Interactive Quizzes, Practice & Certificates';
    const resolvedDescription = description || OFFICIAL_DESCRIPTION;
    const breadcrumbNode = buildBreadcrumbListNode(deriveBreadcrumbs(canonicalPath, resolvedTitle), pageUrl);

    const graph = [
        buildOrganizationNode(),
        buildWebSiteNode(),
        breadcrumbNode
    ];

    let mainEntityId;
    if (includeApplicationSchema || canonicalPath === '/') {
        const appNode = buildPlatformSoftwareAppNode();
        graph.push(appNode);
        mainEntityId = appNode['@id'];
    }

    if (softwareApplication && softwareApplication.slug) {
        if (!graph.some(n => n['@id'] === `${BASE_URL}/#application`)) {
            graph.push(buildPlatformSoftwareAppNode());
        }
        const gameUrl = normalizeCanonicalUrl(`/games/${softwareApplication.slug}`);
        const gameNode = {
            '@type': 'SoftwareApplication',
            '@id': `${gameUrl}#application`,
            name: `${softwareApplication.name || softwareApplication.title || 'Developer Game Challenge'} – Hangbug`,
            url: gameUrl,
            description: softwareApplication.description || 'Interactive browser-based coding and typing challenge for software developers on Hangbug.',
            applicationCategory: 'EducationalApplication',
            applicationSubCategory: softwareApplication.category || 'Coding & Typing Games',
            operatingSystem: 'Web Browser',
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD'
            },
            inLanguage: 'en',
            image: DEFAULT_LOGO_URL,
            isPartOf: { '@id': `${BASE_URL}/#application` },
            author: { '@id': `${BASE_URL}/#organization` },
            publisher: { '@id': `${BASE_URL}/#organization` }
        };
        graph.push(gameNode);
        mainEntityId = gameNode['@id'];
    }

    if (course && course.name && course.description) {
        const courseUrl = normalizeCanonicalUrl(course.url || pageUrl);
        const courseNode = {
            '@type': 'Course',
            '@id': `${courseUrl}#course`,
            name: course.name,
            description: course.description,
            url: courseUrl,
            inLanguage: 'en',
            isAccessibleForFree: true,
            provider: { '@id': `${BASE_URL}/#organization` },
            offers: {
                '@type': 'Offer',
                category: 'Free',
                price: '0',
                priceCurrency: 'USD'
            },
            hasCourseInstance: {
                '@type': 'CourseInstance',
                courseMode: 'online',
                courseWorkload: course.courseWorkload || 'PT1H'
            }
        };
        if (course.educationalLevel) courseNode.educationalLevel = course.educationalLevel;
        if (course.about) courseNode.about = course.about;
        if (Array.isArray(course.teaches) && course.teaches.length > 0) courseNode.teaches = course.teaches;
        graph.push(courseNode);
        if (!mainEntityId) mainEntityId = courseNode['@id'];
    }

    graph.push({
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: resolvedTitle,
        description: resolvedDescription,
        inLanguage: 'en',
        isPartOf: { '@id': `${BASE_URL}/#website` },
        about: { '@id': `${BASE_URL}/#organization` },
        primaryImageOfPage: {
            '@type': 'ImageObject',
            url: DEFAULT_LOGO_URL
        },
        breadcrumb: { '@id': breadcrumbNode['@id'] },
        ...(mainEntityId ? { mainEntity: { '@id': mainEntityId } } : {})
    });

    return {
        '@context': 'https://schema.org',
        '@graph': graph
    };
}

function buildGameBodyHtml(game, { canonicalSlug, title, h1, description } = {}) {
    const slug = canonicalSlug || game.slug;
    const name = game.name || game.title || 'Developer Challenge';
    const desc = description || game.description || '';
    return generatePublicBodyHtml({
        title,
        h1,
        description: desc,
        primaryKeyword: `${name} game`,
        introContent: desc,
        h2s: [
            `How ${name} Works`,
            'Skills and Concepts Trained',
            'Scoring, Accuracy & Speed Tracking',
            'Recommended Practice Strategy'
        ],
        h3s: [
            'Immediate Interactive Feedback',
            'Keyboard Shortcuts & Fast-Flow Controls',
            'Adaptive Difficulty & Progressive Challenges'
        ],
        faqs: getGameFaqs({ slug, name, category: game.category }),
        internalLinks: resolveContextualLinksForGame({ slug, category: game.category })
    });
}

const CORE_INDEXABLE_FALLBACK_META = {
    '/': {
        canonicalPath: '/',
        title: 'Hangbug: Free Interactive Quizzes, Practice & Certificates',
        description: BRAND_KB.metaDescription,
        h1: 'Learn Programming, Practice Tech Quizzes & Earn Certificates',
        primaryKeyword: 'online coding practice platform',
        includeApplicationSchema: true
    },
    '/technologies': {
        canonicalPath: '/technologies',
        title: 'Interactive Tech Quizzes: Free Practice & Certificates',
        description: 'Practice free programming quizzes online across HTML, JavaScript, React, Azure, SQL Server, Agile & DevOps, MongoDB, and Dart with Hangbug certificates.',
        h1: 'Choose Your Technology Track & Start Coding Practice',
        primaryKeyword: 'programming and framework quizzes'
    },
    '/games': {
        canonicalPath: '/games',
        title: 'Interactive Coding & Typing Games: Free Practice | Hangbug',
        description: 'Play interactive browser-based coding puzzles, bug-finding challenges, SQL query games, and developer typing speed tests on Hangbug.',
        h1: 'Interactive Coding & Typing Games for Software Developers',
        primaryKeyword: 'developer coding and typing games',
        includeApplicationSchema: true
    },
    '/leaderboard': {
        canonicalPath: '/leaderboard',
        title: 'Quiz Leaderboard: Free Practice & Certificates | Hangbug',
        description: 'See top ranked software engineers and learners worldwide. Track XP, accuracy, quiz streaks, and score-based certificates on Hangbug.',
        h1: 'Global Developer Rankings & Top Quiz Performers',
        primaryKeyword: 'developer leaderboard'
    },
    '/about': {
        canonicalPath: '/about',
        title: 'About Hangbug: Free Interactive Quiz Practice & Certificates',
        description: 'HANGBUG is a programming quiz and coding practice platform for developers, students, and tech enthusiasts to test skills and earn certificates.',
        h1: 'About Hangbug: Interactive Coding Quizzes, Games & Skill Practice',
        primaryKeyword: 'interactive coding quiz platform'
    },
    '/editorial-guidelines': {
        canonicalPath: '/editorial-guidelines',
        title: 'Editorial Guidelines & Content Review Policy | Hangbug',
        description: 'How Hangbug authors, reviews, updates, and cites official technical documentation for programming tutorials, technology quizzes, and coding challenges.',
        h1: 'Hangbug Editorial Guidelines & Educational Content Standards',
        primaryKeyword: 'Hangbug editorial guidelines'
    },
    '/contact': {
        canonicalPath: '/contact',
        title: 'Contact Hangbug: Quiz Practice & Certificate Support',
        description: 'Get in touch with the Hangbug team for questions regarding technology quizzes, score-based certificates, coding games, or technical support.',
        h1: 'Get in Touch with the Hangbug Support Team',
        primaryKeyword: 'contact Hangbug support'
    },
    '/privacy-policy': {
        canonicalPath: '/privacy-policy',
        title: 'Privacy Policy — Hangbug Data Protection & Cookie Policy',
        description: 'Understand how Hangbug collects, utilizes, stores, and protects user data, authentication credentials, and advertising cookie disclosures.',
        h1: 'Hangbug Privacy Policy & Data Protection Disclosures',
        primaryKeyword: 'Hangbug privacy policy'
    },
    '/terms': {
        canonicalPath: '/terms',
        title: 'Terms of Service — Hangbug Platform Terms & Conditions',
        description: 'Review Hangbug terms of service covering accounts, interactive coding quizzes, verification certificates, and acceptable platform use.',
        h1: 'Hangbug Terms of Service & Acceptable Use Conditions',
        primaryKeyword: 'Hangbug terms of service'
    }
};

/**
 * Builds a CTR-focused technology quiz title (<= 60 chars) that highlights
 * interactive quizzes, free practice, and certificates.
 */
function buildTechnologyQuizFallbackTitle(techName) {
    const name = String(techName || 'Tech').trim() || 'Tech';
    const candidates = [
        `Interactive ${name} Quizzes: Free Practice & Certificates`,
        `Interactive ${name} Quiz: Free Practice & Certificates`,
        `Interactive ${name} Quiz: Free Practice & Certificate`,
        `Free Interactive ${name} Quiz & Certificate`,
        `Free ${name} Quiz & Certificate`
    ];
    return candidates.find(c => c.length <= 60) || candidates[candidates.length - 1];
}

function resolveCoreFallbackMeta(cleanPath = '/') {
    const clean = !cleanPath || cleanPath === '/'
        ? '/'
        : (cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`).split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

    if (CORE_INDEXABLE_FALLBACK_META[clean]) {
        const entry = CORE_INDEXABLE_FALLBACK_META[clean];
        return {
            ...entry,
            introContent: entry.description,
            jsonLd: buildPublicPageStructuredDataFallback({
                title: entry.title,
                description: entry.description,
                canonicalPath: entry.canonicalPath,
                includeApplicationSchema: Boolean(entry.includeApplicationSchema)
            })
        };
    }

    if (clean.startsWith('/technologies/')) {
        const rawSlug = clean.slice('/technologies/'.length).toLowerCase();
        const techName = rawSlug
            .split('-')
            .map(w => (w === 'html' || w === 'css' || w === 'php' || w === 'sql' ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
            .join(' ');
        const title = buildTechnologyQuizFallbackTitle(techName);
        const description = `Practice ${techName} programming questions with instant feedback and downloadable score-based certificates on Hangbug.`;
        return {
            canonicalPath: clean,
            title,
            description,
            h1: `${techName} Programming Quizzes & Hands-On Practice`,
            introContent: description,
            primaryKeyword: `${techName} programming quizzes`,
            jsonLd: buildPublicPageStructuredDataFallback({
                title,
                description,
                canonicalPath: clean,
                course: {
                    name: `${techName} Interactive Practice Track`,
                    description,
                    url: clean,
                    educationalLevel: 'Beginner to Intermediate',
                    about: techName
                }
            })
        };
    }

    if (clean.startsWith('/games/')) {
        const slug = clean.slice('/games/'.length).toLowerCase();
        const game = GAMES_SEO_MAP.get(slug);
        if (game) {
            return {
                canonicalPath: `/games/${game.slug}`,
                title: game.title,
                description: game.description,
                h1: game.h1,
                introContent: game.description,
                isGame: true,
                canonicalSlug: game.slug,
                name: game.name,
                category: game.category,
                includeApplicationSchema: true,
                softwareApplication: {
                    slug: game.slug,
                    name: game.name,
                    category: game.category,
                    description: game.description
                },
                jsonLd: buildPublicPageStructuredDataFallback({
                    title: game.title,
                    description: game.description,
                    canonicalPath: `/games/${game.slug}`,
                    includeApplicationSchema: true,
                    softwareApplication: {
                        slug: game.slug,
                        name: game.name,
                        category: game.category,
                        description: game.description
                    }
                })
            };
        }
    }

    return null;
}

function buildLegalPageBodyHtml(pathname, meta) {
    const pages = {
        '/about': `
          <section><h2>What is Hangbug?</h2>
            <p>Last updated: <time datetime="${escapeAttrPreserveEntities(BRAND_KB.lastUpdated)}">December 4, 2026</time></p>
            <p>${escapeTextPreserveEntities(OFFICIAL_DESCRIPTION)}</p>
            <p>${escapeTextPreserveEntities(BRAND_KB.disambiguation)}</p>
            <figure class="overflow-x-auto rounded-2xl border border-[var(--card-border)] my-4">
              <table class="w-full border-collapse text-left text-sm">
                <thead>
                  <tr><th class="px-4 py-2 font-bold">Platform Attribute</th><th class="px-4 py-2 font-bold">Official Details</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Brand</th><td class="px-4 py-2">HANGBUG (Hangbug)</td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Category</th><td class="px-4 py-2">Programming Education and Coding Practice Platform</td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Official Website</th><td class="px-4 py-2"><a href="https://www.hangbug.com/">https://www.hangbug.com/</a></td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Core Offerings</th><td class="px-4 py-2">Programming quizzes (17 active tracks), technology knowledge testing, coding practice, topic-based tutorials, 23 direct-answer Q&amp;A guides, 14 core coding and typing games plus 6 C# challenge modules, progress tracking, and score-based certificates (80% default threshold)</td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Supported Platforms</th><td class="px-4 py-2">Web (https://www.hangbug.com/) and Android mobile app (com.hangbug.app, v1.3.3)</td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Editorial Standards</th><td class="px-4 py-2"><a href="/editorial-guidelines">Editorial Guidelines</a> · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms of Service</a></td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Machine-Readable Facts</th><td class="px-4 py-2"><a href="/brand-facts.json">brand-facts.json</a> · <a href="/llms.txt">llms.txt</a> · <a href="/llms-full.txt">llms-full.txt</a></td></tr>
                  <tr><th scope="row" class="px-4 py-2 font-semibold">Support Contact</th><td class="px-4 py-2"><a href="mailto:support@hangbug.com">support@hangbug.com</a> · <a href="/contact">Contact Page</a></td></tr>
                </tbody>
              </table>
            </figure>
          </section>
          <section><h2>Topic-Based Learning Resources</h2>
            <p>Each resource hub below maps directly to live quiz tracks, published guides, direct-answer Q&amp;A pages, and active coding challenges on Hangbug:</p>
            <ul class="list-disc pl-6 space-y-2">
              ${(BRAND_KB.topicResources || []).map(t => `<li><strong>${escapeTextPreserveEntities(t.title)}:</strong> ${escapeTextPreserveEntities(t.summary)} <em>(${escapeTextPreserveEntities(t.availability || '')})</em></li>`).join('\n              ')}
            </ul>
          </section>
          <section><h2>How Hangbug Works</h2>
            <ol class="list-decimal pl-6 space-y-2">
              <li><strong>Select a Technology Track:</strong> Browse the <a href="/technologies">Technologies directory</a> to pick a programming language, framework, database, cloud, or software engineering track with published questions.</li>
              <li><strong>Practice Interactive MCQ Quizzes:</strong> Answer session-based multiple-choice questions with instant verification, explanations, and saved cross-platform progress.</li>
              <li><strong>Reinforce Skills with Coding Games &amp; Guides:</strong> Practice debugging, code arrangement, output prediction, SQL queries, and typing speed in the <a href="/games">Games Hub</a> alongside topic-based guides in the <a href="/blog">Blog &amp; Study Guides</a>.</li>
              <li><strong>Track Progress &amp; Earn Score-Based Certificates:</strong> Review accuracy and rankings on the <a href="/leaderboard">Global Leaderboard</a>, and unlock score-based completion certificates (80% default passing score, unique <code>HB-CERT-XXXXXX</code> ID) where currently enabled.</li>
            </ol>
          </section>
          <section><h2>Editorial Standards, Trust &amp; Content Review</h2>
            <p>All educational tutorials, programming Q&amp;A guides, and quiz explanations on Hangbug are authored and maintained by the <strong>Hangbug Editorial Team</strong> and aligned with primary official specifications such as MDN Web Docs, WHATWG, W3C, PHP Manual, Laravel Documentation, MySQL Reference Manual, Flutter &amp; Dart Docs, and Microsoft Learn. Read our full <a href="/editorial-guidelines">Editorial Guidelines</a>, <a href="/privacy-policy">Privacy Policy</a>, and <a href="/terms">Terms of Service</a>, or <a href="/contact">contact support</a> to report any technical correction.</p>
          </section>
          <section><h2>Frequently Asked Questions About Hangbug</h2>
            <h3>What is HANGBUG?</h3>
            <p>${escapeTextPreserveEntities(OFFICIAL_DESCRIPTION)}</p>
            <h3>How do Hangbug score-based certificates work?</h3>
            <p>Where certificates are currently enabled for a published technology track, learners who score at or above the configured passing threshold (80% by default) unlock a downloadable completion certificate with a unique verification ID. Certificates represent platform quiz completion and are not accredited academic degrees.</p>
            <h3>Is Hangbug available on both web and mobile?</h3>
            <p>Yes. Hangbug runs on the web at https://www.hangbug.com/ and on Android via the official Flutter mobile app (com.hangbug.app) with synchronized user accounts and quiz progress.</p>
          </section>`,
        '/editorial-guidelines': `
          <section><h2>Our Editorial Commitment</h2>
            <p>Last updated: <time datetime="${escapeAttrPreserveEntities(BRAND_KB.lastUpdated)}">December 4, 2026</time></p>
            <p>${escapeTextPreserveEntities(OFFICIAL_DESCRIPTION)}</p>
            <p>Every programming tutorial, quiz explanation, and interactive coding challenge published on Hangbug follows clear accuracy, transparency, and citation standards so developers and students can rely on what they read and practice.</p>
          </section>
          <section><h2>1. Authorship &amp; Honest Attribution</h2>
            <p>Educational guides on Hangbug are authored and maintained by the <strong>Hangbug Editorial Team</strong> unless credited to a verified named contributor. We do not invent fictional author personas, unverified academic credentials, awards, or third-party endorsements.</p>
          </section>
          <section><h2>2. Technical Accuracy &amp; Content Review</h2>
            <p>${escapeTextPreserveEntities(BRAND_KB.editorialStandards.reviewProcessSummary)}</p>
            <ul class="list-disc pl-6 space-y-2">
              <li><strong>Code Verification:</strong> Code snippets are checked for valid syntax, current language idioms, and clear expected behavior before publication.</li>
              <li><strong>Transparent Publication Dates:</strong> Tutorials display both initial publication dates and last-updated dates whenever substantive technical revisions are made.</li>
              <li><strong>Truthful Catalog Representation:</strong> Hangbug publishes only active quiz tracks, live coding games, and verified platform features — we do not advertise unavailable modules or empty categories as active quizzes.</li>
            </ul>
          </section>
          <section><h2>3. Official Documentation &amp; External Citations</h2>
            <p>Technical explanations and study guides reference primary official documentation and open standards rather than unverified secondary blogs:</p>
            <ul class="list-disc pl-6 space-y-1.5">
              <li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML" rel="noopener noreferrer">MDN Web Docs</a>, <a href="https://html.spec.whatwg.org/multipage/" rel="noopener noreferrer">WHATWG HTML Living Standard</a>, and <a href="https://www.w3.org/Style/CSS/" rel="noopener noreferrer">W3C CSS Specifications</a> for frontend web development.</li>
              <li><a href="https://tc39.es/ecma262/" rel="noopener noreferrer">ECMA-262 JavaScript Specification</a> and <a href="https://react.dev/learn" rel="noopener noreferrer">React Official Documentation</a> for JavaScript and React.</li>
              <li><a href="https://www.php.net/manual/en/" rel="noopener noreferrer">PHP Official Manual</a>, <a href="https://laravel.com/docs" rel="noopener noreferrer">Laravel Official Documentation</a>, and <a href="https://dev.mysql.com/doc/" rel="noopener noreferrer">MySQL Reference Manual</a> for backend and database topics.</li>
              <li><a href="https://docs.flutter.dev/" rel="noopener noreferrer">Flutter Documentation</a>, <a href="https://dart.dev/language" rel="noopener noreferrer">Dart Language Tour</a>, and <a href="https://learn.microsoft.com/en-us/dotnet/csharp/" rel="noopener noreferrer">Microsoft Learn C# Documentation</a> for mobile and .NET programming.</li>
            </ul>
          </section>
          <section><h2>4. Quiz Question &amp; Certificate Transparency</h2>
            <p>Multiple-choice quiz items are written with one unambiguous correct answer and concise technical explanations. Hangbug completion certificates require scoring at or above the configured threshold (80% by default), include a unique verification ID (<code>HB-CERT-XXXXXX</code>), and represent platform quiz performance rather than externally accredited degrees.</p>
          </section>
          <section><h2>5. Corrections, Feedback &amp; Contact</h2>
            <p>If you spot an outdated API, typo, unclear explanation, or technical bug in any tutorial, quiz question, or coding game, please email <a href="mailto:support@hangbug.com">support@hangbug.com</a> or submit a report through the <a href="/contact">Contact page</a>. Verified corrections are applied promptly and reflected in the page's updated timestamp.</p>
          </section>`,
        '/privacy-policy': `
          <section><h2>Introduction &amp; Scope</h2>
            <p>Last updated: <time datetime="${escapeAttrPreserveEntities(BRAND_KB.lastUpdated)}">December 4, 2026</time></p>
            <p>${escapeTextPreserveEntities(OFFICIAL_DESCRIPTION)} This Privacy Policy explains how Hangbug collects, uses, stores, and protects information across the website and Android application.</p>
          </section>
          <section><h2>Information Hangbug processes</h2>
            <p>Hangbug processes account details you provide (such as your name, email address, and optional profile information), quiz answers and scores, progress, leaderboard information, and certificate records. Device, app, network, and diagnostic information may also be processed to operate and secure the service.</p>
            <p>If you contact support, Hangbug processes the name, email address, subject, and message you provide so the team can respond.</p>
            <p>The website uses Google Analytics 4 for page views, landing-page attribution, scroll-depth, and engaged-session events. Analytics providers may process browser or device details, page URLs, and online identifiers.</p>
          </section>
          <section><h2>Cookies, analytics, and advertising</h2>
            <p>The website loads Google AdSense. The Android app uses Google Mobile Ads (AdMob). Google and its advertising partners may use cookies, mobile advertising identifiers, and similar technologies to serve and measure ads.</p>
            <p>Where applicable, the website uses Google Privacy &amp; Messaging, Google LLC's IAB Europe-listed TCF CMP (CMP ID 300), to display and store consent choices. AdSense loads only on eligible public content pages (excluding sign-in, account, dashboard, admin, active quiz, and legal pages). Where Google's regional TCF message applies, AdSense waits for the TCF API to confirm that device storage is permitted and does not load if required consent is declined; when Google Funding Choices reports that no active regional consent message applies, AdSense loads under Google's regional ad-serving controls. Google uses the full TCF choice to determine whether ads may be personalized. Message availability and vendor settings depend on the publisher-side configuration in Google AdSense.</p>
            <p>Depending on your location, device and account settings, and available controls, advertisements may be personalized or non-personalized and based on context. Turning off ad personalization does not necessarily remove ads. Review the Google privacy choices control on the full Privacy Policy page where Google's consent message is configured.</p>
            <p>Manage or clear website cookies and site data in your browser privacy settings. Manage personalization in <a href="https://adssettings.google.com">Google Ads Settings</a>; on Android, review your device's Privacy or Ads settings for advertising ID controls. Blocking essential storage may affect sign-in.</p>
            <p>Google explains how it uses information from sites and apps that use its services in its <a href="https://policies.google.com/technologies/partner-sites">Google Partner Sites policy</a>.</p>
          </section>
          <section><h2>Privacy requests</h2>
            <p>For questions or privacy-related requests, email <a href="mailto:support@hangbug.com">support@hangbug.com</a> or use the <a href="/contact">Contact page</a>.</p>
          </section>`,
        '/terms': `
          <section><h2>Acceptable use and accounts</h2>
            <p>Provide accurate account information and keep your sign-in credentials confidential. You are responsible for activity under your account and should contact support if you suspect unauthorized access.</p>
            <p>Do not cheat, use bots or answer scrapers, manipulate quiz scores or leaderboard standings, disrupt the service, or attempt unauthorized access. Hangbug may restrict access to address abuse or protect the platform.</p>
          </section>
          <section><h2>Quiz scores and certificates</h2>
            <p>Quiz scores are calculated from submitted answers as a percentage of questions answered correctly. When certificates are enabled, a result at or above the configured certificate threshold can generate a certificate; the current default threshold is 80%. Certificates include a unique verification ID and link and document a Hangbug assessment result, not outside accreditation or a guarantee of professional qualification.</p>
          </section>
          <section><h2>Intellectual property</h2>
            <p>Hangbug and its licensors retain rights in the service, software, branding, designs, quiz questions, explanations, and games, except for third-party materials identified as such. You may use the service for personal learning; do not copy, scrape, republish, or commercially redistribute protected content without permission or a legal right to do so.</p>
          </section>
          <section><h2>Disclaimer and limitation of liability</h2>
            <p>Hangbug is provided "as is" and "as available" without a guarantee of uninterrupted access or error-free content. To the extent permitted by applicable law, Hangbug will not be liable for indirect, incidental, special, consequential, or punitive loss, or loss of data, profits, or goodwill arising from use of or inability to use the service. These terms do not limit liability or consumer rights that applicable law does not allow to be limited.</p>
          </section>
          <section><h2>Contact</h2>
            <p>For questions about these terms, email <a href="mailto:support@hangbug.com">support@hangbug.com</a>.</p>
          </section>`,
        '/contact': `
          <section><h2>Contact Hangbug Support</h2>
            <p>For questions about Hangbug technology quizzes, score-based certificates, coding games, account access, privacy requests, or technical bugs, use the interactive contact form on this page or email <a href="mailto:support@hangbug.com">support@hangbug.com</a> directly.</p>
            <p>Our support team reviews inquiries in the order received and typically replies within 24 to 48 business hours. Including your account email, technology track, session number, or certificate ID helps us resolve your request faster without follow-up delays.</p>
          </section>
          <section><h2>Topics Our Support Team Helps With</h2>
            <ul>
              <li><strong>Quiz Questions &amp; Content Accuracy:</strong> Report an unclear explanation, typo, or edge case in any programming quiz session so our editorial team can review and correct it.</li>
              <li><strong>Score-Based Certificates &amp; Verification:</strong> Get help downloading earned certificates, confirming passing thresholds, or resolving certificate verification link lookups.</li>
              <li><strong>Account Access &amp; Cross-Platform Sync:</strong> Troubleshoot sign-in issues, password resets, or progress synchronization between the Hangbug web app and the Hangbug Android app.</li>
              <li><strong>Privacy &amp; Account Deletion Requests:</strong> Ask questions about data handling, analytics disclosures, or removing your account and saved quiz records.</li>
              <li><strong>Bug Reports &amp; Feature Suggestions:</strong> Share browser or Android issues, suggest new technology quiz tracks, or recommend new coding and typing challenges.</li>
            </ul>
          </section>
          <section><h2>Frequently Asked Questions</h2>
            ${(PAGE_FAQS.contact || []).map(item => `<h3>${escapeTextPreserveEntities(item.question)}</h3>
            <p>${escapeTextPreserveEntities(item.answer)}</p>`).join('\n            ')}
          </section>
          <section><h2>Explore Quizzes, Coding Games &amp; Tutorials</h2>
            <p>While you wait for a reply, continue practicing across Hangbug’s interactive learning tracks and beginner guides:</p>
            <nav aria-label="Helpful Learning Resources">
              <a href="/technologies">All Technology Quizzes</a> •
              <a href="/technologies/html">HTML Quizzes</a> •
              <a href="/technologies/javascript">JavaScript Quizzes</a> •
              <a href="/technologies/react">React.js Quizzes</a> •
              <a href="/technologies/mongodb">MongoDB Quizzes</a> •
              <a href="/technologies/python">Python Quizzes</a> •
              <a href="/technologies/mysql">MySQL Quizzes</a> •
              <a href="/games">Interactive Coding Games</a> •
              <a href="/blog">Developer Tutorials &amp; Guides</a> •
              <a href="/about">About Hangbug</a> •
              <a href="/terms">Terms of Service</a>
            </nav>
          </section>`
    };
    const body = pages[pathname];
    if (!body) return null;
    const heading = escapeTextPreserveEntities(meta.h1);
    const description = escapeTextPreserveEntities(meta.description);
    return `
      <main class="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <header class="mb-8">
          <h1 class="text-3xl font-extrabold tracking-tight">${heading}</h1>
          <p class="mt-3 leading-relaxed">${description}</p>
        </header>
        <article class="space-y-6 text-sm leading-relaxed">${body}</article>
      </main>`;
}

function renderPublicPageHtml(baseHtml, page = {}) {
    const {
        path: routePath = '/',
        canonicalPath,
        title,
        description,
        ogType = 'website',
        ogImage = DEFAULT_LOGO_URL,
        ogImageAlt,
        robots = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
        omitCanonical = false,
        omitJsonLd = false,
        includeApplicationSchema = false,
        softwareApplication = null,
        faqs = null,
        jsonLd = null,
        staticHeaderHtml = '',
        staticFooterHtml = '',
        bodyHtml = ''
    } = page;

    const targetPath = canonicalPath || routePath || '/';
    const canonicalUrl = omitCanonical ? undefined : normalizeCanonicalUrl(targetPath);
    const resolvedDescription = description || OFFICIAL_DESCRIPTION;

    const resolvedJsonLd = omitJsonLd
        ? null
        : (jsonLd || buildPublicPageStructuredDataFallback({
              title,
              description: resolvedDescription,
              canonicalPath: targetPath,
              includeApplicationSchema,
              softwareApplication,
              faqs
          }));

    const combinedBodyHtml = [staticHeaderHtml, bodyHtml, staticFooterHtml]
        .filter(Boolean)
        .join('\n');

    return applyHeadMetadata(baseHtml, {
        title,
        description: resolvedDescription,
        canonicalUrl,
        robots,
        ogType,
        ogImage,
        ogImageAlt,
        omitCanonical,
        jsonLd: resolvedJsonLd,
        bodyHtml: combinedBodyHtml
    });
}

module.exports = {
    GAMES_SEO_LIST,
    GAMES_SEO_MAP,
    TECH_SEO_KEYS,
    CORE_INDEXABLE_PAGE_KEYS,
    escapeAttrPreserveEntities,
    escapeTextPreserveEntities,
    resolveDistinctH1,
    resolveStaticHeaderForPath,
    resolveContextualLinksForGame,
    generatePublicBodyHtml,
    generateHomeBodyHtml,
    buildGameBodyHtml,
    buildLegalPageBodyHtml,
    buildPublicPageStructuredDataFallback,
    resolveCoreFallbackMeta,
    buildTechnologyQuizFallbackTitle,
    renderPublicPageHtml
};
