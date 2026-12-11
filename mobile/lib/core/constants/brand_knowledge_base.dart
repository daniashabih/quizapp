class BrandFactItem {
  final String label;
  final String value;

  const BrandFactItem({required this.label, required this.value});
}

class TopicResourceItem {
  final String title;
  final String summary;
  final String availabilityNote;
  final String? inAppRoute;
  final String? webPath;

  const TopicResourceItem({
    required this.title,
    required this.summary,
    required this.availabilityNote,
    this.inAppRoute,
    this.webPath,
  });
}

class ExternalReferenceItem {
  final String title;
  final String publisher;
  final String url;

  const ExternalReferenceItem({
    required this.title,
    required this.publisher,
    required this.url,
  });
}

/// Centralized Dart source of truth mirroring `src/config/brandKnowledgeBase.json`.
class BrandKnowledgeBase {
  static const String brandName = 'HANGBUG';
  static const String displayName = 'Hangbug';
  static const String officialTitle =
      'Hangbug: Free Interactive Quizzes, Practice & Certificates';
  static const String valueProposition =
      'Interactive Quizzes · Free Practice · Certificates';
  static const String category =
      'Programming Education and Coding Practice Platform';
  static const String websiteUrl = 'https://www.hangbug.com/';
  static const String supportEmail = 'support@hangbug.com';
  static const String lastUpdatedDate = '2026-12-11';
  static const String lastUpdatedLabel = 'December 11, 2026';

  static const String brandDescription =
      'HANGBUG is a programming quiz and coding practice platform where developers, students and technology enthusiasts can test their knowledge, practice programming concepts and challenge themselves through interactive learning experiences.';

  static const String disambiguation =
      'HANGBUG is an educational programming quiz and coding practice platform. It is not a software bug-tracking tool, issue tracker, or cybersecurity vulnerability reporting service.';

  static const String defaultAuthor = 'Hangbug Editorial Team';
  static const String editorialReviewSummary =
      'Tutorials, quiz explanations, and coding challenges are written and reviewed by the Hangbug Editorial Team against primary official language and framework documentation. Hangbug never invents fictional author personas, unverified credentials, awards, or partnerships.';

  static const int certificateDefaultThresholdPercent = 80;
  static const String certificateIdFormat = 'HB-CERT-XXXXXX';
  static const String certificateScopeNote =
      'Where certificates are enabled, scoring 80% or higher unlocks a downloadable Hangbug score-based completion certificate with a unique verification ID (HB-CERT-XXXXXX). Certificates document platform quiz completion and are not externally accredited academic degrees.';

  static const List<BrandFactItem> platformFacts = [
    BrandFactItem(label: 'Brand', value: 'HANGBUG (Hangbug)'),
    BrandFactItem(label: 'Category', value: category),
    BrandFactItem(label: 'Website', value: 'https://www.hangbug.com/'),
    BrandFactItem(
      label: 'Platforms',
      value: 'Web app & Android app (com.hangbug.app, v1.3.3)',
    ),
    BrandFactItem(
      label: 'Quiz Format',
      value: '32 published tracks · Session-based MCQs with instant explanations & saved progress',
    ),
    BrandFactItem(
      label: 'Learning Resources',
      value: 'Study guides, 33 direct-answer Q&A pages & 20 interactive coding/typing games',
    ),
    BrandFactItem(
      label: 'Certificates',
      value: 'Active (80% default score, HB-CERT-XXXXXX verification ID)',
    ),
    BrandFactItem(
      label: 'Support Contact',
      value: 'support@hangbug.com',
    ),
  ];

