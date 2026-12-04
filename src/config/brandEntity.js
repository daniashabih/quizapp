/**
 * Canonical Brand Knowledge Base & Entity Configuration for HANGBUG.
 * Pure ESM mirror of src/config/brandKnowledgeBase.json (and public/brand-facts.json)
 * so Vite, React, ESLint, and Node.js ESM imports work cleanly without JSON import attributes.
 */

export const BRAND_KNOWLEDGE = {
    schemaVersion: '1.0.0',
    lastUpdated: '2026-12-02',
    brandName: 'Hangbug',
    canonicalBrand: 'HANGBUG',
    alternateNames: ['HANGBUG', 'HangBug'],
    brandDescription:
        'HANGBUG is a programming quiz and coding practice platform where developers, students and technology enthusiasts can test their knowledge, practice programming concepts and challenge themselves through interactive learning experiences.',
    metaDescription:
        'HANGBUG is a programming quiz and coding practice platform where developers, students and technology enthusiasts test knowledge through quizzes and games.',
    category: 'Programming Education and Coding Practice Platform',
    shortTagline: 'Programming Education and Coding Practice Platform',
    officialTitle: 'Hangbug: Free Interactive Quizzes, Practice & Certificates',
    platformPurpose:
        'Enable developers, students, and technology enthusiasts to test programming knowledge through session-based multiple-choice quizzes, practice debugging and syntax through interactive coding and typing games, review step-by-step tutorials, track learning accuracy across web and Android, and earn score-based completion certificates.',
    disambiguation:
        'HANGBUG is an educational programming quiz and coding practice platform. It is not a software bug-tracking tool, issue tracker, or cybersecurity vulnerability reporting service.',
    websiteUrl: 'https://www.hangbug.com/',
    origin: 'https://www.hangbug.com',
    officialLogo: {
        full: 'https://www.hangbug.com/branding/hangbug-logo-full.png',
        compact: 'https://www.hangbug.com/branding/hangbug-logo-compact.png',
        icon: 'https://www.hangbug.com/branding/hangbug-icon.png',
        width: 1024,
        height: 1024,
        alt: 'HANGBUG – Programming Education and Coding Practice Platform'
    },
    contact: {
        supportEmail: 'support@hangbug.com',
        contactUrl: 'https://www.hangbug.com/contact',
        aboutUrl: 'https://www.hangbug.com/about',
        editorialGuidelinesUrl: 'https://www.hangbug.com/editorial-guidelines',
        privacyPolicyUrl: 'https://www.hangbug.com/privacy-policy',
        termsUrl: 'https://www.hangbug.com/terms',
        typicalResponseTime: 'Typically within 24 to 48 business hours'
    },
    platforms: [
        {
            name: 'Web Application',
            url: 'https://www.hangbug.com/',
            technology: 'React, Vite, Tailwind CSS on Vercel'
        },
        {
            name: 'Android Mobile Application',
            packageId: 'com.hangbug.app',
            version: '1.3.3',
            technology: 'Flutter and Dart connected to shared Hangbug REST APIs'
        }
    ],
    availableFeatures: [
        'Session-based multiple-choice (MCQ) programming and technology quizzes with instant answer checking and technical explanations',
        'Interactive coding games for code arrangement, bug spotting, output prediction, SQL queries, logic building, and concept matching',
        'Developer typing games with real-time words-per-minute (WPM) and accuracy metrics',
        'Cross-platform progress persistence to save, pause, resume, and retake quiz sessions on web and Android',
        'Score-based completion certificates with unique verification IDs, QR codes, and LinkedIn sharing (active when enabled; 80% default threshold)',
        'Global developer leaderboard tracking XP, accuracy percentages, and completed assessments',
        'Step-by-step developer tutorials and topic-based learning guides grounded in official technical documentation'
    ],
    quizFunctionality: {
        format: 'Sequential session-based multiple-choice (MCQ) assessments with immediate answer verification and explanations',
        defaultPassingScorePercent: 70,
        saveAndResume: true,
        retakesAllowed: true,
        crossPlatformSync: true
    },
    certificateFunctionality: {
        active: true,
        defaultPassingThresholdPercent: 80,
        verificationIdFormat: 'HB-CERT-XXXXXX',
        verificationUrl: 'https://www.hangbug.com/certificate/view',
        qrVerification: true,
        linkedInSharing: true,
        scopeDisclosure:
            'Hangbug certificates represent platform-based quiz completion and self-assessment milestones. They are not accredited academic degrees or government-accredited certifications.'
    },
    topicResources: [
        {
            id: 'html-and-css',
            title: 'HTML and CSS',
            summary: 'Semantic HTML5 markup, accessible forms, CSS specificity, box model, Flexbox, and CSS Grid.',
            availability: 'Active HTML Quiz Track + Published HTML & CSS Guides + Interactive Games',
            links: [
                { label: 'HTML Quizzes', to: '/technologies/html', type: 'quiz' },
                { label: 'HTML Tutorial for Beginners', to: '/blog/html-tutorial-for-beginners', type: 'guide' },
                { label: "CSS Basics Beginner's Guide", to: '/blog/css-basics-beginners-guide', type: 'guide' },
                { label: 'HTML & CSS Code Puzzle', to: '/games/code-puzzle?tech=html', type: 'game' }
            ],
            references: [
                { label: 'MDN Web Docs — HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
                { label: 'MDN Web Docs — CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
                { label: 'WHATWG HTML Living Standard', url: 'https://html.spec.whatwg.org/' }
            ]
        },
        {
            id: 'javascript-and-web-dev',
            title: 'JavaScript & Web Development',
            summary: 'ES6+ scripting, closures, async/await, React.js components and hooks, Material UI, Node.js/Express.js APIs, and technical SEO.',
            availability: 'Active Quizzes + Published JavaScript Guide + Interactive Games',
            links: [
                { label: 'JavaScript Quizzes', to: '/technologies/javascript', type: 'quiz' },
                { label: 'React.js Quizzes', to: '/technologies/react', type: 'quiz' },
                { label: 'Node.js & Express Quizzes', to: '/technologies/nodejs', type: 'quiz' },
                { label: 'JavaScript Fundamentals Guide', to: '/blog/javascript-fundamentals-beginners-guide', type: 'guide' },
                { label: 'JS Output Predictor', to: '/games/output-predictor?tech=javascript', type: 'game' }
            ],
            references: [
                { label: 'MDN Web Docs — JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
                { label: 'React Official Documentation', url: 'https://react.dev/' }
            ]
        },
        {
            id: 'php-and-laravel',
            title: 'PHP and Laravel',
            summary: 'Server-side PHP 8 strict typing, OOP, PDO prepared statements, Laravel MVC routing, Eloquent ORM, and Blade templates.',
            availability: 'Active PHP & Combined Laravel Quizzes + Published Guides + Interactive Games',
            links: [
                { label: 'PHP Quizzes', to: '/technologies/php', type: 'quiz' },
                { label: 'Laravel Quizzes', to: '/technologies/laravel', type: 'quiz' },
                { label: "PHP Programming Beginner's Guide", to: '/blog/php-programming-beginners-guide', type: 'guide' },
                { label: 'Laravel MVC Architecture Guide', to: '/blog/laravel-basics-mvc-architecture', type: 'guide' }
            ],
            references: [
                { label: 'Official PHP Manual', url: 'https://www.php.net/manual/en/' },
                { label: 'Official Laravel Documentation', url: 'https://laravel.com/docs' }
            ]
        },
        {
            id: 'mysql-and-databases',
            title: 'MySQL, SQL Server & Databases',
            summary: 'Relational schemas, JOIN queries, GROUP BY aggregations, indexing, SQL Server administration, and MongoDB NoSQL pipelines.',
            availability: 'Active SQL Server, MongoDB & Combined MySQL Quizzes + Interactive SQL Challenge',
            links: [
                { label: 'MySQL Quizzes', to: '/technologies/mysql', type: 'quiz' },
                { label: 'SQL Server Quizzes', to: '/technologies/sql-server', type: 'quiz' },
                { label: 'MongoDB Quizzes', to: '/technologies/mongodb', type: 'quiz' },
                { label: 'Interactive SQL Challenge', to: '/games/sql-challenge?tech=mysql', type: 'game' }
            ],
            references: [
                { label: 'MySQL Reference Manual', url: 'https://dev.mysql.com/doc/' },
                { label: 'MongoDB Documentation', url: 'https://www.mongodb.com/docs/' }
            ]
        },
        {
            id: 'flutter-and-dart',
            title: 'Flutter and Dart',
            summary: 'Sound null safety, Futures and Streams in Dart, StatelessWidget vs. StatefulWidget architecture, and cross-platform Android UI design.',
            availability: 'Active Dart Quiz Track + Published Flutter & Dart Guide + Interactive Games',
            links: [
                { label: 'Dart Quizzes', to: '/technologies/dart', type: 'quiz' },
                { label: 'Flutter & Dart Mobile Guide', to: '/blog/flutter-dart-mobile-app-development', type: 'guide' },
                { label: 'Dart Output Predictor', to: '/games/output-predictor?tech=dart', type: 'game' }
            ],
            references: [
                { label: 'Official Flutter Documentation', url: 'https://docs.flutter.dev/' },
                { label: 'Official Dart Documentation', url: 'https://dart.dev/guides' }
            ]
        },
        {
            id: 'csharp-and-coding-challenges',
            title: 'C# & Interactive Coding Challenges',
            summary: 'Hands-on debugging, code completion, OOP, LINQ, collections, exception handling, and developer typing speed drills.',
            availability: 'Active Coding Games & C# Challenge Modules',
            links: [
                { label: 'Games Hub', to: '/games', type: 'game' },
                { label: 'Find the Bug', to: '/games/find-the-bug', type: 'game' },
                { label: 'Complete the Code (C#)', to: '/games/complete-the-code', type: 'game' },
                { label: 'C# OOP Challenge', to: '/games/csharp-oop-challenge', type: 'game' },
                { label: 'C# LINQ Challenge', to: '/games/csharp-linq-challenge', type: 'game' }
            ],
            references: [
                { label: 'Microsoft Learn — C# Documentation', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/' }
            ]
        },
        {
            id: 'programming-fundamentals',
            title: 'Programming Fundamentals & Python',
            summary: 'Core algorithmic logic, control flow, debugging intuition, Python data structures, and problem-solving drills.',
            availability: 'Active Python Quiz Track + Logic & Algorithm Coding Games',
            links: [
                { label: 'Python Quizzes', to: '/technologies/python', type: 'quiz' },
                { label: 'Logic Builder Game', to: '/games/logic-builder', type: 'game' },
                { label: 'Memory Match Game', to: '/games/memory-match', type: 'game' },
                { label: 'Code Scramble Game', to: '/games/code-scramble', type: 'game' }
            ],
            references: [
                { label: 'Official Python Documentation', url: 'https://docs.python.org/3/' }
            ]
        },
        {
            id: 'cloud-agile-and-data',
            title: 'Cloud, Agile, DevOps & Analytics',
            summary: 'Agile methodologies, DevOps CI/CD workflows, Microsoft Azure cloud services, Excel, and Power BI analytics.',
            availability: 'Active Multi-Session Quiz Tracks',
            links: [
                { label: 'Agile & DevOps Quizzes', to: '/technologies/agile-devops', type: 'quiz' },
                { label: 'Azure Quizzes', to: '/technologies/azure', type: 'quiz' },
                { label: 'Excel Quizzes', to: '/technologies/excel', type: 'quiz' },
                { label: 'Power BI Quizzes', to: '/technologies/power-bi', type: 'quiz' }
            ],
            references: [
                { label: 'Microsoft Azure Documentation', url: 'https://learn.microsoft.com/en-us/azure/' }
            ]
        }
    ],
    externalReferencesByCategory: {
        HTML: [
            { title: 'MDN Web Docs — HTML: HyperText Markup Language', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', publisher: 'MDN Web Docs' },
            { title: 'HTML Living Standard', url: 'https://html.spec.whatwg.org/', publisher: 'WHATWG' },
            { title: 'W3C Web Accessibility Initiative (WAI) — Forms Tutorial', url: 'https://www.w3.org/WAI/tutorials/forms/', publisher: 'W3C' }
        ],
        CSS: [
            { title: 'MDN Web Docs — CSS: Cascading Style Sheets', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', publisher: 'MDN Web Docs' },
            { title: 'MDN Web Docs — CSS Flexible Box Layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout', publisher: 'MDN Web Docs' },
            { title: 'MDN Web Docs — CSS Grid Layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout', publisher: 'MDN Web Docs' }
        ],
        JavaScript: [
            { title: 'MDN Web Docs — JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', publisher: 'MDN Web Docs' },
            { title: 'ECMAScript Language Specification (ECMA-262)', url: 'https://tc39.es/ecma262/', publisher: 'TC39 / Ecma International' },
            { title: 'MDN Web Docs — Using Promises', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises', publisher: 'MDN Web Docs' }
        ],
        PHP: [
            { title: 'PHP Manual — Language Reference', url: 'https://www.php.net/manual/en/langref.php', publisher: 'The PHP Group' },
            { title: 'PHP Manual — PDO (PHP Data Objects)', url: 'https://www.php.net/manual/en/book.pdo.php', publisher: 'The PHP Group' },
            { title: 'OWASP SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', publisher: 'OWASP' }
        ],
        Laravel: [
            { title: 'Official Laravel Documentation', url: 'https://laravel.com/docs', publisher: 'Laravel' },
            { title: 'Laravel Documentation — Eloquent ORM', url: 'https://laravel.com/docs/eloquent', publisher: 'Laravel' },
            { title: 'Laravel Documentation — Blade Templates', url: 'https://laravel.com/docs/blade', publisher: 'Laravel' }
        ],
        Flutter: [
            { title: 'Official Flutter Documentation', url: 'https://docs.flutter.dev/', publisher: 'Google Flutter Team' },
            { title: 'Dart Language Tour & Sound Null Safety', url: 'https://dart.dev/language', publisher: 'Dart Team' },
            { title: 'Flutter Architectural Overview', url: 'https://docs.flutter.dev/resources/architectural-overview', publisher: 'Google Flutter Team' }
        ],
        Dart: [
            { title: 'Dart Language Documentation', url: 'https://dart.dev/language', publisher: 'Dart Team' },
            { title: 'Dart Asynchronous Programming: Futures, async, await', url: 'https://dart.dev/libraries/async/async-await', publisher: 'Dart Team' }
        ],
        MySQL: [
            { title: 'MySQL Reference Manual', url: 'https://dev.mysql.com/doc/', publisher: 'Oracle / MySQL' },
            { title: 'MySQL JOIN Clause Documentation', url: 'https://dev.mysql.com/doc/refman/8.4/en/join.html', publisher: 'Oracle / MySQL' }
        ],
        'C#': [
            { title: 'C# Documentation', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/', publisher: 'Microsoft Learn' },
            { title: 'Language Integrated Query (LINQ) in C#', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/linq/', publisher: 'Microsoft Learn' }
        ],
        'Programming Fundamentals': [
            { title: 'MDN Web Docs — Learn Web Development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', publisher: 'MDN Web Docs' },
            { title: 'Official Python Documentation', url: 'https://docs.python.org/3/', publisher: 'Python Software Foundation' }
        ]
    },
    editorialStandards: {
        defaultAuthorName: 'Hangbug Editorial Team',
        defaultAuthorRole: 'Hangbug Technical Content Team',
        reviewProcessSummary:
            'Educational tutorials and quiz explanations on Hangbug are authored against official language and framework documentation, checked for syntactically valid code examples, and updated when language standards or platform capabilities change.',
        correctionsPolicy:
            'Readers can report technical errors, outdated syntax, or unclear explanations via https://www.hangbug.com/contact or support@hangbug.com.',
        guidelinesUrl: 'https://www.hangbug.com/editorial-guidelines'
    },
    knowsAbout: [
        'Programming Education',
        'Coding Practice',
        'Programming Quizzes',
        'Quiz-Based Skill Assessment',
        'HTML',
        'CSS',
        'JavaScript',
        'React.js',
        'Material UI',
        'Node.js',
        'Express.js',
        'PHP',
        'Laravel',
        'MySQL',
        'SQL Server',
        'MongoDB',
        'Python',
        'C#',
        'Flutter',
        'Dart',
        'Agile and DevOps',
        'Microsoft Azure',
        'Interactive Coding Games',
        'Computer Science Fundamentals'
    ],
    officialSocialProfiles: []
};

export const OFFICIAL_BRAND_DESCRIPTION = BRAND_KNOWLEDGE.brandDescription;
export const OFFICIAL_META_DESCRIPTION = BRAND_KNOWLEDGE.metaDescription;

export const BRAND_ENTITY = {
    name: BRAND_KNOWLEDGE.brandName,
    canonicalBrand: BRAND_KNOWLEDGE.canonicalBrand,
    alternateNames: BRAND_KNOWLEDGE.alternateNames,
    website: BRAND_KNOWLEDGE.websiteUrl,
    origin: BRAND_KNOWLEDGE.origin,
    category: BRAND_KNOWLEDGE.category,
    shortTagline: BRAND_KNOWLEDGE.shortTagline,
    officialTitle: BRAND_KNOWLEDGE.officialTitle,
    officialDescription: BRAND_KNOWLEDGE.brandDescription,
    metaDescription: BRAND_KNOWLEDGE.metaDescription,
    entitySummary: BRAND_KNOWLEDGE.brandDescription,
    platformPurpose: BRAND_KNOWLEDGE.platformPurpose,
    disambiguation: BRAND_KNOWLEDGE.disambiguation,
    logoUrl: BRAND_KNOWLEDGE.officialLogo.full,
    iconUrl: BRAND_KNOWLEDGE.officialLogo.icon,
    supportEmail: BRAND_KNOWLEDGE.contact.supportEmail,
    contactUrl: BRAND_KNOWLEDGE.contact.contactUrl,
    aboutUrl: BRAND_KNOWLEDGE.contact.aboutUrl,
    editorialGuidelinesUrl: BRAND_KNOWLEDGE.contact.editorialGuidelinesUrl,
    androidPackage: 'com.hangbug.app',
    appVersion: '1.3.3',
    defaultCertificateThreshold: BRAND_KNOWLEDGE.certificateFunctionality.defaultPassingThresholdPercent,
    lastUpdated: BRAND_KNOWLEDGE.lastUpdated,
    verifiedSameAs: BRAND_KNOWLEDGE.officialSocialProfiles,
    capabilities: BRAND_KNOWLEDGE.availableFeatures,
    knowsAbout: BRAND_KNOWLEDGE.knowsAbout,
    topicResources: BRAND_KNOWLEDGE.topicResources,
    editorialStandards: BRAND_KNOWLEDGE.editorialStandards,
    externalReferencesByCategory: BRAND_KNOWLEDGE.externalReferencesByCategory
};

export function getExternalReferencesForCategory(category) {
    if (!category) return BRAND_KNOWLEDGE.externalReferencesByCategory['Programming Fundamentals'] || [];
    const normalized = String(category).trim().toLowerCase();
    const map = BRAND_KNOWLEDGE.externalReferencesByCategory || {};
    for (const [key, refs] of Object.entries(map)) {
        if (key.toLowerCase() === normalized) {
            return refs;
        }
    }
    if (normalized.includes('html')) return map.HTML || [];
    if (normalized.includes('css')) return map.CSS || [];
    if (normalized.includes('javascript') || normalized.includes('js')) return map.JavaScript || [];
    if (normalized.includes('php')) return map.PHP || [];
    if (normalized.includes('laravel')) return map.Laravel || [];
    if (normalized.includes('flutter')) return map.Flutter || [];
    if (normalized.includes('dart')) return map.Dart || [];
    if (normalized.includes('mysql') || normalized.includes('sql')) return map.MySQL || [];
    if (normalized.includes('c#') || normalized.includes('csharp')) return map['C#'] || [];
    return map['Programming Fundamentals'] || [];
}

export default BRAND_ENTITY;
