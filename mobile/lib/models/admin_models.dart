import 'user_model.dart';

class AdminStatsModel {
  final int totalUsers;
  final int totalTechnologies;
  final int totalQuestions;
  final int totalAttempts;
  final int totalCertificates;
  final int passedAttempts;
  final int failedAttempts;
  final double averageScore;

  const AdminStatsModel({
    this.totalUsers = 0,
    this.totalTechnologies = 0,
    this.totalQuestions = 0,
    this.totalAttempts = 0,
    this.totalCertificates = 0,
    this.passedAttempts = 0,
    this.failedAttempts = 0,
    this.averageScore = 0.0,
  });

  factory AdminStatsModel.fromJson(Map<String, dynamic> json) {
    return AdminStatsModel(
      totalUsers: int.tryParse(json['totalUsers']?.toString() ?? '0') ?? 0,
      totalTechnologies: int.tryParse(json['totalTechnologies']?.toString() ?? '0') ?? 0,
      totalQuestions: int.tryParse(json['totalQuestions']?.toString() ?? '0') ?? 0,
      totalAttempts: int.tryParse(json['totalAttempts']?.toString() ?? '0') ?? 0,
      totalCertificates: int.tryParse(json['totalCertificates']?.toString() ?? '0') ?? 0,
      passedAttempts: int.tryParse(json['passedAttempts']?.toString() ?? '0') ?? 0,
      failedAttempts: int.tryParse(json['failedAttempts']?.toString() ?? '0') ?? 0,
      averageScore: double.tryParse(json['averageScore']?.toString() ?? '0') ?? 0.0,
    );
  }
}

class AdminRecentAttemptModel {
  final String id;
  final String userName;
  final String userEmail;
  final String category;
  final int session;
  final int score;
  final int total;
  final int percentage;
  final bool passed;
  final String createdAt;

  const AdminRecentAttemptModel({
    required this.id,
    required this.userName,
    required this.userEmail,
    required this.category,
    this.session = 1,
    required this.score,
    required this.total,
    required this.percentage,
    required this.passed,
    required this.createdAt,
  });

  factory AdminRecentAttemptModel.fromJson(Map<String, dynamic> json) {
    return AdminRecentAttemptModel(
      id: json['id']?.toString() ?? '',
      userName: json['userName']?.toString() ?? 'Anonymous Learner',
      userEmail: json['userEmail']?.toString() ?? '',
      category: json['category']?.toString() ?? 'General',
      session: int.tryParse(json['session']?.toString() ?? '1') ?? 1,
      score: int.tryParse(json['score']?.toString() ?? '0') ?? 0,
      total: int.tryParse(json['total']?.toString() ?? '0') ?? 0,
      percentage: int.tryParse(json['percentage']?.toString() ?? '0') ?? 0,
      passed: json['passed'] == true,
      createdAt: json['createdAt']?.toString() ?? '',
    );
  }
}

class AdminDashboardModel {
  final AdminStatsModel stats;
  final List<AdminRecentAttemptModel> recentAttempts;
  final List<UserModel> recentUsers;

  const AdminDashboardModel({
    this.stats = const AdminStatsModel(),
    this.recentAttempts = const [],
    this.recentUsers = const [],
  });

  factory AdminDashboardModel.fromJson(Map<String, dynamic> json) {
    final rawStats = json['stats'] as Map<String, dynamic>? ?? {};
    final rawAttempts = json['recentAttempts'] as List? ?? [];
    final rawUsers = json['recentUsers'] as List? ?? [];

    return AdminDashboardModel(
      stats: AdminStatsModel.fromJson(rawStats),
      recentAttempts: rawAttempts
          .map((a) => AdminRecentAttemptModel.fromJson(a as Map<String, dynamic>))
          .toList(),
      recentUsers: rawUsers
          .map((u) => UserModel.fromJson(u as Map<String, dynamic>))
          .toList(),
    );
  }
}

class CategoryCoverageItem {
  final String id;
  final String name;
  final bool isEnabled;
  final int directQuestionCount;
  final int questionCount;
  final String? coveredByAlias;
  final bool hasStarterPack;
  final String? starterPackName;
  final int starterPackCount;
  final bool isCombinedTrack;
  final bool isDuplicateAlias;
  final bool missingCategoryRecord;
  final String recommendedAction;

  const CategoryCoverageItem({
    required this.id,
    required this.name,
    this.isEnabled = true,
    this.directQuestionCount = 0,
    this.questionCount = 0,
    this.coveredByAlias,
    this.hasStarterPack = false,
    this.starterPackName,
    this.starterPackCount = 0,
    this.isCombinedTrack = false,
    this.isDuplicateAlias = false,
    this.missingCategoryRecord = false,
    this.recommendedAction = 'generate',
  });