  static const List<TopicResourceItem> topicResources = [
    TopicResourceItem(
      title: 'Programming Fundamentals',
      summary:
          'Variables, control flow, functions, OOP principles, algorithmic tracing, and debugging logic.',
      availabilityNote:
          'Active Programming Fundamentals quiz track, interactive coding games, and interview Q&A guides.',
      inAppRoute: '/games',
      webPath: '/technologies/programming-fundamentals',
    ),
    TopicResourceItem(
      title: 'HTML & CSS',
      summary:
          'Semantic HTML5 structure, forms, accessibility, selectors, Flexbox, CSS Grid, Tailwind CSS, and Bootstrap.',
      availabilityNote:
          'Active HTML, CSS, Tailwind CSS & Bootstrap quiz tracks plus tutorials and Q&A guides.',
      inAppRoute: '/explore',
      webPath: '/technologies/css',
    ),
    TopicResourceItem(
      title: 'JavaScript & Web Development',
      summary:
          'ES6+ syntax, TypeScript, React.js, Next.js, Angular, Vue.js, Material UI, Node.js/Express, and technical SEO.',
      availabilityNote:
          'Active JS, TypeScript, React, Next.js, Angular, Vue.js, Material UI, Node.js & SEO quiz tracks.',
      inAppRoute: '/explore',
      webPath: '/blog/javascript-fundamentals-beginners-guide',
    ),
    TopicResourceItem(
      title: 'PHP, Laravel & Backend',
      summary:
          'Server-side PHP 8, Laravel MVC and Eloquent ORM, Python, Django, and WordPress fundamentals.',
      availabilityNote:
          'Active PHP, Laravel, Python, Django & WordPress quiz tracks plus tutorials and Q&A.',
      inAppRoute: '/explore',
      webPath: '/blog/laravel-basics-mvc-architecture',
    ),
    TopicResourceItem(
      title: 'SQL, MySQL & Databases',
      summary:
          'ANSI SQL, MySQL JOINs, SQL Server T-SQL, and MongoDB document queries & aggregation pipelines.',
      availabilityNote:
          'Active SQL, MySQL, SQL Server & MongoDB quiz tracks plus SQL Challenge game.',
      inAppRoute: '/explore',
      webPath: '/games/sql-challenge',
    ),
    TopicResourceItem(
      title: 'Flutter & Dart',
      summary:
          'Dart language syntax, sound null safety, widget trees, state management, and cross-platform Android UI.',
      availabilityNote:
          'Active Flutter & Dart quiz tracks plus Flutter & Dart developer guides and Q&A.',
      inAppRoute: '/explore',
      webPath: '/technologies/flutter',
    ),
    TopicResourceItem(
      title: 'C# & Coding Challenges',
      summary:
          'C# OOP, .NET generic collections, LINQ expressions, exception handling, and developer typing speed drills.',
      availabilityNote:
          'Active across 6 C# interactive challenge modules and 14 core coding & typing games.',
      inAppRoute: '/games',
      webPath: '/games',
    ),
    TopicResourceItem(
      title: 'Cloud, DevOps & Data Analytics',
      summary:
          'Microsoft Azure, Docker containers, Git & GitHub workflows, Agile & DevOps, Excel, and Power BI.',
      availabilityNote:
          'Active quiz tracks for Azure, Docker, Git, GitHub, Agile & DevOps, Excel, and Power BI.',
      inAppRoute: '/explore',
      webPath: '/technologies',
    ),
  ];

  static const List<ExternalReferenceItem> officialReferences = [
    ExternalReferenceItem(
      title: 'MDN Web Docs (HTML, CSS & JavaScript)',
      publisher: 'Mozilla',
      url: 'https://developer.mozilla.org/en-US/docs/Web',
    ),
    ExternalReferenceItem(
      title: 'WHATWG HTML Living Standard',
      publisher: 'WHATWG',
      url: 'https://html.spec.whatwg.org/multipage/',
    ),
    ExternalReferenceItem(
      title: 'React Official Documentation',
      publisher: 'React Team',
      url: 'https://react.dev/learn',
    ),
    ExternalReferenceItem(
      title: 'PHP Official Manual',
      publisher: 'The PHP Group',
      url: 'https://www.php.net/manual/en/',
    ),
    ExternalReferenceItem(
      title: 'Laravel Official Documentation',
      publisher: 'Laravel',
      url: 'https://laravel.com/docs',
    ),
    ExternalReferenceItem(
      title: 'MySQL Reference Manual',
      publisher: 'Oracle / MySQL',
      url: 'https://dev.mysql.com/doc/',
    ),
    ExternalReferenceItem(
      title: 'Flutter & Dart Official Documentation',
      publisher: 'Google',
      url: 'https://docs.flutter.dev/',
    ),
    ExternalReferenceItem(
      title: 'Microsoft Learn — C# Documentation',
      publisher: 'Microsoft',
      url: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
    ),
  ];
}
