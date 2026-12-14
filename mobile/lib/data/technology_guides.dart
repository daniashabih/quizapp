class ConceptItem {
  final String concept;
  final String definition;
  final String example;

  const ConceptItem({
    required this.concept,
    required this.definition,
    required this.example,
  });
}

class GuideQaItem {
  final String question;
  final String answer;

  const GuideQaItem({required this.question, required this.answer});
}

class GuideReference {
  final String title;
  final String url;
  final String publisher;

  const GuideReference({
    required this.title,
    required this.url,
    required this.publisher,
  });
}

class TechnologyGuide {
  final String slug;
  final String name;
  final String category;
  final String lastUpdated;
  final String introduction;
  final String whatItIs;
  final List<String> whatItIsUsedFor;
  final List<ConceptItem> importantConcepts;
  final List<GuideQaItem> commonQuestions;
  final List<String> learningObjectives;
  final String quizInfo;
  final List<GuideReference> references;

  const TechnologyGuide({
    required this.slug,
    required this.name,
    required this.category,
    required this.lastUpdated,
    required this.introduction,
    required this.whatItIs,
    required this.whatItIsUsedFor,
    required this.importantConcepts,
    required this.commonQuestions,
    required this.learningObjectives,
    required this.quizInfo,
    required this.references,
  });
}

