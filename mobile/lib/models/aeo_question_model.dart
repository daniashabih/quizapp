class AeoTrackModel {
  final String id;
  final String label;
  final String slug;
  final String? techPath;

  const AeoTrackModel({
    required this.id,
    required this.label,
    required this.slug,
    this.techPath,
  });

  factory AeoTrackModel.fromJson(Map<String, dynamic> json) {
    return AeoTrackModel(
      id: json['id']?.toString() ?? 'all',
      label: json['label']?.toString() ?? 'All Topics',
      slug: json['slug']?.toString() ?? 'all',
      techPath: json['techPath']?.toString(),
    );
  }
}

class AeoComparisonTableModel {
  final List<String> headers;
  final List<List<String>> rows;

  const AeoComparisonTableModel({
    required this.headers,
    required this.rows,
  });

  factory AeoComparisonTableModel.fromJson(Map<String, dynamic> json) {
    final headers = (json['headers'] as List<dynamic>? ?? const [])
        .map((e) => e.toString())
        .toList();
    final rows = (json['rows'] as List<dynamic>? ?? const [])
        .map((row) => (row as List<dynamic>? ?? const [])
            .map((cell) => cell.toString())
            .toList())
        .toList();
    return AeoComparisonTableModel(headers: headers, rows: rows);
  }
}

class AeoSectionModel {
  final String heading;
  final List<String> paragraphs;
  final AeoComparisonTableModel? comparisonTable;

  const AeoSectionModel({
    required this.heading,
    required this.paragraphs,
    this.comparisonTable,
  });

  factory AeoSectionModel.fromJson(Map<String, dynamic> json) {
    return AeoSectionModel(
      heading: json['heading']?.toString() ?? '',
      paragraphs: (json['paragraphs'] as List<dynamic>? ?? const [])
          .map((e) => e.toString())
          .toList(),
      comparisonTable: json['comparisonTable'] is Map<String, dynamic>
          ? AeoComparisonTableModel.fromJson(
              json['comparisonTable'] as Map<String, dynamic>,
            )
          : null,
    );
  }
}

class AeoCodeExampleModel {
  final String language;
  final String title;
  final String code;
  final String? output;

  const AeoCodeExampleModel({
    required this.language,
    required this.title,
    required this.code,
    this.output,
  });

  factory AeoCodeExampleModel.fromJson(Map<String, dynamic> json) {
    return AeoCodeExampleModel(
      language: json['language']?.toString() ?? 'text',
      title: json['title']?.toString() ?? 'Code Example',
      code: json['code']?.toString() ?? '',
      output: json['output']?.toString(),
    );
  }
}

class AeoPracticeLinkModel {
  final String label;
  final String to;
  final String type;

  const AeoPracticeLinkModel({
    required this.label,
    required this.to,
    required this.type,
  });

  factory AeoPracticeLinkModel.fromJson(Map<String, dynamic> json) {
    return AeoPracticeLinkModel(
      label: json['label']?.toString() ?? 'Practice',
      to: json['to']?.toString() ?? '/technologies',
      type: json['type']?.toString() ?? 'quiz',
    );
  }
}

class AeoQuestionModel {
  final String slug;
  final String question;
  final String? seoTitle;
  final String? seoDescription;
  final String track;
  final String trackId;
  final String difficulty;
  final int readingTimeMinutes;
  final String directAnswer;
  final List<String> keyTakeaways;
  final List<AeoSectionModel> detailedExplanation;
  final String? practicalExample;
  final AeoCodeExampleModel? codeExample;
  final List<AeoPracticeLinkModel> practiceLinks;
  final List<String> keywords;

  const AeoQuestionModel({
    required this.slug,
    required this.question,
    this.seoTitle,
    this.seoDescription,
    required this.track,
    required this.trackId,
    required this.difficulty,
    required this.readingTimeMinutes,
    required this.directAnswer,
    this.keyTakeaways = const [],
    this.detailedExplanation = const [],
    this.practicalExample,
    this.codeExample,
    this.practiceLinks = const [],
    this.keywords = const [],
  });

  factory AeoQuestionModel.fromJson(Map<String, dynamic> json) {
    return AeoQuestionModel(
      slug: json['slug']?.toString() ?? '',
      question: json['question']?.toString() ?? '',
      seoTitle: json['seoTitle']?.toString(),
      seoDescription: json['seoDescription']?.toString(),
      track: json['track']?.toString() ?? 'Programming',
      trackId: json['trackId']?.toString() ?? 'coding-practice',
      difficulty: json['difficulty']?.toString() ?? 'Beginner',
      readingTimeMinutes:
          int.tryParse(json['readingTimeMinutes']?.toString() ?? '4') ?? 4,
      directAnswer: json['directAnswer']?.toString() ?? '',
      keyTakeaways: (json['keyTakeaways'] as List<dynamic>? ?? const [])
          .map((e) => e.toString())
          .toList(),
      detailedExplanation:
          (json['detailedExplanation'] as List<dynamic>? ?? const [])
              .whereType<Map<String, dynamic>>()
              .map(AeoSectionModel.fromJson)
              .toList(),
      practicalExample: json['practicalExample']?.toString(),
      codeExample: json['codeExample'] is Map<String, dynamic>
          ? AeoCodeExampleModel.fromJson(
              json['codeExample'] as Map<String, dynamic>,
            )
          : null,
      practiceLinks: (json['practiceLinks'] as List<dynamic>? ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(AeoPracticeLinkModel.fromJson)
          .toList(),
      keywords: (json['keywords'] as List<dynamic>? ?? const [])
          .map((e) => e.toString())
          .toList(),
    );
  }
}

class AeoQuestionsResponse {
  final List<AeoTrackModel> tracks;
  final List<AeoQuestionModel> questions;

  const AeoQuestionsResponse({
    required this.tracks,
    required this.questions,
  });
}

class AeoQuestionDetailResponse {
  final AeoQuestionModel question;
  final List<AeoQuestionModel> relatedQuestions;

  const AeoQuestionDetailResponse({
    required this.question,
    required this.relatedQuestions,
  });
}

class AeoFaqItemModel {
  final String question;
  final String answer;

  const AeoFaqItemModel({
    required this.question,
    required this.answer,
  });

  factory AeoFaqItemModel.fromJson(Map<String, dynamic> json) {
    return AeoFaqItemModel(
      question: json['question']?.toString() ?? '',
      answer: json['answer']?.toString() ?? '',
    );
  }
}