  bool get canDisable =>
      id.isNotEmpty &&
      !id.startsWith('mem_cat_') &&
      !id.startsWith('cat_') &&
      !id.startsWith('pack_') &&
      !missingCategoryRecord;

  factory CategoryCoverageItem.fromJson(Map<String, dynamic> json) {
    return CategoryCoverageItem(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      isEnabled: json['isEnabled'] != false,
      directQuestionCount:
          int.tryParse(json['directQuestionCount']?.toString() ?? '0') ?? 0,
      questionCount:
          int.tryParse(json['questionCount']?.toString() ?? '0') ?? 0,
      coveredByAlias: json['coveredByAlias']?.toString(),
      hasStarterPack: json['hasStarterPack'] == true,
      starterPackName: json['starterPackName']?.toString(),
      starterPackCount:
          int.tryParse(json['starterPackCount']?.toString() ?? '0') ?? 0,
      isCombinedTrack: json['isCombinedTrack'] == true,
      isDuplicateAlias: json['isDuplicateAlias'] == true,
      missingCategoryRecord: json['missingCategoryRecord'] == true,
      recommendedAction: json['recommendedAction']?.toString() ?? 'generate',
    );
  }
}

class QuestionCoverageSummary {
  final int totalCategories;
  final int populatedCount;
  final int emptyCount;
  final int lowCoverageCount;
  final int unusedOrDuplicateCount;
  final List<CategoryCoverageItem> emptyCategories;
  final List<CategoryCoverageItem> lowCoverageCategories;
  final List<CategoryCoverageItem> unusedOrDuplicateCategories;

  const QuestionCoverageSummary({
    this.totalCategories = 0,
    this.populatedCount = 0,
    this.emptyCount = 0,
    this.lowCoverageCount = 0,
    this.unusedOrDuplicateCount = 0,
    this.emptyCategories = const [],
    this.lowCoverageCategories = const [],
    this.unusedOrDuplicateCategories = const [],
  });

  List<CategoryCoverageItem> get seedableEmptyCategories => emptyCategories
      .where((c) => c.hasStarterPack && (c.starterPackName?.isNotEmpty ?? false))
      .toList();

  List<CategoryCoverageItem> get seedableLowCoverageCategories =>
      lowCoverageCategories
          .where((c) => c.hasStarterPack && (c.starterPackName?.isNotEmpty ?? false))
          .toList();

  List<CategoryCoverageItem> get seedableTargetCategories {
    final seen = <String>{};
    final result = <CategoryCoverageItem>[];
    for (final item in [...seedableEmptyCategories, ...seedableLowCoverageCategories]) {
      final key = item.starterPackName ?? item.name;
      if (seen.add(key)) result.add(item);
    }
    return result;
  }

  List<CategoryCoverageItem> get combinedGapCategories {
    final seen = <String>{};
    final result = <CategoryCoverageItem>[];
    for (final item in [
      ...emptyCategories,
      ...seedableLowCoverageCategories,
      ...unusedOrDuplicateCategories,
    ]) {
      final key = item.id.isNotEmpty ? item.id : item.name;
      if (seen.add(key)) result.add(item);
    }
    return result;
  }

  factory QuestionCoverageSummary.fromJson(Map<String, dynamic> json) {
    final rawEmpty = json['emptyCategories'] as List? ?? [];
    final rawLow = json['lowCoverageCategories'] as List? ?? [];
    final rawUnused = json['unusedOrDuplicateCategories'] as List? ?? [];
    return QuestionCoverageSummary(
      totalCategories:
          int.tryParse(json['totalCategories']?.toString() ?? '0') ?? 0,
      populatedCount:
          int.tryParse(json['populatedCount']?.toString() ?? '0') ?? 0,
      emptyCount: int.tryParse(json['emptyCount']?.toString() ?? '0') ?? 0,
      lowCoverageCount:
          int.tryParse(json['lowCoverageCount']?.toString() ?? '0') ?? 0,
      unusedOrDuplicateCount:
          int.tryParse(json['unusedOrDuplicateCount']?.toString() ?? '0') ?? 0,
      emptyCategories: rawEmpty
          .whereType<Map<String, dynamic>>()
          .map(CategoryCoverageItem.fromJson)
          .toList(),
      lowCoverageCategories: rawLow
          .whereType<Map<String, dynamic>>()
          .map(CategoryCoverageItem.fromJson)
          .toList(),
      unusedOrDuplicateCategories: rawUnused
          .whereType<Map<String, dynamic>>()
          .map(CategoryCoverageItem.fromJson)
          .toList(),
    );
  }
}
