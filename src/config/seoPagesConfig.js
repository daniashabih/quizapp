/**
 * Centralized SEO Metadata, Keyword Strategy, Heading Hierarchy, Introductory Content,
 * Internal Linking, and Image Alt Text Configuration for Hangbug Public Pages.
 */

import { OFFICIAL_BRAND_DESCRIPTION, OFFICIAL_META_DESCRIPTION } from './brandEntity.js';

export const SEO_PAGES_CONFIG = {
    home: {
        id: 'home',
        path: '/',
        title: 'Hangbug: Free Interactive Quizzes, Practice & Certificates',
        description: OFFICIAL_META_DESCRIPTION,
        primaryKeyword: 'programming quizzes',
        secondaryKeywords: [
            'online coding practice',
            'technology learning',
            'web development quizzes',
            'programming challenges',
            'coding games',
            'score-based certificates'
        ],
        h1: 'Learn Programming, Practice Tech Quizzes & Earn Certificates',
        h2s: [
            'What is Hangbug?',
            'Interactive Assessment & Platform Highlights',
            'Technology Quiz Categories Covered',
            'Interactive Coding & Typing Games',
            'How Hangbug Works for Students & Developers',
            'Score-Based Certificates & LinkedIn Sharing'
        ],
        h3s: [
            'Interactive MCQ Tech Quizzes',
            'Score-Based Completion Certificates',
            'Progress & Accuracy Tracking',
            'Coding & Typing Games'
        ],
        introContent: OFFICIAL_BRAND_DESCRIPTION,
        imageAlt: 'Hangbug interactive technology quizzes, coding games, and skill assessment platform dashboard',
        internalLinks: [
            { label: 'Explore All Technology Quizzes', to: '/technologies' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'Flutter Quizzes', to: '/technologies/flutter' },
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'Play Coding & Typing Games', to: '/games' },
            { label: 'Blog & Tutorials', to: '/blog' },
            { label: 'HTML Tutorial for Beginners', to: '/blog/html-tutorial-for-beginners' },
            { label: 'CSS Basics Guide', to: '/blog/css-basics-beginners-guide' },
            { label: 'JavaScript Fundamentals Guide', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'PHP Programming Guide', to: '/blog/php-programming-beginners-guide' },
            { label: 'Laravel MVC Architecture Guide', to: '/blog/laravel-basics-mvc-architecture' },
            { label: 'Flutter & Dart Mobile Guide', to: '/blog/flutter-dart-mobile-app-development' },
            { label: 'About Hangbug', to: '/about' },
            { label: 'Contact Support', to: '/contact' },
            { label: 'Certificate Verification & Info', to: '/certificate/view', rel: 'nofollow' },
            { label: 'Global Leaderboard', to: '/leaderboard' },
            { label: 'Programming Q&A Direct Answers', to: '/questions' }
        ]
    },

    technologies: {
        id: 'technologies',
        path: '/technologies',
        title: 'Interactive Tech Quizzes: Free Practice & Certificates',
        description: 'Practice free programming quizzes online across HTML, JavaScript, React, Azure, SQL Server, Agile & DevOps, MongoDB, and Dart with Hangbug certificates.',
        primaryKeyword: 'technology quizzes',
        secondaryKeywords: [
            'programming quizzes by topic',
            'full stack developer quiz tracks',
            'frontend and backend coding tests',
            'software engineering practice sessions',
            'web technology skill tests'
        ],
        h1: 'Choose Your Tech Stack — Programming & Technology Quizzes',
        h2s: [
            'Saved In-Progress Quizzes',
            'Featured Programming & Web Development Tracks',
            'Active Multi-Session Assessment Categories',
            'How Session-Based Technology Practice Works'
        ],
        h3s: [
            'Frontend Web Technologies',
            'Backend Frameworks & Languages',
            'Relational & NoSQL Databases',
            'Mobile & Core Programming Fundamentals'
        ],
        introContent: 'Select a programming language, framework, or database track to begin practicing. Each active technology track organizes questions into focused sessions with instant answer verification, score tracking, and progress saving so you can practice at your own pace.',
        imageAlt: 'Grid of programming language and web framework quiz tracks on Hangbug',
        internalLinks: [
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'Flutter Quizzes', to: '/technologies/flutter' },
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'Interactive Coding Games', to: '/games' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    html: {
        id: 'html',
        slug: 'html',
        name: 'HTML',
        categoryLabel: 'Frontend Development',
        categoryMatcher: ['HTML', 'HTML & CSS'],
        path: '/technologies/html',
        title: 'Interactive HTML Quizzes: Free Practice & Certificates',
        description: 'Practice HTML5 semantic elements, web forms, accessibility attributes, and document structure with interactive HTML quizzes and coding challenges on Hangbug.',
        primaryKeyword: 'HTML quizzes',
        secondaryKeywords: [
            'HTML5 practice test',
            'semantic HTML quiz questions',
            'web markup coding practice',
            'HTML forms and accessibility quiz',
            'frontend HTML assessment'
        ],
        h1: 'HTML Quizzes & Interactive HTML5 Markup Practice',
        h2s: [
            'What You Will Practice in the HTML Track',
            'Available HTML Quiz Sessions & Assessments',
            'Interactive HTML Coding & Debugging Games',
            'Related Frontend & Web Development Tracks'
        ],
        h3s: [
            'Semantic HTML5 Document Structure',
            'Accessible Forms, Inputs & Validation',
            'DOM Elements, Attributes & Media Tags'
        ],
        introContent: 'Strengthen your foundation in modern web markup with Hangbug HTML quizzes and interactive syntax challenges. Test your understanding of semantic HTML5 tags, accessible form controls, SEO-friendly heading hierarchies, and document structure through guided practice sessions and bug-spotting games.',
        imageAlt: 'HTML5 semantic markup quiz and frontend coding practice emblem on Hangbug',
        internalLinks: [
            { label: 'HTML Beginners Tutorial', to: '/blog/html-tutorial-for-beginners' },
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Play HTML Find the Bug Game', to: '/games/find-the-bug?tech=html' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    css: {
        id: 'css',
        slug: 'css',
        name: 'CSS',
        categoryLabel: 'Frontend Development',
        categoryMatcher: ['CSS', 'HTML & CSS'],
        path: '/technologies/css',
        title: 'Interactive CSS Quizzes: Free Practice & Certificates',
        description: 'Test your CSS skills with interactive quizzes and coding games covering selector specificity, Flexbox, CSS Grid, positioning, and responsive layouts on Hangbug.',
        primaryKeyword: 'CSS quizzes',
        secondaryKeywords: [
            'CSS Flexbox and Grid quiz',
            'CSS specificity practice test',
            'responsive web design quiz',
            'frontend styling coding challenges',
            'CSS3 online practice'
        ],
        h1: 'CSS Quizzes & Modern Layout Styling Practice',
        h2s: [
            'Core CSS Topics Covered in Practice',
            'Available CSS Quiz Sessions & Assessments',
            'Interactive CSS Coding & Layout Games',
            'Continue Your Frontend Learning Path'
        ],
        h3s: [
            'Selector Specificity & Cascade Rules',
            'Flexbox & CSS Grid Layout Systems',
            'Responsive Media Queries & Custom Properties'
        ],
        introContent: 'Master stylesheet architecture and responsive layout engineering with Hangbug CSS quizzes and interactive coding games. Practice evaluating selector specificity, aligning elements with Flexbox and CSS Grid, and debugging common box-model and positioning issues.',
        imageAlt: 'CSS3 stylesheet layout, Flexbox, and Grid quiz badge on Hangbug',
        internalLinks: [
            { label: 'CSS Basics Beginners Guide', to: '/blog/css-basics-beginners-guide' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Play CSS Code Puzzle Game', to: '/games/code-puzzle?tech=css' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    javascript: {
        id: 'javascript',
        slug: 'javascript',
        name: 'JavaScript',
        categoryLabel: 'Frontend & Full-Stack Development',
        categoryMatcher: ['JavaScript', 'PHP, XML JSON, Laravel, MySQL, JavaScript'],
        path: '/technologies/javascript',
        title: 'Interactive JavaScript Quizzes: Free Practice & Certificates',
        description: 'Sharpen your JavaScript skills with session-based ES6+ quizzes and interactive coding games covering closures, Promises, async/await, and event loop execution.',
        primaryKeyword: 'JavaScript quizzes',
        secondaryKeywords: [
            'ES6 JavaScript practice test',
            'JavaScript interview quiz questions',
            'async await and promises quiz',
            'JavaScript output prediction challenges',
            'learn JavaScript online quiz'
        ],
        h1: 'JavaScript Quizzes & ES6+ Programming Practice',
        h2s: [
            'Key JavaScript Concepts You Will Practice',
            'Live JavaScript Quiz Sessions',
            'Interactive JavaScript Coding & Typing Games',
            'Related Full-Stack Technology Tracks'
        ],
        h3s: [
            'Scope, Closures & Lexical Environments',
            'Asynchronous JavaScript, Promises & Event Loop',
            'Arrays, Objects, Type Coercion & ES6+ Syntax'
        ],
        introContent: 'Evaluate and refine your core scripting expertise with Hangbug JavaScript quizzes and browser-based coding games. Work through session-calibrated questions on variable scoping, lexical closures, Promise resolution, microtask queues, and modern ES6+ syntax.',
        imageAlt: 'JavaScript ES6+ programming quiz and code output predictor icon on Hangbug',
        internalLinks: [
            { label: 'JavaScript Fundamentals Guide', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'Play JS Output Predictor', to: '/games/output-predictor?tech=javascript' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    react: {
        id: 'react',
        slug: 'react',
        name: 'React.js',
        categoryLabel: 'Frontend Development',
        categoryMatcher: ['React.js', 'React'],
        path: '/technologies/react',
        title: 'Interactive React.js Quizzes: Free Practice & Certificates',
        description: 'Practice React.js with interactive quizzes and coding games covering useState, useEffect, custom hooks, component lifecycle, props, and rendering optimization.',
        primaryKeyword: 'React.js quizzes',
        secondaryKeywords: [
            'React hooks quiz',
            'React developer practice test',
            'JSX and Virtual DOM quiz',
            'frontend React coding challenges',
            'React state management assessment'
        ],
        h1: 'React.js Quizzes & Modern Component Practice',
        h2s: [
            'React.js Skills & Patterns Covered',
            'Live React.js Quiz Sessions',
            'Interactive React Coding & Syntax Games',
            'Related Frontend & JavaScript Tracks'
        ],
        h3s: [
            'JSX, Props & Component Composition',
            'State Management With useState, useEffect & useMemo',
            'Concurrent Rendering & Performance Optimization'
        ],
        introContent: 'Test your practical knowledge of component-driven user interfaces with Hangbug React.js quizzes and interactive code challenges. Practice identifying hook dependency pitfalls, tracing component re-renders, managing state immutably, and writing clean JSX.',
        imageAlt: 'React.js component hooks and Virtual DOM quiz emblem on Hangbug',
        internalLinks: [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'Play React Code Puzzle', to: '/games/code-puzzle?tech=react' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    php: {
        id: 'php',
        slug: 'php',
        name: 'PHP',
        categoryLabel: 'Backend Development',
        categoryMatcher: ['PHP', 'PHP, XML JSON, Laravel, MySQL, JavaScript'],
        path: '/technologies/php',
        title: 'Interactive PHP Quizzes: Free Practice & Certificates',
        description: 'Practice server-side PHP programming with interactive quizzes and coding games covering arrays, OOP, superglobals, form handling, and PDO database security.',
        primaryKeyword: 'PHP quizzes',
        secondaryKeywords: [
            'PHP programming practice test',
            'server-side PHP coding quiz',
            'PHP OOP and arrays assessment',
            'backend web development quiz',
            'PHP debugging challenges'
        ],
        h1: 'PHP Quizzes & Server-Side Programming Practice',
        h2s: [
            'Core Backend PHP Topics Covered',
            'Live PHP Quiz Sessions & Assessments',
            'Interactive PHP Debugging & Coding Games',
            'Related Backend & Database Tracks'
        ],
        h3s: [
            'PHP Syntax, Types, Arrays & Superglobals',
            'Object-Oriented PHP, Namespaces & Interfaces',
            'Secure Request Handling, Sessions & PDO'
        ],
        introContent: 'Sharpen your backend web development skills with Hangbug PHP quizzes and interactive debugging challenges. Practice core language syntax, associative array manipulation, session management, object-oriented PHP patterns, and secure database querying.',
        imageAlt: 'PHP backend server-side scripting quiz and coding challenge icon on Hangbug',
        internalLinks: [
            { label: 'PHP Programming Guide', to: '/blog/php-programming-beginners-guide' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Play PHP Find the Bug Game', to: '/games/find-the-bug?tech=php' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    laravel: {
        id: 'laravel',
        slug: 'laravel',
        name: 'Laravel',
        categoryLabel: 'Backend Development',
        categoryMatcher: ['Laravel', 'PHP, XML JSON, Laravel, MySQL, JavaScript'],
        path: '/technologies/laravel',
        title: 'Interactive Laravel Quizzes: Free Practice & Certificates',
        description: 'Test your Laravel framework skills with interactive practice covering MVC routing, middleware, Eloquent ORM relationships, Blade templates, and Artisan CLI.',
        primaryKeyword: 'Laravel quizzes',
        secondaryKeywords: [
            'Laravel MVC practice test',
            'Eloquent ORM quiz questions',
            'PHP Laravel framework coding challenges',
            'Laravel routing and middleware quiz',
            'backend Laravel skill practice'
        ],
        h1: 'Laravel Quizzes & PHP MVC Framework Practice',
        h2s: [
            'Laravel Architecture Topics You Will Practice',
            'Available Laravel Quiz Sessions & Combined Tracks',
            'Interactive Laravel Coding & Logic Games',
            'Related PHP & Database Practice Tracks'
        ],
        h3s: [
            'Routing, Controllers & Middleware Pipelines',
            'Eloquent ORM Models, Migrations & Relationships',
            'Blade Templating, Validation & Service Container'
        ],
        introContent: 'Build confidence with modern PHP application architecture through Hangbug Laravel practice and interactive coding games. Explore routing conventions, controller validation, Eloquent ORM queries, database migrations, and Blade component structuring.',
        imageAlt: 'Laravel MVC framework and Eloquent ORM quiz badge on Hangbug',
        internalLinks: [
            { label: 'Laravel MVC Guide', to: '/blog/laravel-basics-mvc-architecture' },
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'Play Laravel Code Puzzle', to: '/games/code-puzzle?tech=laravel' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Coding Games Hub', to: '/games' }
        ]
    },

    mysql: {
        id: 'mysql',
        slug: 'mysql',
        name: 'MySQL',
        categoryLabel: 'Database Engineering',
        categoryMatcher: ['MySQL', 'PHP, XML JSON, Laravel, MySQL, JavaScript'],
        path: '/technologies/mysql',
        title: 'MySQL & SQL Quiz: Free Interactive Practice & Certificate',
        description: 'Practice MySQL and SQL online with free interactive quizzes and live JOIN, SELECT & indexing challenges. Get instant feedback and earn a Hangbug certificate.',
        primaryKeyword: 'MySQL quizzes',
        secondaryKeywords: [
            'SQL query practice online',
            'relational database quiz',
            'MySQL joins and indexing test',
            'interactive SQL coding challenge',
            'database normalization quiz'
        ],
        h1: 'MySQL Quizzes & Relational SQL Query Practice',
        h2s: [
            'Relational Database & SQL Topics Covered',
            'Available Database Quiz Sessions',
            'Interactive MySQL & SQL Query Games',
            'Related Backend & NoSQL Database Tracks'
        ],
        h3s: [
            'SELECT Filtering, Sorting & Aggregations',
            'INNER, LEFT & Multi-Table JOIN Queries',
            'Primary Keys, Foreign Keys & Index Optimization'
        ],
        introContent: 'Practice writing and analyzing relational database queries with Hangbug MySQL quizzes and the interactive SQL Challenge game. Test your grasp of table schemas, relational joins, aggregate functions, constraints, and query execution order.',
        imageAlt: 'MySQL relational database and SQL query challenge icon on Hangbug',
        internalLinks: [
            { label: 'Play Interactive SQL Challenge', to: '/games/sql-challenge?tech=mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    mongodb: {
        id: 'mongodb',
        slug: 'mongodb',
        name: 'MongoDB',
        categoryLabel: 'Database Engineering',
        categoryMatcher: ['MongoDB', 'Mongo DB'],
        path: '/technologies/mongodb',
        title: 'MongoDB Quiz: Free Interactive NoSQL Practice & Certificate',
        description: 'Take free interactive MongoDB & NoSQL quizzes covering CRUD queries, BSON schemas, indexes & aggregation pipelines. Track scores and earn a certificate.',
        primaryKeyword: 'MongoDB quizzes',
        secondaryKeywords: [
            'NoSQL database practice test',
            'MongoDB CRUD and aggregation quiz',
            'document database coding challenges',
            'MongoDB query operators practice',
            'full stack NoSQL skill practice'
        ],
        h1: 'MongoDB Quizzes & NoSQL Document Database Practice',
        h2s: [
            'NoSQL & MongoDB Concepts You Will Practice',
            'Live MongoDB Quiz Sessions',
            'Interactive MongoDB Coding & Query Games',
            'Related Database & Backend Tracks'
        ],
        h3s: [
            'BSON Document Modeling & Schema Design',
            'CRUD Operations & Query Comparison Operators',
            'Aggregation Pipelines ($match, $group, $project) & Indexes'
        ],
        introContent: 'Explore document-oriented data modeling and NoSQL query patterns with Hangbug MongoDB practice and interactive coding games. Sharpen your understanding of BSON document structures, filter operators, update modifiers, and multi-stage aggregation pipelines.',
        imageAlt: 'MongoDB NoSQL document database and aggregation pipeline badge on Hangbug',
        internalLinks: [
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'Play MongoDB Coding Games', to: '/games?tech=mongodb' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    flutter: {
        id: 'flutter',
        slug: 'flutter',
        name: 'Flutter',
        categoryLabel: 'Mobile Development',
        categoryMatcher: ['Flutter'],
        path: '/technologies/flutter',
        title: 'Interactive Flutter Quizzes: Free Practice & Certificates',
        description: 'Practice cross-platform mobile development with Hangbug Flutter quizzes and coding games covering StatelessWidget, StatefulWidget, layout trees, and navigation.',
        primaryKeyword: 'Flutter quizzes',
        secondaryKeywords: [
            'Flutter widget tree practice',
            'cross-platform mobile development quiz',
            'Flutter state management challenges',
            'Flutter and Dart coding games',
            'mobile app developer practice'
        ],
        h1: 'Flutter Quizzes & Cross-Platform Mobile UI Practice',
        h2s: [
            'Core Flutter Topics Covered in Practice',
            'Flutter Quiz & Interactive Practice Status',
            'Interactive Flutter Coding & Syntax Games',
            'Related Mobile & Programming Tracks'
        ],
        h3s: [
            'Stateless vs. Stateful Widget Lifecycles',
            'Declarative UI Layouts (Row, Column, Stack & Flex)',
            'Navigation, Routing & Reactive State Updates'
        ],
        introContent: 'Practice building declarative, cross-platform user interfaces with Hangbug Flutter coding challenges and quiz tracks. Test your understanding of widget composition, build contexts, layout constraints, state lifecycle methods, and asynchronous UI rendering.',
        imageAlt: 'Flutter cross-platform mobile widget tree practice icon on Hangbug',
        internalLinks: [
            { label: 'Flutter & Dart App Guide', to: '/blog/flutter-dart-mobile-app-development' },
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'Play Flutter Code Puzzle', to: '/games/code-puzzle?tech=flutter' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Coding Games Hub', to: '/games' }
        ]
    },

    dart: {
        id: 'dart',
        slug: 'dart',
        name: 'Dart',
        categoryLabel: 'Mobile & Language Development',
        categoryMatcher: ['Dart'],
        path: '/technologies/dart',
        title: 'Interactive Dart Quizzes: Free Practice & Certificates',
        description: 'Sharpen your Dart programming skills with interactive coding games and practice covering sound null safety, Futures, Streams, classes, mixins, and collections.',
        primaryKeyword: 'Dart quizzes',
        secondaryKeywords: [
            'Dart programming language practice',
            'Dart null safety and async quiz',
            'Dart OOP and mixins challenges',
            'Dart coding games for Flutter developers',
            'learn Dart syntax online'
        ],
        h1: 'Dart Quizzes & Sound Null-Safe Programming Practice',
        h2s: [
            'Essential Dart Language Features Covered',
            'Dart Quiz & Interactive Challenge Status',
            'Interactive Dart Coding & Typing Games',
            'Related Mobile & Core Programming Tracks'
        ],
        h3s: [
            'Sound Null Safety, Late Variables & Type Inference',
            'Asynchronous Programming With Futures & Streams',
            'Classes, Constructors, Mixins & Typed Collections'
        ],
        introContent: 'Build fluency in the client-optimized language powering Flutter with Hangbug Dart practice and interactive coding games. Work through real Dart snippets involving null-aware operators, Future and Stream pipelines, object-oriented mixins, and collection transformations.',
        imageAlt: 'Dart programming language and null-safe async coding badge on Hangbug',
        internalLinks: [
            { label: 'Flutter & Dart App Guide', to: '/blog/flutter-dart-mobile-app-development' },
            { label: 'Flutter Quizzes', to: '/technologies/flutter' },
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Play Dart Output Predictor', to: '/games/output-predictor?tech=dart' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    python: {
        id: 'python',
        slug: 'python',
        name: 'Python',
        categoryLabel: 'Backend & General Programming',
        categoryMatcher: ['Python'],
        path: '/technologies/python',
        title: 'Interactive Python Quizzes: Free Practice & Certificates',
        description: 'Test your Python programming skills with multi-session quizzes and interactive coding games covering lists, dictionaries, generators, OOP, and Pythonic logic.',
        primaryKeyword: 'Python quizzes',
        secondaryKeywords: [
            'Python coding practice online',
            'Python data structures quiz',
            'Python generators and OOP test',
            'interactive Python debugging games',
            'Python skill assessment certificate'
        ],
        h1: 'Python Quizzes & Interactive Programming Practice',
        h2s: [
            'Core Python Topics Covered in Practice',
            'Live Python Quiz Sessions',
            'Interactive Python Coding, Debugging & Typing Games',
            'Related Backend & Fundamentals Tracks'
        ],
        h3s: [
            'Python Data Structures (Lists, Tuples, Sets & Dicts)',
            'Functions, List Comprehensions, Generators & Decorators',
            'Object-Oriented Python, Concurrency & Runtime Internals'
        ],
        introContent: 'Master clean, Pythonic problem-solving with Hangbug Python quizzes and interactive coding challenges. Practice multi-session assessments covering mutable vs. immutable data types, generator functions, list comprehensions, object-oriented design, and execution behavior.',
        imageAlt: 'Python programming quiz and algorithm practice emblem on Hangbug',
        internalLinks: [
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'Play Python Find the Bug', to: '/games/find-the-bug?tech=python' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    'programming-fundamentals': {
        id: 'programming-fundamentals',
        slug: 'programming-fundamentals',
        name: 'Programming Fundamentals',
        categoryLabel: 'Computer Science Foundations',
        categoryMatcher: ['Programming Fundamentals', 'Programming Logic', 'OOP', 'DSA'],
        path: '/technologies/programming-fundamentals',
        title: 'Interactive Fundamentals Quiz: Free Practice & Certificates',
        description: 'Build strong computer science foundations with interactive practice in programming logic, Object-Oriented Programming (OOP), and Data Structures & Algorithms.',
        primaryKeyword: 'programming fundamentals quiz',
        secondaryKeywords: [
            'coding logic and algorithms practice',
            'object-oriented programming quiz',
            'data structures and algorithms challenges',
            'beginner programming practice online',
            'computer science fundamentals test'
        ],
        h1: 'Programming Fundamentals: Logic, OOP & Algorithms Practice',
        h2s: [
            'Three Pillars of Programming Fundamentals on Hangbug',
            'Core Computer Science Concepts You Will Practice',
            'Interactive Logic, OOP & Algorithm Coding Games',
            'Apply Your Fundamentals to Language Tracks'
        ],
        h3s: [
            'Programming Logic, Booleans & Control Flow',
            'Object-Oriented Programming (Encapsulation, Inheritance & Polymorphism)',
            'Data Structures, Searching, Sorting & Big-O Complexity'
        ],
        introContent: 'Every great software engineer relies on language-agnostic problem-solving skills. Hangbug’s Programming Fundamentals track combines Programming Logic, Object-Oriented Programming (OOP), and Data Structures & Algorithms (DSA) into interactive browser challenges that sharpen how you trace code and design solutions.',
        imageAlt: 'Programming fundamentals icon representing algorithmic logic, OOP, and data structures on Hangbug',
        internalLinks: [
            { label: 'Play Logic Builder Game', to: '/games/logic-builder?tech=programming-logic' },
            { label: 'Play Coding Memory Match', to: '/games/memory-match?tech=oop' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    games: {
        id: 'games',
        path: '/games',
        title: 'Interactive Coding & Typing Games: Free Practice | Hangbug',
        description: 'Play interactive coding and typing games on Hangbug to build coding logic, debug code, predict output, practice SQL, and improve developer typing speed.',
        primaryKeyword: 'coding games',
        secondaryKeywords: [
            'programming games for developers',
            'developer typing speed games',
            'interactive debugging games online',
            'SQL query game',
            'code puzzle and syntax typing practice'
        ],
        h1: 'Interactive Coding & Typing Games for Developers',
        h2s: [
            'Sharpen Logic & Developer Keyboard Speed',
            'Choose Your Technology Track',
            'Browse Interactive Coding & Typing Challenges',
            'Why Practice Programming Through Interactive Games'
        ],
        h3s: [
            'Algorithmic Code Puzzles & Bug Detection',
            'Interactive SQL & C# Specialty Challenges',
            'Real-Time Developer WPM & Syntax Typing Drills'
        ],
        introContent: 'Turn daily programming practice into an engaging arcade challenge. Hangbug’s Games Hub features browser-based coding games and developer typing drills across 24 technology tracks—helping you spot syntax bugs faster, trace program output accurately, and build muscle memory for brackets, operators, and keywords.',
        imageAlt: 'Hangbug Arcade coding games and developer typing challenge showcase banner',
        internalLinks: [
            { label: 'Code Puzzle Game', to: '/games/code-puzzle' },
            { label: 'Find the Bug Game', to: '/games/find-the-bug' },
            { label: 'Output Predictor Game', to: '/games/output-predictor' },
            { label: 'Code Scramble Game', to: '/games/code-scramble' },
            { label: 'Missing Code Game', to: '/games/missing-code' },
            { label: 'Logic Builder Game', to: '/games/logic-builder' },
            { label: 'SQL Challenge Game', to: '/games/sql-challenge' },
            { label: 'Coding Memory Match', to: '/games/memory-match' },
            { label: 'Speed Typing Game', to: '/games/speed-typing' },
            { label: 'Code Typing Game', to: '/games/code-typing' },
            { label: '60-Second Sprint', to: '/games/sixty-second-challenge' },
            { label: 'Error-Free Typing', to: '/games/error-free-typing' },
            { label: 'Syntax Typing Drill', to: '/games/syntax-typing' },
            { label: 'Word Rain Arcade', to: '/games/word-rain' },
            { label: 'C# OOP Challenge', to: '/games/csharp-oop-challenge' },
            { label: 'C# Collections Challenge', to: '/games/csharp-collections-challenge' },
            { label: 'C# LINQ Challenge', to: '/games/csharp-linq-challenge' },
            { label: 'C# Exception Handling', to: '/games/csharp-exception-handling' },
            { label: 'Complete the Code', to: '/games/complete-the-code' },
            { label: 'C# Quiz Challenge', to: '/games/csharp-quiz-challenge' },
            { label: 'Explore Technology Quizzes', to: '/technologies' },
            { label: 'Global Leaderboard', to: '/leaderboard' }
        ]
    },

    certificateInfo: {
        id: 'certificateInfo',
        path: '/certificate/view',
        title: 'Earn Free Interactive Quiz Certificates Online | Hangbug',
        description: 'Learn how to earn, view, and verify Hangbug programming completion certificates. Score 80% or higher on technology quizzes to unlock shareable QR credentials.',
        primaryKeyword: 'programming certificates',
        secondaryKeywords: [
            'coding quiz certificate of completion',
            'verify developer skill certificate',
            'online programming assessment credential',
            'shareable coding certificate QR code',
            'Hangbug certificate verification'
        ],
        h1: 'Hangbug Programming Certificates & Credential Verification',
        h2s: [
            'Sample & Verified Certificate of Completion',
            'How to Earn a Hangbug Certificate of Completion',
            'Online Certificate ID & QR Verification',
            'Important Transparency Note on Certificate Scope'
        ],
        h3s: [
            'Complete a Technology Quiz With 80% or Higher',
            'Unique Verification ID & Instant Lookup',
            'Non-Accredited Platform Skill Assessment Credential'
        ],
        introContent: 'Hangbug awards digital Certificates of Completion to learners who pass technology quiz assessments with a score of 80% or higher. Each certificate includes your score percentage, completion date, and a unique verification ID so peers and hiring managers can confirm your quiz performance online. Note: Hangbug certificates represent platform-based quiz completion and self-assessment milestones; they are not accredited academic degrees or government-accredited certifications.',
        imageAlt: 'Official Hangbug Certificate of Completion preview with QR verification code and score details',
        internalLinks: [
            { label: 'Browse Technology Quizzes', to: '/technologies' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'Practice Coding Games', to: '/games' },
            { label: 'About Hangbug', to: '/about' }
        ]
    },

    about: {
        id: 'about',
        path: '/about',
        title: 'About Hangbug: Free Interactive Quiz Practice & Certificates',
        description: 'HANGBUG is a programming quiz and coding practice platform for developers, students, and tech enthusiasts to test skills and earn certificates.',
        primaryKeyword: 'interactive coding quiz platform',
        secondaryKeywords: [
            'about Hangbug developer platform',
            'online programming practice platform',
            'software engineering self-assessment tool',
            'coding quiz and game learning platform'
        ],
        h1: 'About Hangbug: Interactive Coding Quizzes, Games & Skill Practice',
        h2s: [
            'Core Platform Pillars',
            'Our Mission for Developer Self-Assessment',
            'What You Can Practice on Hangbug'
        ],
        h3s: [
            'Comprehensive Stack Coverage',
            'Verifiable Completion Certificates',
            'Session-Based Progression & Coding Games'
        ],
        introContent: OFFICIAL_BRAND_DESCRIPTION,
        imageAlt: 'Hangbug developer skill verification and coding quiz platform brand emblem',
        internalLinks: [
            { label: 'Explore Technology Quizzes', to: '/technologies' },
            { label: 'Play Coding & Typing Games', to: '/games' },
            { label: 'Editorial Guidelines', to: '/editorial-guidelines' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' },
            { label: 'Global Leaderboard', to: '/leaderboard' },
            { label: 'Contact Support', to: '/contact' }
        ]
    },

    editorialGuidelines: {
        id: 'editorialGuidelines',
        path: '/editorial-guidelines',
        title: 'Editorial Guidelines & Content Review Policy | Hangbug',
        description: 'How Hangbug authors, reviews, updates, and cites official technical documentation for programming tutorials, technology quizzes, and coding challenges.',
        primaryKeyword: 'Hangbug editorial guidelines',
        secondaryKeywords: [
            'programming tutorial review standards',
            'technical accuracy policy',
            'official documentation citations',
            'educational content transparency'
        ],
        h1: 'Hangbug Editorial Guidelines & Educational Content Standards',
        h2s: [
            'Authorship & Honest Attribution',
            'Technical Accuracy & Content Review',
            'Official Documentation & External Citations',
            'Corrections, Feedback & Contact'
        ],
        h3s: [
            'Hangbug Editorial Team Attribution',
            'Code Verification & Updated Dates',
            'Primary Official Documentation Sources',
            'Transparent Quiz & Certificate Scope'
        ],
        introContent: OFFICIAL_BRAND_DESCRIPTION,
        imageAlt: 'Hangbug editorial guidelines and technical review standards emblem',
        internalLinks: [
            { label: 'About Hangbug', to: '/about' },
            { label: 'Developer Tutorials & Topic Hubs', to: '/blog' },
            { label: 'Browse Technology Quizzes', to: '/technologies' },
            { label: 'Privacy Policy', to: '/privacy-policy' },
            { label: 'Contact Support', to: '/contact' }
        ]
    },

    contact: {
        id: 'contact',
        path: '/contact',
        title: 'Contact Hangbug: Quiz Practice & Certificate Support',
        description: 'Get in touch with the Hangbug team for questions regarding technology quizzes, score-based certificates, coding games, or technical support.',
        faqs: [
            {
                question: 'How do Hangbug score-based certificates work?',
                answer: 'When certificates are enabled, completing a quiz session with a score at or above the configured passing threshold (80% by default) makes you eligible for a downloadable certificate containing a unique verification ID and public lookup link.'
            },
            {
                question: 'Can I retake quizzes or resume saved progress later?',
                answer: 'Yes. You can save an in-progress quiz attempt and resume it later on web or Android, and you can retake completed sessions anytime to sharpen your accuracy and leaderboard standing.'
            },
            {
                question: 'How do I report a question error or request account deletion?',
                answer: 'To flag a question, send us the technology name, session number, and a brief note describing the issue via the contact form or support@hangbug.com. For account removal, visit the Account Deletion page or Privacy Policy.'
            }
        ],
        primaryKeyword: 'contact Hangbug support',
        secondaryKeywords: [
            'Hangbug help and customer support',
            'coding quiz feedback and bug report',
            'certificate verification assistance',
            'developer platform inquiries'
        ],
        h1: 'Get in Touch with the Hangbug Support Team',
        h2s: [
            'Direct Support Channels',
            'Send Us a Message',
            'Quick Links & Platform Help'
        ],
        h3s: [
            'Frequently Asked Questions',
            'How Completion Certificates Work',
            'Retaking Quiz Sessions & Saving Progress'
        ],
        introContent: 'Have a question about a quiz question, need help verifying a completion certificate, or want to report a technical issue? Reach out to the Hangbug team using the contact form or direct support email below, or explore our quick answers to common platform questions.',
        imageAlt: 'Hangbug customer support and developer inquiry contact illustration',
        internalLinks: [
            { label: 'Browse Technology Quizzes', to: '/technologies' },
            { label: 'Play Coding Games', to: '/games' },
            { label: 'Verify a Certificate', to: '/certificate/view', rel: 'nofollow' },
            { label: 'About Hangbug', to: '/about' },
            { label: 'Privacy Policy', to: '/privacy-policy' }
        ]
    },

    leaderboard: {
        id: 'leaderboard',
        path: '/leaderboard',
        title: 'Quiz Leaderboard: Free Practice & Certificates | Hangbug',
        description: 'See top ranked software engineers and learners worldwide. Track XP, accuracy, quiz streaks, and score-based certificates on Hangbug.',
        primaryKeyword: 'developer leaderboard',
        secondaryKeywords: [
            'coding quiz rankings',
            'programming leaderboard',
            'top software developers Hangbug',
            'quiz accuracy scores'
        ],
        h1: 'Global Developer Rankings & Top Quiz Performers',
        h2s: [
            'How Developer Rankings Are Calculated',
            'Scoring Criteria, Accuracy & Speed Multipliers',
            'Weekly & All-Time Developer Standings',
            'Climbing the Leaderboard Through Consistent Practice'
        ],
        h3s: [
            'Quiz Accuracy & Verified Session Completions',
            'Streak Retention & Active Engagement Points',
            'Fair Play & Duplicate Submission Prevention'
        ],
        introContent: 'The Hangbug Leaderboard recognizes top engineering talent worldwide based on quiz accuracy, consecutive practice streaks, and verified technical mastery across frontend, backend, mobile, and database development tracks.',
        imageAlt: 'Hangbug global developer leaderboard rankings and trophy achievements',
        internalLinks: [
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'Code Puzzle', to: '/games/code-puzzle' },
            { label: 'Developer Blog', to: '/blog' },
            { label: 'Verify Certificate', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    privacyPolicy: {
        id: 'privacyPolicy',
        path: '/privacy-policy',
        title: 'Privacy Policy — Hangbug Data Protection & Cookie Policy',
        description: 'Understand how Hangbug collects, utilizes, stores, and protects user data, authentication credentials, and advertising cookie disclosures.',
        primaryKeyword: 'Hangbug privacy policy',
        secondaryKeywords: [
            'data protection policy',
            'cookie policy Hangbug',
            'user data deletion rights',
            'Google Identity Services privacy'
        ],
        h1: 'Hangbug Privacy Policy & Personal Data Protection',
        h2s: [
            'Data Collection & Transparent Processing',
            'Authentication Security & Google Sign-In',
            'Cookies, Local Storage & Advertising Compliance',
            'Your Rights: Access, Export & Permanent Account Deletion'
        ],
        h3s: [
            'Personal Information Collected (Email, Display Name, Quiz Scores)',
            'Session Tokens & Anti-Tampering Cookies',
            'Google Identity Services Privacy Assurances',
            'Self-Service Account Deletion within 24 Hours'
        ],
        introContent: 'Hangbug is dedicated to safeguarding your personal data and respecting your privacy rights. This policy transparently explains what data we collect, why we collect it, how your session information is stored, and the strict controls you have over your account information.',
        imageAlt: 'Hangbug data protection and user privacy policy document emblem',
        internalLinks: [
            { label: 'Terms of Service', to: '/terms' },
            { label: 'Delete Account', to: '/delete-account', rel: 'nofollow' },
            { label: 'About Hangbug', to: '/about' },
            { label: 'Contact Support', to: '/contact' }
        ]
    },

    terms: {
        id: 'terms',
        path: '/terms',
        title: 'Terms of Service — Hangbug Platform Terms & Conditions',
        description: 'Review the Hangbug Terms of Service governing platform usage, score-based certificate verification, intellectual property, and community guidelines.',
        primaryKeyword: 'Hangbug terms of service',
        secondaryKeywords: [
            'platform terms and conditions',
            'coding quiz fair play rules',
            'certificate verification terms',
            'Hangbug user agreement'
        ],
        h1: 'Hangbug Platform Terms and Conditions of Service',
        h2s: [
            'Acceptable Use & Academic Integrity',
            'Digital Developer Certificate Authenticity & Verification',
            'Account Security & Authenticated Access',
            'Intellectual Property & Platform Guidelines'
        ],
        h3s: [
            'Fair Assessment Practices & Ban on Automated Solvers',
            'Verifiable Certificate Issuance & LinkedIn Sharing Standards',
            'User Responsibilities for Profile Security',
            'Open Access Learning Philosophy'
        ],
        introContent: 'These Terms of Service govern your access to and use of Hangbug, including our technology quizzes, coding mini-games, leaderboard scoring, and digital developer certificates. By accessing Hangbug, you agree to comply with these terms.',
        imageAlt: 'Hangbug terms of service and platform guidelines document emblem',
        internalLinks: [
            { label: 'Privacy Policy', to: '/privacy-policy' },
            { label: 'Verify Certificates', to: '/certificate/view', rel: 'nofollow' },
            { label: 'About Hangbug', to: '/about' },
            { label: 'Contact Support', to: '/contact' }
        ]
    },

    resources: {
        id: 'blog',
        path: '/blog',
        title: 'Coding Tutorials & Free Interactive Quiz Practice | Hangbug',
        description: 'Learn coding step-by-step with practical tutorials, free interactive practice quizzes, and score-based certificates across web, backend, and mobile.',
        primaryKeyword: 'programming learning resources',
        secondaryKeywords: [
            'coding practice study guides',
            'web development learning roadmap',
            'how to prepare for coding quizzes',
            'frontend and backend practice guide',
            'developer skill building resources'
        ],
        h1: 'Learn Programming Step by Step — Tutorials & Coding Guides',
        h2s: [
            'Structured Programming Study Roadmaps',
            'How to Combine Coding Quizzes With Interactive Games',
            'Practice Guides by Technology Domain',
            'Understanding Hangbug Completion Certificates'
        ],
        h3s: [
            'Frontend Web Development Path (HTML, CSS, JavaScript & React.js)',
            'Backend & Database Engineering Path (PHP, Laravel, Python, MySQL & MongoDB)',
            'Mobile & Computer Science Foundations (Flutter, Dart & Programming Fundamentals)'
        ],
        introContent: 'Welcome to the Hangbug Learning Resources hub. Use these structured study roadmaps and practice guides to organize your coding review, pair conceptual quizzes with hands-on debugging games, and systematically strengthen your software engineering fundamentals.',
        imageAlt: 'Hangbug developer learning resources and structured coding study roadmap banner',
        internalLinks: [
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'Flutter Quizzes', to: '/technologies/flutter' },
            { label: 'Dart Quizzes', to: '/technologies/dart' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'HTML Tutorial for Beginners', to: '/blog/html-tutorial-for-beginners' },
            { label: 'CSS Basics Guide', to: '/blog/css-basics-beginners-guide' },
            { label: 'JavaScript Fundamentals Guide', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'PHP Programming Guide', to: '/blog/php-programming-beginners-guide' },
            { label: 'Laravel MVC Architecture Guide', to: '/blog/laravel-basics-mvc-architecture' },
            { label: 'Flutter & Dart Mobile Guide', to: '/blog/flutter-dart-mobile-app-development' },
            { label: 'Coding & Typing Games', to: '/games' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    typescript: {
        id: 'typescript',
        slug: 'typescript',
        name: 'TypeScript',
        categoryLabel: 'Frontend & Full-Stack Development',
        categoryMatcher: ['TypeScript'],
        path: '/technologies/typescript',
        title: 'Interactive TypeScript Quizzes: Free Practice & Certificates',
        description: 'Practice TypeScript static typing, interfaces, type narrowing, generics, utility types, and strict compiler checks with interactive Hangbug quizzes.',
        primaryKeyword: 'TypeScript quizzes',
        secondaryKeywords: [
            'TypeScript generics quiz',
            'TypeScript interview questions',
            'interfaces vs type aliases test',
            'TypeScript utility types practice',
            'strict TypeScript skill assessment'
        ],
        h1: 'TypeScript Quizzes & Static Type-System Practice',
        h2s: [
            'Core TypeScript Topics Covered in Practice',
            'Live TypeScript Quiz Sessions & Assessments',
            'Interactive TypeScript Coding & Typing Games',
            'Related JavaScript & Frontend Tracks'
        ],
        h3s: [
            'Interfaces, Unions, Narrowing & Unknown vs. Any',
            'Generics, Constraints & Built-In Utility Types',
            'Conditional Types, satisfies & Mapped Types'
        ],
        introContent: 'Master compile-time safety for modern web applications with Hangbug TypeScript quizzes. Work through session-based questions covering structural typing, discriminated unions, generic constraints, mapped types, and strict compiler flags.',
        imageAlt: 'TypeScript static type checking and generics quiz emblem on Hangbug',
        internalLinks: [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Next.js Quizzes', to: '/technologies/nextjs' },
            { label: 'Angular Quizzes', to: '/technologies/angular' },
            { label: 'JavaScript Fundamentals Guide', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    nextjs: {
        id: 'nextjs',
        slug: 'nextjs',
        name: 'Next.js',
        categoryLabel: 'Full-Stack React Framework',
        categoryMatcher: ['Next.js', 'NextJS'],
        path: '/technologies/nextjs',
        title: 'Interactive Next.js Quizzes: Free Practice & Certificates',
        description: 'Test your Next.js expertise across App Router layouts, React Server Components, Server Actions, caching, middleware, and production SEO optimization.',
        primaryKeyword: 'Next.js quizzes',
        secondaryKeywords: [
            'Next.js App Router quiz',
            'React Server Components practice test',
            'Next.js SSR and caching quiz',
            'Next.js interview questions',
            'full stack React framework test'
        ],
        h1: 'Next.js Quizzes & Full-Stack App Router Practice',
        h2s: [
            'Next.js Architecture Topics Covered',
            'Live Next.js Quiz Sessions & Assessments',
            'Interactive React & Full-Stack Coding Games',
            'Related Frontend & JavaScript Tracks'
        ],
        h3s: [
            'App Router Segments, Layouts & Metadata API',
            'Server vs. Client Components, Suspense & Actions',
            'Middleware, Revalidation, Fonts & Dynamic Sitemaps'
        ],
        introContent: 'Build mastery over modern full-stack React applications with Hangbug Next.js quizzes. Practice routing conventions, Server and Client boundary design, caching semantics, route handlers, and SEO rendering strategies.',
        imageAlt: 'Next.js App Router and Server Components quiz badge on Hangbug',
        internalLinks: [
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'TypeScript Quizzes', to: '/technologies/typescript' },
            { label: 'Tailwind CSS Quizzes', to: '/technologies/tailwindcss' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    docker: {
        id: 'docker',
        slug: 'docker',
        name: 'Docker',
        categoryLabel: 'DevOps & Cloud Containers',
        categoryMatcher: ['Docker'],
        path: '/technologies/docker',
        title: 'Interactive Docker Quizzes: Free Practice & Certificates',
        description: 'Practice Docker containers, Dockerfiles, persistent volumes, bridge networking, Docker Compose, multi-stage builds, and container security on Hangbug.',
        primaryKeyword: 'Docker quizzes',
        secondaryKeywords: [
            'Dockerfile practice test',
            'Docker Compose quiz questions',
            'container networking and volumes quiz',
            'multi-stage Docker build test',
            'DevOps container skill assessment'
        ],
        h1: 'Docker Quizzes & Container Engineering Practice',
        h2s: [
            'Docker & Container Skills Covered',
            'Live Docker Quiz Sessions & Assessments',
            'Interactive DevOps & CLI Typing Games',
            'Related DevOps & Backend Tracks'
        ],
        h3s: [
            'Images, Containers, Ports & Dockerfile Instructions',
            'Volumes, Bind Mounts & Docker Compose Stacks',
            'Layer Caching, Multi-Stage Builds & Non-Root Security'
        ],
        introContent: 'Sharpen your containerization and deployment workflow with Hangbug Docker quizzes. Test practical knowledge of image layering, container isolation, Compose service healthchecks, BuildKit secrets, and lean production images.',
        imageAlt: 'Docker containers and multi-stage build quiz emblem on Hangbug',
        internalLinks: [
            { label: 'Git Quizzes', to: '/technologies/git' },
            { label: 'GitHub Quizzes', to: '/technologies/github' },
            { label: 'SQL Quizzes', to: '/technologies/sql' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    sql: {
        id: 'sql',
        slug: 'sql',
        name: 'SQL',
        categoryLabel: 'Database Engineering',
        categoryMatcher: ['SQL'],
        path: '/technologies/sql',
        title: 'Interactive SQL Quizzes: Free Practice & Certificates',
        description: 'Master ANSI SQL queries with interactive quizzes covering SELECT execution order, JOINs, GROUP BY, ACID transactions, CTEs, window functions, and indexes.',
        primaryKeyword: 'SQL quizzes',
        secondaryKeywords: [
            'SQL joins and aggregations quiz',
            'window functions and CTE practice test',
            'SQL indexing and EXPLAIN quiz',
            'relational database query practice',
            'SQL interview assessment'
        ],
        h1: 'SQL Quizzes & Relational Query Optimization Practice',
        h2s: [
            'Core SQL Query Topics Covered',
            'Live SQL Quiz Sessions & Assessments',
            'Interactive SQL Challenge & Coding Games',
            'Related Database & Backend Tracks'
        ],
        h3s: [
            'Logical Execution Order, NULLs & JOIN Semantics',
            'GROUP BY, HAVING, Subqueries & ACID Guarantees',
            'Window Functions, CTEs, SARGable Queries & Indexes'
        ],
        introContent: 'Strengthen your relational querying intuition with Hangbug SQL quizzes and interactive database challenges. Practice NULL-safe filtering, multi-table JOIN edge cases, window rankings, and composite B-Tree index tuning.',
        imageAlt: 'SQL queries, joins, and window functions quiz icon on Hangbug',
        internalLinks: [
            { label: 'Play Interactive SQL Challenge', to: '/games/sql-challenge?tech=sql' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'Django Quizzes', to: '/technologies/django' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    tailwindcss: {
        id: 'tailwindcss',
        slug: 'tailwindcss',
        name: 'Tailwind CSS',
        categoryLabel: 'Frontend Styling Framework',
        categoryMatcher: ['Tailwind CSS', 'TailwindCSS'],
        path: '/technologies/tailwindcss',
        title: 'Interactive Tailwind CSS Quiz: Free Practice & Certificates',
        description: 'Test your Tailwind CSS knowledge across utility spacing scales, mobile-first breakpoints, dark mode variants, Flexbox/Grid gaps, and arbitrary values.',
        primaryKeyword: 'Tailwind CSS quizzes',
        secondaryKeywords: [
            'Tailwind utility classes quiz',
            'Tailwind responsive breakpoints test',
            'Tailwind CSS dark mode and group hover',
            'utility-first CSS assessment',
            'frontend styling quiz'
        ],
        h1: 'Tailwind CSS Quizzes & Utility-First UI Practice',
        h2s: [
            'Tailwind CSS Concepts Covered',
            'Live Tailwind CSS Quiz Sessions',
            'Interactive CSS & Layout Coding Games',
            'Related Frontend & UI Tracks'
        ],
        h3s: [
            'Spacing Scales, Typography & Color Opacity',
            'Mobile-First Breakpoints, Group & Peer Variants',
            'Arbitrary Values, @apply Trade-Offs & JIT Scanning'
        ],
        introContent: 'Build responsive interfaces faster with Hangbug Tailwind CSS quizzes. Practice evaluating spacing units, stacking dark and hover variants, applying group/peer sibling rules, and avoiding dynamic class scanning pitfalls.',
        imageAlt: 'Tailwind CSS utility-first styling quiz badge on Hangbug',
        internalLinks: [
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'Bootstrap Quizzes', to: '/technologies/bootstrap' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Next.js Quizzes', to: '/technologies/nextjs' },
            { label: 'CSS Basics Beginners Guide', to: '/blog/css-basics-beginners-guide' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    git: {
        id: 'git',
        slug: 'git',
        name: 'Git',
        categoryLabel: 'Version Control & DevOps',
        categoryMatcher: ['Git'],
        path: '/technologies/git',
        title: 'Interactive Git Quizzes: Free Practice & Certificates',
        description: 'Practice Git version control with interactive quizzes covering staging, branching, fetch vs. pull, merge vs. rebase, reset modes, bisect, and reflog recovery.',
        primaryKeyword: 'Git quizzes',
        secondaryKeywords: [
            'Git rebase vs merge quiz',
            'Git reset and revert practice test',
            'Git reflog and bisect quiz',
            'version control interview questions',
            'Git CLI developer assessment'
        ],
        h1: 'Git Quizzes & Version Control Mastery Practice',
        h2s: [
            'Essential Git Workflows Covered',
            'Live Git Quiz Sessions & Assessments',
            'Interactive Developer Typing & CLI Games',
            'Related Collaboration & DevOps Tracks'
        ],
        h3s: [
            'Working Tree, Staging Index & Branch Switching',
            'Merging, Rebasing, Stashing & Safe Reverting',
            'Reflog Recovery, Git Bisect, Worktrees & Internals'
        ],
        introContent: 'Gain confidence resolving complex repository states with Hangbug Git quizzes. Test your grasp of safe undo commands (`revert` vs `reset` vs `restore`), conflict resolution, interactive rebasing, and `--force-with-lease`.',
        imageAlt: 'Git distributed version control branching and rebase quiz emblem on Hangbug',
        internalLinks: [
            { label: 'GitHub Quizzes', to: '/technologies/github' },
            { label: 'Docker Quizzes', to: '/technologies/docker' },
            { label: 'Programming Fundamentals', to: '/technologies/programming-fundamentals' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    github: {
        id: 'github',
        slug: 'github',
        name: 'GitHub',
        categoryLabel: 'Developer Collaboration & CI/CD',
        categoryMatcher: ['GitHub'],
        path: '/technologies/github',
        title: 'Interactive GitHub Quizzes: Free Practice & Certificates',
        description: 'Test your GitHub workflow skills covering forks, Pull Requests, branch rulesets, CODEOWNERS, Dependabot, OIDC auth, and GitHub Actions CI/CD security.',
        primaryKeyword: 'GitHub quizzes',
        secondaryKeywords: [
            'GitHub Pull Request workflow quiz',
            'GitHub Actions CI/CD practice test',
            'branch protection and CODEOWNERS quiz',
            'GitHub security and OIDC assessment',
            'open source contribution quiz'
        ],
        h1: 'GitHub Quizzes & Collaborative CI/CD Practice',
        h2s: [
            'GitHub Collaboration & Automation Covered',
            'Live GitHub Quiz Sessions & Assessments',
            'Interactive Developer Workflow Challenges',
            'Related Git & DevOps Practice Tracks'
        ],
        h3s: [
            'Forks, Draft Pull Requests, Issues & Releases',
            'Branch Rulesets, CODEOWNERS & Review Workflows',
            'GitHub Actions Security, OIDC & Concurrency'
        ],
        introContent: 'Master team collaboration and automated delivery with Hangbug GitHub quizzes. Practice repository governance, effective Pull Request reviews, Dependabot alerts, and hardened GitHub Actions workflows.',
        imageAlt: 'GitHub Pull Requests and Actions CI/CD quiz badge on Hangbug',
        internalLinks: [
            { label: 'Git Quizzes', to: '/technologies/git' },
            { label: 'Docker Quizzes', to: '/technologies/docker' },
            { label: 'All Technology Quizzes', to: '/technologies' },
            { label: 'Certificate Information', to: '/certificate/view', rel: 'nofollow' }
        ]
    },

    angular: {
        id: 'angular',
        slug: 'angular',
        name: 'Angular',
        categoryLabel: 'Frontend Framework',
        categoryMatcher: ['Angular', 'AngularJS'],
        path: '/technologies/angular',
        title: 'Interactive Angular Quizzes: Free Practice & Certificates',
        description: 'Practice modern Angular development with quizzes covering standalone components, @for/@if control flow, Dependency Injection, RxJS operators, Signals, and OnPush.',
        primaryKeyword: 'Angular quizzes',
        secondaryKeywords: [
            'Angular Signals and OnPush quiz',
            'Angular RxJS switchMap practice test',
            'Angular dependency injection quiz',
            'standalone Angular components assessment',
            'frontend Angular interview questions'
        ],
        h1: 'Angular Quizzes & Enterprise Frontend Practice',
        h2s: [
            'Modern Angular Topics Covered',
            'Live Angular Quiz Sessions & Assessments',
            'Interactive TypeScript & Frontend Games',
            'Related Frontend Framework Tracks'
        ],
        h3s: [
            'Standalone Components, Templates & Control Flow',
            'Dependency Injection, RxJS & Route Guards',
            'Signals, OnPush Change Detection & @defer Views'
        ],
        introContent: 'Evaluate your command of modern TypeScript-driven Angular architecture with Hangbug quizzes. Practice template bindings, `inject()`, RxJS stream cancellation, reactive Signals, and zoneless rendering optimization.',
        imageAlt: 'Angular Signals, RxJS, and Dependency Injection quiz emblem on Hangbug',
        internalLinks: [
            { label: 'TypeScript Quizzes', to: '/technologies/typescript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Vue.js Quizzes', to: '/technologies/vue' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    vue: {
        id: 'vue',
        slug: 'vue',
        name: 'Vue',
        categoryLabel: 'Frontend Framework',
        categoryMatcher: ['Vue', 'Vue.js', 'VueJS'],
        path: '/technologies/vue',
        title: 'Interactive Vue.js Quizzes: Free Practice & Certificates',
        description: 'Sharpen your Vue 3 skills with quizzes covering Single-File Components, v-if vs. v-show, ref vs. reactive, computed watchers, Pinia stores, and Teleport.',
        primaryKeyword: 'Vue.js quizzes',
        secondaryKeywords: [
            'Vue 3 Composition API quiz',
            'Pinia state management practice test',
            'Vue ref vs reactive quiz questions',
            'Vue Router navigation guards quiz',
            'frontend Vue developer assessment'
        ],
        h1: 'Vue.js Quizzes & Composition API Practice',
        h2s: [
            'Vue 3 Concepts You Will Practice',
            'Live Vue Quiz Sessions & Assessments',
            'Interactive JavaScript & Frontend Games',
            'Related Frontend & TypeScript Tracks'
        ],
        h3s: [
            'SFC Directives, Keys, Slots & Scoped CSS',
            'Script Setup, ref/reactive, Computed & Watchers',
            'Pinia storeToRefs, Teleport & v-memo Optimization'
        ],
        introContent: 'Test your fluency with Vue 3 reactivity and Single-File Components on Hangbug. Practice distinguishing `ref` vs `reactive`, preventing destructuring reactivity loss, composing Pinia stores, and optimizing virtual DOM rendering.',
        imageAlt: 'Vue.js Composition API and Pinia state management quiz icon on Hangbug',
        internalLinks: [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'TypeScript Quizzes', to: '/technologies/typescript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Angular Quizzes', to: '/technologies/angular' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    django: {
        id: 'django',
        slug: 'django',
        name: 'Django',
        categoryLabel: 'Backend Python Framework',
        categoryMatcher: ['Django'],
        path: '/technologies/django',
        title: 'Interactive Django Quizzes: Free Practice & Certificates',
        description: 'Practice Python Django web engineering with quizzes covering MVT routing, migrations, QuerySets, select_related vs. prefetch_related, transactions, and DRF.',
        primaryKeyword: 'Django quizzes',
        secondaryKeywords: [
            'Django ORM QuerySet quiz',
            'Django REST Framework practice test',
            'Django select_related vs prefetch_related',
            'Python Django backend interview questions',
            'Django security and middleware quiz'
        ],
        h1: 'Django Quizzes & Python Web Framework Practice',
        h2s: [
            'Core Django Engineering Topics Covered',
            'Live Django Quiz Sessions & Assessments',
            'Interactive Python & SQL Coding Games',
            'Related Python & Database Tracks'
        ],
        h3s: [
            'MVT Architecture, URL Converters & Templates',
            'Lazy QuerySets, F/Q Expressions & Migrations',
            'Transactions, DRF Serializers & Async ORM'
        ],
        introContent: 'Level up your backend Python engineering with Hangbug Django quizzes. Work through practical scenarios covering QuerySet N+1 elimination, atomic increments, transaction `on_commit` hooks, custom user models, and DRF optimization.',
        imageAlt: 'Django Python MVT and ORM QuerySet quiz emblem on Hangbug',
        internalLinks: [
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'SQL Quizzes', to: '/technologies/sql' },
            { label: 'Docker Quizzes', to: '/technologies/docker' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    bootstrap: {
        id: 'bootstrap',
        slug: 'bootstrap',
        name: 'Bootstrap',
        categoryLabel: 'Frontend CSS Framework',
        categoryMatcher: ['Bootstrap'],
        path: '/technologies/bootstrap',
        title: 'Interactive Bootstrap 5 Quiz: Free Practice & Certificates',
        description: 'Test your Bootstrap 5 expertise covering the 12-column Flexbox grid, breakpoints, logical spacing utilities, floating forms, modals, and Sass customization.',
        primaryKeyword: 'Bootstrap quizzes',
        secondaryKeywords: [
            'Bootstrap 5 grid system quiz',
            'Bootstrap responsive breakpoints test',
            'Bootstrap forms and modal attributes quiz',
            'Bootstrap Sass customization quiz',
            'frontend CSS framework practice'
        ],
        h1: 'Bootstrap 5 Quizzes & Responsive Grid Practice',
        h2s: [
            'Bootstrap 5 Layout & Component Topics',
            'Live Bootstrap Quiz Sessions & Assessments',
            'Interactive CSS & Markup Coding Games',
            'Related Frontend & Styling Tracks'
        ],
        h3s: [
            '12-Column Grid, Gutters & Responsive Breakpoints',
            'Forms, Floating Labels, Navbars & Data-bs Modals',
            'CSS Custom Properties, Sass Maps & Accessibility'
        ],
        introContent: 'Sharpen your responsive UI skills with Hangbug Bootstrap 5 quizzes. Practice grid breakpoint calculations, logical RTL spacing utilities, accessible `data-bs-*` interactive widgets, and Sass variable overrides.',
        imageAlt: 'Bootstrap 5 responsive 12-column grid and UI components quiz icon on Hangbug',
        internalLinks: [
            { label: 'CSS Quizzes', to: '/technologies/css' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'Tailwind CSS Quizzes', to: '/technologies/tailwindcss' },
            { label: 'CSS Basics Beginners Guide', to: '/blog/css-basics-beginners-guide' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    wordpress: {
        id: 'wordpress',
        slug: 'wordpress',
        name: 'WordPress',
        categoryLabel: 'CMS & PHP Platform',
        categoryMatcher: ['WordPress'],
        path: '/technologies/wordpress',
        title: 'Interactive WordPress Quizzes: Free Practice & Certificates',
        description: 'Practice WordPress development with quizzes covering Template Hierarchy, Actions vs. Filters, Custom Post Types, WP_Query, Nonces, $wpdb prepare, and REST API.',
        primaryKeyword: 'WordPress quizzes',
        secondaryKeywords: [
            'WordPress hooks actions and filters quiz',
            'WordPress security nonces and escaping test',
            'WP_Query and custom post types quiz',
            'WordPress theme and plugin development quiz',
            'CMS developer practice test'
        ],
        h1: 'WordPress Quizzes & Theme/Plugin Development Practice',
        h2s: [
            'WordPress Engineering Topics Covered',
            'Live WordPress Quiz Sessions & Assessments',
            'Interactive PHP & Web Coding Games',
            'Related PHP & Backend Tracks'
        ],
        h3s: [
            'Template Hierarchy, Child Themes & Enqueuing',
            'Action/Filter Hooks, Shortcodes & Block Themes',
            'Nonces, Escaping, $wpdb->prepare & REST Permissions'
        ],
        introContent: 'Build secure, maintainable themes and plugins with Hangbug WordPress quizzes. Test your knowledge of the Template Hierarchy, action vs filter hook signatures, `wp_reset_postdata()`, nonces, sanitization, and REST `permission_callback`.',
        imageAlt: 'WordPress hooks, block themes, and security quiz badge on Hangbug',
        internalLinks: [
            { label: 'PHP Quizzes', to: '/technologies/php' },
            { label: 'Laravel Quizzes', to: '/technologies/laravel' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'PHP Programming Beginners Guide', to: '/blog/php-programming-beginners-guide' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    'agile-devops': {
        id: 'agile-devops',
        slug: 'agile-devops',
        name: 'Agile & DevOps',
        categoryLabel: 'Software Delivery & DevOps',
        categoryMatcher: ['Agile & DevOps', 'Agile and DevOps'],
        path: '/technologies/agile-devops',
        title: 'Interactive Agile & DevOps Quiz: Free Practice & Certificate',
        description: 'Practice Agile methodologies, Scrum ceremonies, CI/CD pipelines, DevOps automation, release workflows, and cloud delivery with interactive Hangbug quizzes.',
        primaryKeyword: 'Agile and DevOps quizzes',
        secondaryKeywords: [
            'Agile Scrum practice test',
            'DevOps CI/CD quiz questions',
            'continuous integration and delivery quiz',
            'Agile interview preparation',
            'DevOps skill assessment certificate'
        ],
        h1: 'Agile & DevOps Quizzes — Scrum, CI/CD & Delivery Practice',
        h2s: [
            'Core Agile & DevOps Concepts Covered',
            'Live Agile & DevOps Quiz Sessions',
            'Interactive Coding & Workflow Games',
            'Related Cloud & Engineering Tracks'
        ],
        h3s: [
            'Agile Manifesto, Scrum Roles & Sprint Planning',
            'CI/CD Pipelines, Automated Testing & Release Management',
            'DevOps Culture, Observability & Infrastructure Automation'
        ],
        introContent: 'Build practical command of modern software delivery with Hangbug Agile & DevOps quizzes. Work through structured multi-session assessments covering Scrum frameworks, Kanban flow, CI/CD automation, testing gates, and DevOps collaboration.',
        imageAlt: 'Agile Scrum and DevOps CI/CD pipeline quiz emblem on Hangbug',
        internalLinks: [
            { label: 'Azure Cloud Quizzes', to: '/technologies/azure' },
            { label: 'SQL Server Quizzes', to: '/technologies/sql-server' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'Interactive Coding Games', to: '/games' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    'sql-server': {
        id: 'sql-server',
        slug: 'sql-server',
        name: 'SQL Server',
        categoryLabel: 'Enterprise Database Engineering',
        categoryMatcher: ['SQL Server'],
        path: '/technologies/sql-server',
        title: 'Interactive SQL Server Quizzes: Free Practice & Certificates',
        description: 'Master Microsoft SQL Server and T-SQL with multi-session quizzes covering JOINs, stored procedures, triggers, indexes, views, and transaction management.',
        primaryKeyword: 'SQL Server quizzes',
        secondaryKeywords: [
            'T-SQL practice test online',
            'Microsoft SQL Server quiz questions',
            'SQL Server stored procedures and triggers quiz',
            'database indexing and normalization test',
            'SQL Server certification practice'
        ],
        h1: 'SQL Server Quizzes & T-SQL Database Practice',
        h2s: [
            'Core SQL Server & T-SQL Topics Covered',
            'Live SQL Server Quiz Sessions',
            'Interactive SQL Query & Coding Games',
            'Related Database & Cloud Tracks'
        ],
        h3s: [
            'T-SQL Queries, Joins, Views & Aggregations',
            'Stored Procedures, Functions, Triggers & Constraints',
            'Indexes, Transactions, Backup & Query Tuning'
        ],
        introContent: 'Test your enterprise database skills with Hangbug Microsoft SQL Server quizzes. Practice T-SQL querying, relational schema design, stored procedures, indexing strategies, and transactional integrity across sequential sessions.',
        imageAlt: 'Microsoft SQL Server and T-SQL relational database quiz icon on Hangbug',
        internalLinks: [
            { label: 'Play Interactive SQL Challenge', to: '/games/sql-challenge?tech=sql' },
            { label: 'MySQL Quizzes', to: '/technologies/mysql' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'Azure Cloud Quizzes', to: '/technologies/azure' },
            { label: 'Power BI Quizzes', to: '/technologies/power-bi' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    azure: {
        id: 'azure',
        slug: 'azure',
        name: 'Azure',
        categoryLabel: 'Cloud Computing',
        categoryMatcher: ['Azure', 'Microsoft Azure'],
        path: '/technologies/azure',
        title: 'Interactive Azure Quizzes: Free Practice & Certificates',
        description: 'Prepare for Microsoft Azure cloud concepts with interactive multi-session quizzes covering App Services, storage, virtual networks, IAM, and cloud security.',
        primaryKeyword: 'Microsoft Azure quizzes',
        secondaryKeywords: [
            'Azure cloud practice test',
            'Azure fundamentals quiz questions',
            'Azure storage and networking quiz',
            'cloud architecture assessment',
            'Azure interview preparation'
        ],
        h1: 'Microsoft Azure Quizzes & Cloud Architecture Practice',
        h2s: [
            'Core Microsoft Azure Topics Covered',
            'Live Azure Quiz Sessions & Assessments',
            'Interactive Developer & Cloud Typing Games',
            'Related DevOps & Database Tracks'
        ],
        h3s: [
            'Cloud Fundamentals, Resource Groups & Compute Services',
            'Azure Storage, SQL Databases & Virtual Networking',
            'Identity Management, RBAC Security & Cost Governance'
        ],
        introContent: 'Strengthen your cloud engineering fundamentals with Hangbug Microsoft Azure quizzes. Work through structured sessions covering compute services, storage tiers, networking, identity governance, and cloud architecture best practices.',
        imageAlt: 'Microsoft Azure cloud services and architecture quiz badge on Hangbug',
        internalLinks: [
            { label: 'Agile & DevOps Quizzes', to: '/technologies/agile-devops' },
            { label: 'SQL Server Quizzes', to: '/technologies/sql-server' },
            { label: 'Node.js & Express Quizzes', to: '/technologies/nodejs' },
            { label: 'Interactive Coding Games', to: '/games' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    seo: {
        id: 'seo',
        slug: 'seo',
        name: 'SEO',
        categoryLabel: 'Search & Web Optimization',
        categoryMatcher: ['SEO'],
        path: '/technologies/seo',
        title: 'Interactive SEO Quizzes: Free Practice & Certificates',
        description: 'Test your Search Engine Optimization skills with interactive quizzes covering technical SEO, crawlability, keyword research, on-page structure, and analytics.',
        primaryKeyword: 'SEO quizzes',
        secondaryKeywords: [
            'technical SEO practice test',
            'on-page SEO quiz questions',
            'keyword research and sitemaps quiz',
            'search engine optimization test',
            'SEO skill certificate'
        ],
        h1: 'SEO Quizzes — Technical, On-Page & Search Optimization Practice',
        h2s: [
            'Core SEO Concepts You Will Practice',
            'Live SEO Quiz Sessions & Assessments',
            'Interactive Web & Markup Practice Games',
            'Related Web Development Tracks'
        ],
        h3s: [
            'Technical Crawlability, Sitemaps, Robots.txt & Canonicals',
            'On-Page Optimization, Semantic HTML & Keyword Intent',
            'Structured Data, Core Web Vitals & Search Analytics'
        ],
        introContent: 'Sharpen your search engineering knowledge with Hangbug SEO quizzes. Practice technical crawl directives, canonicalization, on-page heading hierarchy, structured data markup, and performance fundamentals across structured sessions.',
        imageAlt: 'Search Engine Optimization technical and on-page SEO quiz icon on Hangbug',
        internalLinks: [
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'HTML Tutorial for Beginners', to: '/blog/html-tutorial-for-beginners' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    'material-ui': {
        id: 'material-ui',
        slug: 'material-ui',
        name: 'Material UI',
        categoryLabel: 'Frontend Component Library',
        categoryMatcher: ['Material UI', 'MaterialUI', 'MUI'],
        path: '/technologies/material-ui',
        title: 'Interactive Material UI Quiz: Free Practice & Certificates',
        description: 'Practice Material UI (MUI) for React with interactive quizzes covering theming, sx prop styling, responsive Grid layouts, data components, and accessibility.',
        primaryKeyword: 'Material UI quizzes',
        secondaryKeywords: [
            'MUI React component quiz',
            'Material UI theme and sx prop test',
            'React UI library practice test',
            'frontend component styling quiz',
            'Material UI interview questions'
        ],
        h1: 'Material UI (MUI) Quizzes & React Component Practice',
        h2s: [
            'Core Material UI Topics Covered',
            'Live Material UI Quiz Sessions',
            'Interactive React & Frontend Games',
            'Related React & Web Tracks'
        ],
        h3s: [
            'Core MUI Components, Props & Accessible Patterns',
            'Responsive Grid, Stack Layouts & Breakpoints',
            'ThemeProvider Customization, sx Prop & Styled API'
        ],
        introContent: 'Master component-driven React interfaces with Hangbug Material UI quizzes. Practice responsive layout systems, ThemeProvider customization, the sx prop, accessible form controls, and production UI composition.',
        imageAlt: 'Material UI React component library and theming quiz badge on Hangbug',
        internalLinks: [
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'HTML Quizzes', to: '/technologies/html' },
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    nodejs: {
        id: 'nodejs',
        slug: 'nodejs',
        name: 'Node.js & Express.js',
        categoryLabel: 'Backend JavaScript Runtime',
        categoryMatcher: ['Express JS and Node JS', 'Node.js', 'NodeJS', 'Express.js'],
        path: '/technologies/nodejs',
        title: 'Interactive Node & Express Quiz: Free Practice & Certificate',
        description: 'Practice Node.js and Express.js backend development with quizzes covering event loop internals, REST APIs, middleware, routing, async I/O, and security.',
        primaryKeyword: 'Node.js and Express.js quizzes',
        secondaryKeywords: [
            'Node.js backend quiz questions',
            'Express.js middleware and routing test',
            'Node.js event loop practice test',
            'REST API JavaScript quiz',
            'MERN stack backend assessment'
        ],
        h1: 'Node.js & Express.js Quizzes — Backend API Practice',
        h2s: [
            'Core Node.js & Express.js Concepts Covered',
            'Live Node.js & Express Quiz Sessions',
            'Interactive JavaScript & Backend Games',
            'Related Full-Stack & Database Tracks'
        ],
        h3s: [
            'Node.js Event Loop, Modules, Buffers & Async I/O',
            'Express.js Routing, Middleware Pipelines & Error Handling',
            'REST API Design, Authentication & MongoDB Integration'
        ],
        introContent: 'Build backend confidence with Hangbug Node.js and Express.js quizzes. Test your command of asynchronous Node internals, Express middleware execution order, RESTful route architecture, and full-stack database integration.',
        imageAlt: 'Node.js and Express.js backend API development quiz icon on Hangbug',
        internalLinks: [
            { label: 'JavaScript Quizzes', to: '/technologies/javascript' },
            { label: 'MongoDB Quizzes', to: '/technologies/mongodb' },
            { label: 'React.js Quizzes', to: '/technologies/react' },
            { label: 'JavaScript Fundamentals Guide', to: '/blog/javascript-fundamentals-beginners-guide' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    excel: {
        id: 'excel',
        slug: 'excel',
        name: 'Excel',
        categoryLabel: 'Data & Spreadsheet Analytics',
        categoryMatcher: ['Excel', 'Microsoft Excel'],
        path: '/technologies/excel',
        title: 'Interactive Excel Quizzes: Free Practice & Certificates',
        description: 'Test your Microsoft Excel skills with interactive quizzes covering formulas, lookup functions, PivotTables, data validation, and spreadsheet analysis.',
        primaryKeyword: 'Microsoft Excel quizzes',
        secondaryKeywords: [
            'Excel formulas practice test',
            'VLOOKUP and XLOOKUP quiz questions',
            'Excel PivotTables assessment',
            'spreadsheet data analysis quiz',
            'Excel certification practice'
        ],
        h1: 'Microsoft Excel Quizzes — Formulas, Lookups & Data Practice',
        h2s: [
            'Core Microsoft Excel Skills Covered',
            'Live Excel Quiz Sessions',
            'Interactive Developer & Data Typing Games',
            'Related Analytics & Database Tracks'
        ],
        h3s: [
            'Core Formulas, Logical Functions & Cell Referencing',
            'Lookup Functions (VLOOKUP, INDEX/MATCH) & Conditional Math',
            'PivotTables, Filtering, Charts & Data Validation'
        ],
        introContent: 'Sharpen your spreadsheet modeling and analytical accuracy with Hangbug Microsoft Excel quizzes. Practice formula syntax, lookup logic, PivotTable summarization, and data cleaning workflows with instant explanations.',
        imageAlt: 'Microsoft Excel formulas and spreadsheet analytics quiz badge on Hangbug',
        internalLinks: [
            { label: 'Power BI Quizzes', to: '/technologies/power-bi' },
            { label: 'SQL Server Quizzes', to: '/technologies/sql-server' },
            { label: 'Python Quizzes', to: '/technologies/python' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    'power-bi': {
        id: 'power-bi',
        slug: 'power-bi',
        name: 'Power BI',
        categoryLabel: 'Business Intelligence & Analytics',
        categoryMatcher: ['Power BI', 'PowerBI'],
        path: '/technologies/power-bi',
        title: 'Interactive Power BI Quizzes: Free Practice & Certificates',
        description: 'Practice Microsoft Power BI with interactive quizzes covering Power Query transformations, DAX calculations, star-schema data modeling, and dashboards.',
        primaryKeyword: 'Power BI quizzes',
        secondaryKeywords: [
            'Power BI DAX practice test',
            'Power Query ETL quiz questions',
            'Power BI data modeling quiz',
            'business intelligence assessment',
            'Power BI interview preparation'
        ],
        h1: 'Power BI Quizzes — DAX, Power Query & Data Modeling Practice',
        h2s: [
            'Core Power BI Topics Covered',
            'Live Power BI Quiz Sessions',
            'Interactive SQL & Data Practice Games',
            'Related Analytics & Database Tracks'
        ],
        h3s: [
            'Power Query Data Shaping, Merging & Transformations',
            'Star Schema Modeling, Relationships & Filter Direction',
            'DAX Measures, Calculated Columns & Interactive Visuals'
        ],
        introContent: 'Validate your business intelligence and reporting skills with Hangbug Power BI quizzes. Practice Power Query ETL steps, relational data modeling, DAX filter context, and dashboard design with instant answer feedback.',
        imageAlt: 'Microsoft Power BI dashboards, DAX, and data modeling quiz icon on Hangbug',
        internalLinks: [
            { label: 'Excel Quizzes', to: '/technologies/excel' },
            { label: 'SQL Server Quizzes', to: '/technologies/sql-server' },
            { label: 'Azure Cloud Quizzes', to: '/technologies/azure' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    },

    csharp: {
        id: 'csharp',
        slug: 'csharp',
        name: 'C#',
        categoryLabel: 'Backend & .NET Development',
        categoryMatcher: ['C#', 'CSharp', 'C Sharp'],
        path: '/technologies/csharp',
        title: 'Interactive C# Quizzes: Free Practice & Certificates',
        description: 'Test your C# and .NET skills with interactive quizzes and coding games covering OOP, generics, LINQ, async/await, and exception handling on Hangbug.',
        primaryKeyword: 'C# programming quiz',
        secondaryKeywords: [
            'C# OOP practice test',
            '.NET LINQ quiz questions',
            'C# coding challenges online',
            'C# interview questions and practice',
            'C# generics and async quiz'
        ],
        h1: 'C# Programming Quizzes & Interactive .NET Practice',
        h2s: [
            'Core C# & .NET Topics Covered',
            'Available C# Quiz Sessions & Assessments',
            'Interactive C# Coding & Debugging Games',
            'Related Backend & Programming Tracks'
        ],
        h3s: [
            'Object-Oriented C#, Classes, Interfaces & Polymorphism',
            'Generic Collections, LINQ Queries & Lambda Expressions',
            'Exception Handling, Async/Await Tasks & .NET Runtime'
        ],
        introContent: 'Strengthen your C# and .NET engineering fundamentals with Hangbug interactive C# practice, direct-answer Q&A guides, and coding challenges covering classes, interfaces, generics, LINQ pipelines, and exception handling.',
        imageAlt: 'C# and .NET programming quiz and coding practice icon on Hangbug',
        internalLinks: [
            { label: 'What Is C#? Complete Guide', to: '/questions/what-is-csharp' },
            { label: 'Arrays in C# Q&A Guide', to: '/questions/what-are-arrays-in-csharp' },
            { label: 'SQL Server Quizzes', to: '/technologies/sql-server' },
            { label: 'Azure Cloud Quizzes', to: '/technologies/azure' },
            { label: 'Interactive Coding Games', to: '/games' },
            { label: 'All Technology Quizzes', to: '/technologies' }
        ]
    }
};

export const TECHNOLOGY_SEO_SLUGS = [
    'html',
    'css',
    'javascript',
    'typescript',
    'react',
    'nextjs',
    'angular',
    'vue',
    'tailwindcss',
    'bootstrap',
    'material-ui',
    'nodejs',
    'php',
    'laravel',
    'wordpress',
    'python',
    'django',
    'mysql',
    'sql',
    'sql-server',
    'mongodb',
    'flutter',
    'dart',
    'azure',
    'agile-devops',
    'seo',
    'excel',
    'power-bi',
    'docker',
    'git',
    'github',
    'csharp',
    'programming-fundamentals'
];

export function resolveGameTechnologyGuide(rawSlug, fallbackName = '') {
    const clean = String(rawSlug || '').trim().toLowerCase();
    if (!clean || clean === 'all') {
        return { to: '/technologies', label: 'All Tech Quizzes', blogTo: '/blog', blogLabel: 'Tutorials & Guides' };
    }

    const mapped = {
        bootstrap: { slug: 'css', label: 'CSS & Styling Quiz', blogTo: '/blog/css-basics-beginners-guide', blogLabel: 'CSS Styling Guide' },
        jquery: { slug: 'javascript', label: 'JavaScript Quiz', blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Guide' },
        nodejs: { slug: 'javascript', label: 'JavaScript & Node Quiz', blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Guide' },
        express: { slug: 'javascript', label: 'JavaScript & Backend Quiz', blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Guide' },
        'full-stack': { slug: 'react', label: 'React & Full-Stack Quiz', blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Guide' },
        sql: { slug: 'mysql', label: 'MySQL & SQL Quiz', blogTo: '/blog/laravel-basics-mvc-architecture', blogLabel: 'Laravel & DB Guide' },
        'android-development': { slug: 'dart', label: 'Dart & Mobile Quiz', blogTo: '/blog/flutter-dart-mobile-app-development', blogLabel: 'Flutter & Dart Guide' },
        'programming-logic': { slug: 'programming-fundamentals', label: 'Programming Fundamentals Quiz', blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Programming Guide' },
        oop: { slug: 'programming-fundamentals', label: 'OOP & Fundamentals Quiz', blogTo: '/blog/php-programming-beginners-guide', blogLabel: 'OOP & PHP Guide' },
        dsa: { slug: 'programming-fundamentals', label: 'DSA & Logic Quiz', blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Coding Fundamentals Guide' },
        'html-css': { slug: 'html', label: 'HTML & CSS Quiz', blogTo: '/blog/html-tutorial-for-beginners', blogLabel: 'HTML Tutorial' },
        'web-fundamentals': { slug: 'html', label: 'Web Fundamentals Quiz', blogTo: '/blog/html-tutorial-for-beginners', blogLabel: 'HTML & Web Guide' },
        csharp: { slug: null, label: 'Browse C# & Tech Quizzes', blogTo: '/questions/what-is-csharp', blogLabel: 'What Is C#? Guide' }
    };

    const blogByCanonicalSlug = {
        html: { blogTo: '/blog/html-tutorial-for-beginners', blogLabel: 'HTML Tutorial for Beginners' },
        css: { blogTo: '/blog/css-basics-beginners-guide', blogLabel: 'CSS Basics Guide' },
        javascript: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Fundamentals Guide' },
        typescript: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Fundamentals Guide' },
        react: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript Fundamentals Guide' },
        nextjs: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'JavaScript & React Guide' },
        angular: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Frontend JavaScript Guide' },
        vue: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Frontend JavaScript Guide' },
        tailwindcss: { blogTo: '/blog/css-basics-beginners-guide', blogLabel: 'CSS Styling Guide' },
        bootstrap: { blogTo: '/blog/css-basics-beginners-guide', blogLabel: 'CSS Basics Guide' },
        php: { blogTo: '/blog/php-programming-beginners-guide', blogLabel: 'PHP Programming Guide' },
        laravel: { blogTo: '/blog/laravel-basics-mvc-architecture', blogLabel: 'Laravel MVC Guide' },
        wordpress: { blogTo: '/blog/php-programming-beginners-guide', blogLabel: 'PHP & Web Guide' },
        mysql: { blogTo: '/blog/laravel-basics-mvc-architecture', blogLabel: 'Laravel & MySQL Guide' },
        sql: { blogTo: '/blog/laravel-basics-mvc-architecture', blogLabel: 'Database & SQL Guide' },
        mongodb: { slug: 'mongodb', blogTo: '/blog/php-programming-beginners-guide', blogLabel: 'Backend Programming Guide' },
        flutter: { blogTo: '/blog/flutter-dart-mobile-app-development', blogLabel: 'Flutter & Dart Guide' },
        dart: { blogTo: '/blog/flutter-dart-mobile-app-development', blogLabel: 'Flutter & Dart Guide' },
        python: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Programming Fundamentals' },
        django: { blogTo: '/blog/php-programming-beginners-guide', blogLabel: 'Backend Architecture Guide' },
        docker: { blogTo: '/blog/laravel-basics-mvc-architecture', blogLabel: 'Full-Stack Deployment Guide' },
        git: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Developer Workflow Guide' },
        github: { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Developer Workflow Guide' },
        'programming-fundamentals': { blogTo: '/blog/javascript-fundamentals-beginners-guide', blogLabel: 'Programming Logic Guide' }
    };

    const directSeo = getTechnologySeoBySlug(clean);
    if (directSeo) {
        const blogMeta = blogByCanonicalSlug[directSeo.slug] || { blogTo: '/blog', blogLabel: 'Tutorials & Guides' };
        return {
            to: `/technologies/${directSeo.slug}`,
            label: `Take ${fallbackName || directSeo.badge || directSeo.slug.toUpperCase()} Quiz`,
            blogTo: blogMeta.blogTo,
            blogLabel: blogMeta.blogLabel
        };
    }

    const m = mapped[clean];
    if (m) {
        return {
            to: m.slug ? `/technologies/${m.slug}` : '/technologies',
            label: m.label,
            blogTo: m.blogTo,
            blogLabel: m.blogLabel
        };
    }

    return {
        to: '/technologies',
        label: fallbackName ? `Browse ${fallbackName} & All Quizzes` : 'Browse All Tech Quizzes',
        blogTo: '/blog',
        blogLabel: 'Tutorials & Guides'
    };
}

export function getTechnologySeoBySlug(slug) {
    if (!slug) return null;
    const clean = String(slug).toLowerCase().trim();
    const aliasMap = {
        'react.js': 'react',
        'reactjs': 'react',
        'js': 'javascript',
        'ts': 'typescript',
        'next.js': 'nextjs',
        'next': 'nextjs',
        'tailwind': 'tailwindcss',
        'tailwind-css': 'tailwindcss',
        'angularjs': 'angular',
        'vuejs': 'vue',
        'vue.js': 'vue',
        'html5': 'html',
        'css3': 'css',
        'fundamentals': 'programming-fundamentals',
        'programming-logic': 'programming-fundamentals',
        'agile & devops': 'agile-devops',
        'agile and devops': 'agile-devops',
        'agile-and-devops': 'agile-devops',
        'sql server': 'sql-server',
        'sqlserver': 'sql-server',
        'mssql': 'sql-server',
        'microsoft-azure': 'azure',
        'material ui': 'material-ui',
        'materialui': 'material-ui',
        'mui': 'material-ui',
        'node': 'nodejs',
        'node.js': 'nodejs',
        'express': 'nodejs',
        'expressjs': 'nodejs',
        'express.js': 'nodejs',
        'express js and node js': 'nodejs',
        'power bi': 'power-bi',
        'powerbi': 'power-bi',
        'ms-excel': 'excel',
        'c#': 'csharp',
        'c-sharp': 'csharp',
        'c sharp': 'csharp',
        'dotnet': 'csharp'
    };
    const key = aliasMap[clean] || clean;
    return TECHNOLOGY_SEO_SLUGS.includes(key) ? SEO_PAGES_CONFIG[key] : null;
}

export const SEO_NOT_FOUND_TITLE = '404 Page Not Found — Hangbug Programming Quizzes';
export const QUESTIONS_HUB_TITLE = 'Programming Q&A: Free Interactive Quiz Practice | Hangbug';

const LEGACY_BLOG_SEO_TITLE_UPGRADES = {
    'html tutorial for beginners: learn html5 step by step | hangbug': 'HTML Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'html tutorial for beginners: learn html5 | hangbug': 'HTML Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'html tutorial for beginners: free interactive quiz | hangbug': 'HTML Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'html tutorial: free beginner quiz & certificate | hangbug': 'HTML Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    "css basics: beginner's guide to website styling | hangbug": 'CSS Basics Guide & Free Interactive Practice | Hangbug',
    'javascript fundamentals every beginner should know | hangbug': 'JavaScript Fundamentals & Free Interactive Quiz | Hangbug',
    'php programming: complete beginner’s guide | hangbug': 'PHP Beginner Guide & Free Interactive Quiz | Hangbug',
    "php programming: complete beginner's guide | hangbug": 'PHP Beginner Guide & Free Interactive Quiz | Hangbug',
    'laravel basics: understanding mvc architecture | hangbug': 'Laravel MVC Guide & Free Interactive Quiz | Hangbug',
    'flutter and dart: mobile app development guide | hangbug': 'Flutter & Dart Guide: Free Interactive Quiz | Hangbug',
    'c# programming for beginners: variables, loops and arrays | hangbug': 'C# Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'c# programming for beginners: core basics | hangbug': 'C# Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'c# beginner guide & free interactive practice | hangbug': 'C# Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'c# tutorial: free beginner quiz & certificate | hangbug': 'C# Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'mysql tutorial: learn database fundamentals | hangbug': 'MySQL Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'mysql tutorial: relational database basics | hangbug': 'MySQL Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'mysql tutorial & free interactive quiz practice | hangbug': 'MySQL Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'mysql tutorial: free beginner quiz & certificate | hangbug': 'MySQL Tutorial: Free Quiz, Practice & Certificate | Hangbug',
    'top programming interview questions for beginners | hangbug': 'Coding Interview Questions & Free Quiz Practice | Hangbug',
    'how to improve programming skills through practice | hangbug': 'Improve Coding Skills: Free Interactive Practice | Hangbug',
    'html interview questions and answers guide | hangbug': 'HTML Interview Q&A & Free Interactive Quiz | Hangbug',
    'javascript programming concepts explained | hangbug': 'JavaScript Concepts & Free Interactive Quiz | Hangbug',
    'php fundamentals explained: php 8 & pdo guide | hangbug': 'PHP 8 Fundamentals & Free Interactive Quiz | Hangbug',
    'laravel interview preparation & eloquent guide | hangbug': 'Laravel Interview Prep & Free Interactive Quiz | Hangbug',
    'mysql practice questions with sql solutions | hangbug': 'MySQL Practice Questions & Free Interactive Quiz | Hangbug',
    'c# programming fundamentals: oop & linq guide | hangbug': 'C# Fundamentals & Free Interactive Practice | Hangbug',
    'flutter and dart learning resources guide | hangbug': 'Flutter & Dart Resources: Free Quiz Practice | Hangbug',
    '50 html interview questions & answers guide | hangbug': '50 HTML Interview Q&A & Free Interactive Quiz | Hangbug',
    '50 css interview questions & answers guide | hangbug': '50 CSS Interview Q&A & Free Interactive Practice | Hangbug',
    'javascript mcqs for beginners: 30 questions | hangbug': '30 JavaScript MCQs: Free Interactive Quiz | Hangbug',
    'php interview questions & modern php 8 guide | hangbug': 'PHP 8 Interview Q&A & Free Interactive Quiz | Hangbug',
    'laravel interview questions: eloquent & di | hangbug': 'Laravel Interview Q&A & Free Interactive Quiz | Hangbug',
    'mysql practice questions & sql solutions | hangbug': '25 MySQL Practice Queries & Free Quiz | Hangbug'
};

const LEGACY_BLOG_SEO_DESCRIPTION_UPGRADES = {
    'master modern html5 step by step. learn semantic elements, document structure, accessible web forms, and seo markup with practical examples and practice quizzes.':
        'Learn HTML5 step by step with code examples, semantic tags & forms. Take free interactive HTML quizzes, practice online & earn a Hangbug certificate.',
    'learn html5 step by step with this free beginner tutorial. practice with interactive quizzes and earn a certificate. start learning today.':
        'Learn HTML5 step by step with code examples, semantic tags & forms. Take free interactive HTML quizzes, practice online & earn a Hangbug certificate.',
    'learn c# and .net from the ground up. master data types, conditional branching, for/foreach loops, and arrays with clear code snippets.':
        'Learn C# and .NET basics—variables, loops, arrays & OOP—with clear code examples. Practice with free interactive quizzes and earn a Hangbug certificate.',
    'learn c# and .net basics: variables, loops and arrays with clear examples. practice with free interactive quizzes and earn a certificate.':
        'Learn C# and .NET basics—variables, loops, arrays & OOP—with clear code examples. Practice with free interactive quizzes and earn a Hangbug certificate.',
    'master mysql and relational database queries. learn select, insert, update, table schemas, joins, and aggregate functions with live examples.':
        'Learn MySQL step by step: SELECT queries, table schemas, JOINs & GROUP BY with SQL examples. Take free interactive quizzes and earn a certificate.',
    'learn mysql basics: select, joins and aggregates with live examples. take free interactive sql quizzes and earn a certificate.':
        'Learn MySQL step by step: SELECT queries, table schemas, JOINs & GROUP BY with SQL examples. Take free interactive quizzes and earn a certificate.'
};

function clipSeoPhrase(text, maxLength) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean.length <= maxLength) return clean;
    const sliced = clean.slice(0, maxLength);
    const lastSpace = sliced.lastIndexOf(' ');
    const base = lastSpace >= Math.floor(maxLength * 0.5) ? sliced.slice(0, lastSpace) : sliced;
    return removeDanglingSeoWords(base.replace(/[.:,;—\-–|]+$/, '').trim()) || sliced.trim();
}

function removeDanglingSeoWords(text) {
    return String(text || '')
        .replace(/(?:\s+(?:a|an|and|by|for|from|in|into|of|on|or|the|to|with|step))+$/i, '')
        .trim();
}

export function formatSeoTitleWithBrand(rawTitle, brand = 'Hangbug', maxLength = 60) {
    const clean = String(rawTitle || '').replace(/\s+/g, ' ').trim();
    if (!clean) return `Coding Tutorials & Free Interactive Quiz Practice | ${brand}`;
    const hasBrand = /\s+[|—\-]\s*hangbug/i.test(clean);
    const withoutBrand = clean.replace(/\s*[|—\-]\s*hangbug.*$/i, '').trim() || clean;
    const completeTitle = removeDanglingSeoWords(withoutBrand);
    if (hasBrand && clean.length <= maxLength && completeTitle === withoutBrand) {
        return clean;
    }
    const suffix = ` | ${brand}`;
    if (`${completeTitle}${suffix}`.length <= maxLength) {
        return `${completeTitle}${suffix}`;
    }
    const maxTopicLength = Math.max(12, maxLength - suffix.length);
    return `${clipSeoPhrase(completeTitle, maxTopicLength)}${suffix}`;
}

export function formatGameSeoTitle(rawTitle = '', category = '') {
    const title = String(rawTitle || '').trim();
    if (!title) return 'Interactive Coding & Typing Games: Free Practice | Hangbug';
    const isTyping = String(category || '').toLowerCase().includes('typing');
    const hasFree = /\bfree\b/i.test(title);
    const candidates = isTyping
        ? (hasFree
            ? [
                `${title}: Interactive Typing Practice | Hangbug`,
                `${title}: Interactive Practice | Hangbug`
            ]
            : [
                `${title}: Free Interactive Typing Practice | Hangbug`,
                `${title}: Free Interactive Typing Practice`,
                `${title}: Free Typing Practice | Hangbug`
            ])
        : (hasFree
            ? [
                `${title}: Interactive Coding Practice | Hangbug`,
                `${title}: Interactive Practice | Hangbug`
            ]
            : [
                `${title}: Free Interactive Coding Practice | Hangbug`,
                `${title}: Free Interactive Practice | Hangbug`,
                `${title}: Free Interactive Coding Practice`,
                `${title}: Free Interactive Practice`
            ]);
    const matched = candidates.find(c => c.length <= 60);
    if (matched) return matched;
    return formatSeoTitleWithBrand(title);
}

export function formatBlogSeoTitle(rawSeoTitle = '', fallbackArticleTitle = '') {
    const seo = String(rawSeoTitle || '').trim();
    const rawArticle = String(fallbackArticleTitle || '').trim();
    if (seo) {
        const upgraded = LEGACY_BLOG_SEO_TITLE_UPGRADES[seo.toLowerCase()];
        return formatSeoTitleWithBrand(upgraded || seo);
    }
    return formatSeoTitleWithBrand(rawArticle || 'Developer Guide');
}

function truncateSeoDescriptionAtWordBoundary(text, maxLength = 160) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    if (clean.length <= maxLength) return clean;
    const sliced = clean.slice(0, maxLength - 3);
    const lastSpace = sliced.lastIndexOf(' ');
    return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

export function formatBlogSeoDescription(rawSeoDescription = '', fallbackExcerpt = '', fallbackTitle = '') {
    const seoDesc = String(rawSeoDescription || '').replace(/\s+/g, ' ').trim();
    if (seoDesc) {
        const upgraded = LEGACY_BLOG_SEO_DESCRIPTION_UPGRADES[seoDesc.toLowerCase()];
        return truncateSeoDescriptionAtWordBoundary(upgraded || seoDesc, 160);
    }
    const excerpt = String(fallbackExcerpt || '').replace(/\s+/g, ' ').trim();
    if (excerpt) return truncateSeoDescriptionAtWordBoundary(excerpt, 160);
    return `${String(fallbackTitle || 'Programming Guide').trim()} — Developer tutorial and practical guide on Hangbug.`;
}

export function getPublicPageSeoByPath(routePath) {
    if (!routePath || typeof routePath !== 'string') return null;
    const clean = routePath === '/' ? '/' : routePath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    if (clean.startsWith('/technologies/')) {
        const slug = clean.slice('/technologies/'.length);
        if (!slug || slug.includes('/')) return null;
        return getTechnologySeoBySlug(slug);
    }
    return Object.values(SEO_PAGES_CONFIG).find(entry => entry && entry.path === clean) || null;
}

export default SEO_PAGES_CONFIG;
