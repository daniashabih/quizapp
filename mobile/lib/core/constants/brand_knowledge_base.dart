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
  static const String lastUpdatedDate = '2026-12-04';
  static const String lastUpdatedLabel = 'December 4, 2026';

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
      value: '17 published tracks · Session-based MCQs with instant explanations & saved progress',
    ),
    BrandFactItem(
      label: 'Learning Resources',
      value: 'Study guides, 23 direct-answer Q&A pages & 14+ interactive coding/typing games',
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
          'Active across interactive coding games and multi-language quizzes.',
      inAppRoute: '/games',
      webPath: '/blog',
    ),
    TopicResourceItem(
      title: 'HTML & CSS',
      summary:
          'Semantic HTML5 structure, forms, accessibility, selectors, Flexbox, and CSS Grid layouts.',
      availabilityNote:
          'Active HTML quiz track plus beginner HTML & CSS tutorials.',
      inAppRoute: '/explore',
      webPath: '/blog/html-tutorial-for-beginners',
    ),
    TopicResourceItem(
      title: 'JavaScript & Web Development',
      summary:
          'ES6+ syntax, closures, Promises, async/await, DOM scripting, React.js, Material UI, and Node.js.',
      availabilityNote:
          'Active JavaScript, React.js, Material UI, and Node.js quiz tracks plus tutorials.',
      inAppRoute: '/explore',
      webPath: '/blog/javascript-fundamentals-beginners-guide',
    ),
    TopicResourceItem(
      title: 'PHP & Laravel',
      summary:
          'Server-side PHP fundamentals, form validation, Laravel routing, Blade templates, and Eloquent MVC.',
      availabilityNote:
          'Active PHP & combined Laravel quiz tracks plus PHP and Laravel guides.',
      inAppRoute: '/explore',
      webPath: '/blog/laravel-basics-mvc-architecture',
    ),
    TopicResourceItem(
      title: 'MySQL & Databases',
      summary:
          'Relational schema design, JOINs, SQL Server T-SQL, and MongoDB document queries.',
      availabilityNote:
          'Active SQL Server, MongoDB, and MySQL quiz coverage plus SQL Challenge game.',
      inAppRoute: '/explore',
      webPath: '/games/sql-challenge',
    ),
    TopicResourceItem(
      title: 'Flutter & Dart',
      summary:
          'Dart language syntax, null safety, widget trees, state management, and cross-platform Android UI.',
      availabilityNote:
          'Active Dart quiz track (400 questions) plus Flutter & Dart developer guide.',
      inAppRoute: '/explore',
      webPath: '/blog/flutter-dart-mobile-app-development',
    ),
    TopicResourceItem(
      title: 'C# & Coding Challenges',
      summary:
          'C# OOP, .NET generic collections, LINQ expressions, exception handling, and interactive debugging.',
      availabilityNote:
          'Active across C# interactive challenge modules and 14 core coding & typing games.',
      inAppRoute: '/games',
      webPath: '/games',
    ),
    TopicResourceItem(
      title: 'Cloud, DevOps & Data Analytics',
      summary:
          'Microsoft Azure, Agile & DevOps workflows, Technical SEO, Microsoft Excel, and Power BI.',
      availabilityNote:
          'Active quiz tracks with published sessions for Azure, Agile & DevOps, SEO, Excel, and Power BI.',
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