class TechnologyGuidesRegistry {
  static const Map<String, TechnologyGuide> guides = {
    'html': TechnologyGuide(
      slug: 'html',
      name: 'HTML',
      category: 'Frontend Development',
      lastUpdated: '2026-12-02',
      introduction:
          'HTML (HyperText Markup Language) is the foundational markup language of the web, defining document structure, semantic landmarks, forms, and media embeds.',
      whatItIs:
          'A declarative markup language standardized by the WHATWG Living Standard that builds the Document Object Model (DOM) and Accessibility Tree.',
      whatItIsUsedFor: [
        'Structuring web pages with semantic HTML5 landmarks (<header>, <nav>, <main>, <article>, <footer>)',
        'Building accessible forms with explicit <label> pairing and native validation attributes',
        'Embedding responsive images, media, and metadata for search engines and screen readers',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Semantic HTML5 Elements',
          definition:
              'Tags communicating content meaning rather than visual appearance.',
          example: '<main><article><h1>Guide</h1></article></main>',
        ),
        ConceptItem(
          concept: 'script async vs. defer',
          definition:
              'defer downloads in parallel and executes in order after HTML parsing; async executes immediately when ready.',
          example: '<script defer src="/app.js"></script>',
        ),
        ConceptItem(
          concept: 'DOCTYPE Standards Mode',
          definition:
              '<!doctype html> prevents legacy Quirks Mode box-model bugs.',
          example: '<!doctype html>',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'What is the difference between semantic tags and <div>?',
          answer:
              'Semantic tags (<main>, <article>, <nav>) describe document roles for screen readers and search engines, while <div> is a generic styling container.',
        ),
        GuideQaItem(
          question: 'When should you use script defer instead of async?',
          answer:
              'Use defer for application bundles that rely on DOM readiness or script execution order; use async only for independent third-party scripts.',
        ),
      ],
      learningObjectives: [
        'Write standards-compliant HTML5 documents with valid heading outlines',
        'Build accessible forms with labels, input types, and ARIA attributes',
        'Optimize media and script loading to prevent layout shifts',
      ],
      quizInfo:
          'Hangbug HTML sessions verify answers immediately with explanations, sync saved attempts across web and Android, and unlock score-based certificates (80% default) where enabled.',
      references: [
        GuideReference(
          title: 'HTML Living Standard',
          url: 'https://html.spec.whatwg.org/multipage/',
          publisher: 'WHATWG',
        ),
        GuideReference(
          title: 'MDN Web Docs: HTML',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
          publisher: 'Mozilla MDN',
        ),
      ],
    ),
    'javascript': TechnologyGuide(
      slug: 'javascript',
      name: 'JavaScript',
      category: 'Frontend & Full-Stack Development',
      lastUpdated: '2026-12-02',
      introduction:
          'JavaScript (ECMAScript) is the core scripting language of the web, powering interactive browsers, Node.js APIs, and modern frontend frameworks.',
      whatItIs:
          'A high-level, dynamically typed, event-driven programming language supporting functional and prototype-based object-oriented patterns.',
      whatItIsUsedFor: [
        'Creating interactive browser interfaces and single-page applications',
        'Building Node.js and Express backend REST APIs',
        'Handling asynchronous HTTP requests with Promises and async/await',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Block Scoping (let & const)',
          definition:
              'Scoped to enclosing {} blocks with Temporal Dead Zone protection against hoisting bugs.',
          example: 'const threshold = 80; let score = 0;',
        ),
        ConceptItem(
          concept: 'Closures',
          definition:
              'Inner functions retain live access to variables from their enclosing lexical scope.',
          example: 'const makeCounter = () => { let n = 0; return () => ++n; };',
        ),
        ConceptItem(
          concept: 'Event Loop Microtasks',
          definition:
              'Promise callbacks drain completely before macrotasks like setTimeout.',
          example: 'Promise.resolve().then(() => console.log("microtask"));',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'What is the difference between == and === in JavaScript?',
          answer:
              '== performs loose equality with implicit type coercion (5 == "5" is true), whereas === checks strict value and type equality without coercion.',
        ),
        GuideQaItem(
          question: 'Why do Promise callbacks run before setTimeout(..., 0)?',
          answer:
              'Promises queue in the microtask queue, which the event loop drains completely before running the next macrotask.',
        ),
      ],
      learningObjectives: [
        'Distinguish var, let, and const scoping and Temporal Dead Zone behavior',
        'Trace synchronous stack, microtasks, and macrotasks accurately',
        'Transform arrays immutably with map, filter, and reduce',
      ],
      quizInfo:
          'Hangbug JavaScript sessions cover ES6+, closures, Promises, async/await, and output prediction with instant explanations and synced progress.',
      references: [
        GuideReference(
          title: 'ECMA-262 Specification',
          url: 'https://tc39.es/ecma262/',
          publisher: 'TC39',
        ),
        GuideReference(
          title: 'MDN Web Docs: JavaScript',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
          publisher: 'Mozilla MDN',
        ),
      ],
    ),
    'react': TechnologyGuide(
      slug: 'react',
      name: 'React.js',
      category: 'Frontend Development',
      lastUpdated: '2026-12-02',
      introduction:
          'React.js is a declarative JavaScript library for building composable, component-driven web user interfaces.',
      whatItIs:
          'A UI library that renders interfaces as functions of props and state, reconciling changes efficiently via a virtual component tree.',
      whatItIsUsedFor: [
        'Building reusable UI component libraries and interactive SPAs',
        'Managing client state and async data flows cleanly with Hooks',
        'Powering full-stack web apps with React Server Components',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Immutable State Updates',
          definition:
              'Create new array/object references with setState so React detects changes reliably.',
          example: 'setItems(prev => [...prev, nextItem]);',
        ),
        ConceptItem(
          concept: 'Stable List Keys',
          definition:
              'Unique ID keys let React reconcile reordered or deleted list items without state corruption.',
          example: 'items.map(item => <li key={item.id}>{item.name}</li>)',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'Why should array indices be avoided as React list keys?',
          answer:
              'Inserting or reordering items shifts indices across elements, causing React to mismatch component state and DOM inputs. Use stable unique IDs instead.',
        ),
      ],
      learningObjectives: [
        'Compose functional components with clean props and JSX',
        'Use useState, useEffect cleanup, and memoization correctly',
      ],
      quizInfo:
          'Hangbug React.js sessions assess JSX, hooks, reconciliation keys, and rendering optimization with instant answer feedback.',
      references: [
        GuideReference(
          title: 'React Official Documentation',
          url: 'https://react.dev/learn',
          publisher: 'React Team',
        ),
      ],
    ),
    'php': TechnologyGuide(
      slug: 'php',
      name: 'PHP',
      category: 'Backend Development',
      lastUpdated: '2026-12-02',
      introduction:
          'PHP is a server-side programming language widely used for dynamic web applications, REST APIs, Laravel services, and WordPress.',
      whatItIs:
          'An open-source server-side language featuring strict typing, OOP, backed enums, match expressions, and PDO database abstractions in PHP 8.x.',
      whatItIsUsedFor: [
        'Building server-rendered web platforms and JSON backend APIs',
        'Querying MySQL and PostgreSQL securely using PDO prepared statements',
        'Powering Laravel, Symfony, and WordPress applications',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'PDO Prepared Statements',
          definition:
              'Separates SQL syntax from user parameters to prevent SQL injection.',
          example: r"$stmt = $pdo->prepare('SELECT * FROM users WHERE id = :id');",
        ),
        ConceptItem(
          concept: 'PHP 8 match Expression',
          definition:
              'Strict (===), value-returning replacement for switch with no fall-through.',
          example: r"$msg = match($code) { 200 => 'OK', default => 'Error' };",
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'How does PDO prevent SQL injection in PHP?',
          answer:
              'Prepared statements compile the SQL structure separately from bound values, ensuring user input cannot alter SQL commands.',
        ),
      ],
      learningObjectives: [
        'Apply declare(strict_types=1) and modern PHP 8 OOP features',
        'Write SQL-injection-safe PDO queries and hash passwords with password_hash()',
      ],
      quizInfo:
          'Hangbug PHP sessions cover syntax, arrays, OOP, superglobals, and PDO security with instant explanations.',
      references: [
        GuideReference(
          title: 'PHP Official Manual',
          url: 'https://www.php.net/manual/en/',
          publisher: 'The PHP Group',
        ),
      ],
    ),
    'laravel': TechnologyGuide(
      slug: 'laravel',
      name: 'Laravel',
      category: 'Backend Development',
      lastUpdated: '2026-12-02',
      introduction:
          'Laravel is an expressive PHP MVC web framework offering Eloquent ORM, routing, middleware, migrations, queues, and Blade templates.',
      whatItIs:
          'An open-source PHP framework built around an IoC Service Container and Active Record ORM for rapid, maintainable web development.',
      whatItIsUsedFor: [
        'Architecting full-stack web apps and APIs with clean MVC separation',
        'Managing relational schemas via migrations and Eloquent relationships',
        'Protecting endpoints with middleware, Form Requests, and Policies',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Eager Loading (N+1 Fix)',
          definition:
              'Use ->with() to load related records in a batched query instead of one query per row.',
          example: "Category::with('questions')->get();",
        ),
        ConceptItem(
          concept: 'Mass Assignment Protection',
          definition:
              r'Whitelist safe fields in $fillable to prevent unauthorized column injection.',
          example: r"protected $fillable = ['title', 'slug'];",
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'How do you fix N+1 queries in Laravel Eloquent?',
          answer:
              'Use eager loading via ->with("relation") or ->withCount("relation") so Laravel batches relationship queries.',
        ),
      ],
      learningObjectives: [
        'Trace the Laravel HTTP request lifecycle through middleware and controllers',
        'Prevent N+1 queries and mass-assignment vulnerabilities cleanly',
      ],
      quizInfo:
          'Hangbug Laravel sessions test routing, middleware, Eloquent ORM, Blade, and migrations with instant feedback.',
      references: [
        GuideReference(
          title: 'Laravel Official Documentation',
          url: 'https://laravel.com/docs',
          publisher: 'Laravel',
        ),
      ],
    ),
    'mysql': TechnologyGuide(
      slug: 'mysql',
      name: 'MySQL',
      category: 'Database Engineering',
      lastUpdated: '2026-12-02',
      introduction:
          'MySQL is a widely deployed open-source relational database management system powered by the ACID-compliant InnoDB engine.',
      whatItIs:
          'A structured SQL database server storing normalized data across tables linked by primary keys, foreign keys, and B-Tree indexes.',
      whatItIsUsedFor: [
        'Storing transactional application records such as users, orders, and quiz scores',
        'Combining normalized datasets with INNER/LEFT JOINs and aggregations',
        'Accelerating query lookups with composite B-Tree indexes and EXPLAIN plans',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'WHERE vs. HAVING',
          definition:
              'WHERE filters raw rows before GROUP BY; HAVING filters grouped aggregates afterward.',
          example: 'GROUP BY technology HAVING COUNT(*) >= 5',
        ),
        ConceptItem(
          concept: 'Leftmost-Prefix Indexing',
          definition:
              'An index on (a, b) serves lookups on (a) or (a, b), not (b) alone.',
          example: 'CREATE INDEX idx_tech_score ON results (technology, score);',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'What is the difference between INNER JOIN and LEFT JOIN?',
          answer:
              'INNER JOIN returns only rows matching in both tables. LEFT JOIN returns all rows from the left table plus matching right rows (or NULL when unmatched).',
        ),
      ],
      learningObjectives: [
        'Write accurate JOIN, GROUP BY, HAVING, and window-function queries',
        'Analyze query plans with EXPLAIN and design effective composite indexes',
      ],
      quizInfo:
          'Hangbug MySQL sessions offer free interactive SQL quizzes and SQL Challenge practice on joins, aggregations, schemas, and indexing—with saved progress across web and Android and score-based certificates (80% default).',
      references: [
        GuideReference(
          title: 'MySQL 8.4 Reference Manual',
          url: 'https://dev.mysql.com/doc/refman/8.4/en/',
          publisher: 'Oracle / MySQL',
        ),
      ],
    ),
    'mongodb': TechnologyGuide(
      slug: 'mongodb',
      name: 'MongoDB',
      category: 'Database Engineering',
      lastUpdated: '2026-12-02',
      introduction:
          'MongoDB is a document-oriented NoSQL database storing flexible BSON documents with rich query operators and aggregation pipelines.',
      whatItIs:
          'A distributed NoSQL database built around collections of JSON-like BSON documents, replica sets, sharding, and secondary indexes.',
      whatItIsUsedFor: [
        'Storing flexible or hierarchical JSON application data in MongoDB Atlas',
        'Running analytics with multi-stage aggregation pipelines',
        'Scaling high-throughput Node.js, Python, and mobile backends',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'ESR Compound Index Rule',
          definition:
              'Order compound index fields Equality first, Sort second, Range last.',
          example: 'db.questions.createIndex({ category: 1, session: 1 })',
        ),
        ConceptItem(
          concept: 'Aggregation Pipeline',
          definition:
              r'Chains stages like $match, $group, $project, and $lookup.',
          example: r'[{ $match: { passed: true } }, { $group: { _id: "$tech" } }]',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: r'Why should $match run early in a MongoDB aggregation pipeline?',
          answer:
              r'Running $match first lets MongoDB utilize collection indexes and reduces document volume before downstream $group or $sort stages.',
        ),
      ],
      learningObjectives: [
        'Balance embedded subdocuments vs. referenced collections in BSON',
        'Build aggregation pipelines and ESR-compliant compound indexes',
      ],
      quizInfo:
          'Hangbug MongoDB sessions offer free interactive NoSQL quizzes covering BSON modeling, CRUD operators, aggregation pipelines, and indexing—with cross-platform progress tracking and score-based certificates (80% default).',
      references: [
        GuideReference(
          title: 'MongoDB Official Manual',
          url: 'https://www.mongodb.com/docs/manual/',
          publisher: 'MongoDB',
        ),
      ],
    ),
    'dart': TechnologyGuide(
      slug: 'dart',
      name: 'Dart',
      category: 'Mobile & Language Development',
      lastUpdated: '2026-12-02',
      introduction:
          'Dart is Google’s sound null-safe, client-optimized programming language powering Flutter Android, iOS, web, and desktop applications.',
      whatItIs:
          'An object-oriented, strongly typed language featuring sound null safety, Futures, Streams, isolates, mixins, and JIT/AOT compilation.',
      whatItIsUsedFor: [
        'Writing native-compiled Flutter UI and cross-platform business logic',
        'Handling async networking and reactive data streams with Future and Stream',
        'Eliminating compile-time null pointer crashes via sound null safety',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Sound Null Safety',
          definition:
              'Variables are non-nullable by default; nullable types require ? and safe fallbacks (??).',
          example: "String name = input ?? 'Learner';",
        ),
        ConceptItem(
          concept: 'final vs. const',
          definition:
              'final assigns once at runtime; const is deeply immutable and known at compile time.',
          example: 'const threshold = 80; final now = DateTime.now();',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'What is the difference between a Future and a Stream in Dart?',
          answer:
              'A Future delivers a single asynchronous value or error; a Stream delivers a sequence of asynchronous events over time.',
        ),
      ],
      learningObjectives: [
        'Write sound null-safe Dart with Futures, Streams, and typed collections',
        'Apply mixins, constructors, generics, and Dart 3 pattern matching',
      ],
      quizInfo:
          'Hangbug Dart sessions assess null safety, async workflows, OOP, and collections with instant explanations.',
      references: [
        GuideReference(
          title: 'Dart Language Tour',
          url: 'https://dart.dev/language',
          publisher: 'Google Dart Team',
        ),
      ],
    ),
    'flutter': TechnologyGuide(
      slug: 'flutter',
      name: 'Flutter',
      category: 'Mobile Development',
      lastUpdated: '2026-12-02',
      introduction:
          'Flutter is Google’s cross-platform UI toolkit for compiling native Android, iOS, web, and desktop apps from a single Dart codebase.',
      whatItIs:
          'A declarative, widget-driven UI framework rendered by the Impeller/Skia engine with stateful Hot Reload.',
      whatItIsUsedFor: [
        'Shipping native Material 3 Android and iOS apps from one codebase (including Hangbug Mobile)',
        'Building responsive adaptive layouts across phones, tablets, and web',
        'Integrating REST APIs with reactive state management (Riverpod/Provider)',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Layout Constraints Rule',
          definition:
              'Constraints go down, sizes go up, and the parent sets the position.',
          example: 'Expanded(child: ListView.builder(...))',
        ),
        ConceptItem(
          concept: 'StatelessWidget vs. StatefulWidget',
          definition:
              'StatelessWidget is immutable UI; StatefulWidget holds mutable State triggering rebuilds via setState().',
          example: 'const Text("Hangbug")',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'What is the difference between Hot Reload and Hot Restart?',
          answer:
              'Hot Reload updates code in the running VM while keeping current widget state; Hot Restart resets app state completely from main().',
        ),
      ],
      learningObjectives: [
        'Resolve layout constraints cleanly with Row, Column, Expanded, and LayoutBuilder',
        'Manage widget lifecycles, async calls, and const optimization',
      ],
      quizInfo:
          'Pair Flutter study guides and coding games with Hangbug Dart quizzes to strengthen cross-platform mobile mastery.',
      references: [
        GuideReference(
          title: 'Flutter Official Documentation',
          url: 'https://docs.flutter.dev/',
          publisher: 'Google Flutter Team',
        ),
      ],
    ),
    'python': TechnologyGuide(
      slug: 'python',
      name: 'Python',
      category: 'Backend & General Programming',
      lastUpdated: '2026-12-02',
      introduction:
          'Python is a readable, multi-paradigm programming language widely used for web backends, automation, data analysis, and computer science education.',
      whatItIs:
          'An interpreted, dynamically typed language prized for clean syntax, rich built-in data structures, and a vast standard library.',
      whatItIsUsedFor: [
        'Building backend APIs with Django, FastAPI, and Flask',
        'Automating scripts, data pipelines, and testing workflows',
        'Practicing algorithms, data structures, and software design',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Mutable vs. Immutable Types',
          definition:
              'Lists, dicts, and sets are mutable; ints, strings, and tuples are immutable.',
          example: 'point = (10, 20)  # immutable tuple',
        ),
        ConceptItem(
          concept: 'Generators & yield',
          definition:
              'Produce sequence items lazily one at a time using O(1) memory.',
          example: 'squares = (x * x for x in range(1000))',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'Why should mutable default arguments be avoided in Python?',
          answer:
              'Default arguments evaluate once at function definition time, causing shared state across calls. Default to None and initialize inside the function.',
        ),
      ],
      learningObjectives: [
        'Choose optimal Python data structures (list, tuple, set, dict)',
        'Write clean comprehensions, generators, decorators, and OOP classes',
      ],
      quizInfo:
          'Hangbug Python sessions test data structures, functions, generators, and OOP with instant feedback.',
      references: [
        GuideReference(
          title: 'Python 3 Official Documentation',
          url: 'https://docs.python.org/3/',
          publisher: 'Python Software Foundation',
        ),
      ],
    ),
    'csharp': TechnologyGuide(
      slug: 'csharp',
      name: 'C#',
      category: 'Backend & .NET Development',
      lastUpdated: '2026-12-02',
      introduction:
          'C# is a strongly typed, object-oriented language built by Microsoft for .NET web APIs, cloud backends, desktop apps, and Unity games.',
      whatItIs:
          'A compiled, garbage-collected language running on the .NET CLR with generics, LINQ, pattern matching, and async/await Tasks.',
      whatItIsUsedFor: [
        'Developing scalable web APIs with ASP.NET Core',
        'Querying collections and databases declaratively with LINQ and EF Core',
        'Building cross-platform .NET apps and Unity games',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Value vs. Reference Types',
          definition:
              'Value types (int, struct) copy data directly; reference types (class, string) reference heap objects.',
          example: 'public record QuizScore(string Track, int Percent);',
        ),
        ConceptItem(
          concept: 'LINQ Deferred Execution',
          definition:
              'Where() and Select() execute only when iterated or materialized via ToList().',
          example: 'var passed = scores.Where(s => s >= 80).ToList();',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'Why use throw; instead of throw ex; inside a C# catch block?',
          answer:
              'Bare throw; preserves the original exception stack trace, whereas throw ex; resets the stack trace to the catch line.',
        ),
      ],
      learningObjectives: [
        'Differentiate value types, reference types, interfaces, and generics',
        'Write expressive LINQ queries and resilient exception handling with IDisposable',
      ],
      quizInfo:
          'Hangbug C# sessions and dedicated C# coding games cover OOP, Collections, LINQ, and Exception Handling.',
      references: [
        GuideReference(
          title: 'Microsoft Learn: C# Guide',
          url: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
          publisher: 'Microsoft Learn',
        ),
      ],
    ),
    'sql': TechnologyGuide(
      slug: 'sql',
      name: 'SQL',
      category: 'Database Engineering',
      lastUpdated: '2026-12-02',
      introduction:
          'SQL (Structured Query Language) is the universal standard for querying, joining, aggregating, and managing relational databases.',
      whatItIs:
          'An ANSI/ISO declarative language shared across MySQL, PostgreSQL, SQL Server, Oracle, and SQLite.',
      whatItIsUsedFor: [
        'Querying and aggregating structured datasets with JOINs, CTEs, and window functions',
        'Enforcing schema constraints and ACID transactional consistency',
        'Tuning backend query performance with SARGable predicates and indexes',
      ],
      importantConcepts: [
        ConceptItem(
          concept: 'Window Functions',
          definition:
              'Compute rankings and running totals without collapsing result rows.',
          example: 'DENSE_RANK() OVER (ORDER BY score DESC)',
        ),
        ConceptItem(
          concept: 'NULL Three-Valued Logic',
          definition:
              'Check unknown values with IS NULL / IS NOT NULL instead of = NULL.',
          example: 'WHERE deleted_at IS NULL',
        ),
      ],
      commonQuestions: [
        GuideQaItem(
          question: 'What is the difference between RANK() and DENSE_RANK()?',
          answer:
              'For ties like 95, 95, 90: RANK() leaves a gap (1, 1, 3), while DENSE_RANK() assigns consecutive integers without gaps (1, 1, 2).',
        ),
      ],
      learningObjectives: [
        'Follow logical SQL execution order and write NULL-safe predicates',
        'Apply CTEs, window functions, and SARGable index-friendly filters',
      ],
      quizInfo:
          'Hangbug SQL and SQL Server tracks pair MCQ assessments with the interactive SQL Challenge coding game.',
      references: [
        GuideReference(
          title: 'PostgreSQL SQL Reference',
          url: 'https://www.postgresql.org/docs/current/sql.html',
          publisher: 'PostgreSQL',
        ),
      ],
    ),
  };

  static TechnologyGuide? findForCategory(String categoryName) {
    final norm = categoryName.trim().toLowerCase();
    if (norm.isEmpty) return null;
    if (guides.containsKey(norm)) return guides[norm];

    if (norm == 'c#' || norm == 'c sharp') return guides['csharp'];
    if (norm.contains('react')) return guides['react'];
    if (norm.contains('laravel')) return guides['laravel'];
    if (norm.contains('mysql')) return guides['mysql'];
    if (norm.contains('sql')) return guides['sql'];
    if (norm.contains('mongo')) return guides['mongodb'];
    if (norm.contains('javascript') || norm == 'js') return guides['javascript'];
    if (norm.contains('html')) return guides['html'];
    if (norm.contains('php')) return guides['php'];
    if (norm.contains('dart')) return guides['dart'];
    if (norm.contains('flutter')) return guides['flutter'];
    if (norm.contains('python')) return guides['python'];
    return null;
  }
}
