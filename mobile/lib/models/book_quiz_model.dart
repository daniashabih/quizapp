int _asInt(dynamic value, [int fallback = 0]) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse(value?.toString() ?? '') ?? fallback;
}

bool _asBool(dynamic value, [bool fallback = false]) {
  if (value is bool) return value;
  if (value is String) {
    final lower = value.toLowerCase().trim();
    if (lower == 'true') return true;
    if (lower == 'false') return false;
  }
  return fallback;
}

String _asString(dynamic value, [String fallback = '']) {
  if (value == null) return fallback;
  return value.toString();
}

List<String> _asStringList(dynamic value) {
  if (value is! List) return const [];
  return value.map((e) => e?.toString() ?? '').where((s) => s.isNotEmpty).toList();
}

class BookQuizSessionModel {
  final String id;
  final String jobId;
  final int sessionNumber;
  final String title;
  final int startPage;
  final int endPage;
  final List<String> topics;
  final int contentCharCount;
  final int targetCount;
  final int generatedCount;
  final int verifiedCount;
  final int rejectedCount;
  final int uploadedCount;
  final int approvedCount;
  final int easyCount;
  final int mediumCount;
  final int hardCount;
  final String status;
  final String verificationStatus;
  final String uploadStatus;
  final int batchAttempts;
  final int consecutiveFailures;
  final String lastError;

  const BookQuizSessionModel({
    required this.id,
    required this.jobId,
    required this.sessionNumber,
    required this.title,
    required this.startPage,
    required this.endPage,
    required this.topics,
    required this.contentCharCount,
    required this.targetCount,
    required this.generatedCount,
    required this.verifiedCount,
    required this.rejectedCount,
    required this.uploadedCount,
    required this.approvedCount,
    required this.easyCount,
    required this.mediumCount,
    required this.hardCount,
    required this.status,
    required this.verificationStatus,
    required this.uploadStatus,
    required this.batchAttempts,
    required this.consecutiveFailures,
    required this.lastError,
  });

  bool get hasUnuploadedApproved => approvedCount > uploadedCount;

  factory BookQuizSessionModel.fromJson(Map<String, dynamic> json) {
    return BookQuizSessionModel(
      id: _asString(json['id']),
      jobId: _asString(json['jobId']),
      sessionNumber: _asInt(json['sessionNumber'], 1),
      title: _asString(json['title'], 'Untitled Session'),
      startPage: _asInt(json['startPage'], 1),
      endPage: _asInt(json['endPage'], 1),
      topics: _asStringList(json['topics']),
      contentCharCount: _asInt(json['contentCharCount']),
      targetCount: _asInt(json['targetCount'], 50),
      generatedCount: _asInt(json['generatedCount']),
      verifiedCount: _asInt(json['verifiedCount']),
      rejectedCount: _asInt(json['rejectedCount']),
      uploadedCount: _asInt(json['uploadedCount']),
      approvedCount: _asInt(json['approvedCount']),
      easyCount: _asInt(json['easyCount']),
      mediumCount: _asInt(json['mediumCount']),
      hardCount: _asInt(json['hardCount']),
      status: _asString(json['status'], 'pending'),
      verificationStatus: _asString(json['verificationStatus'], 'pending'),
      uploadStatus: _asString(json['uploadStatus'], 'not_uploaded'),
      batchAttempts: _asInt(json['batchAttempts']),
      consecutiveFailures: _asInt(json['consecutiveFailures']),
      lastError: _asString(json['lastError']),
    );
  }
}

class BookQuizJobModel {
  final String id;
  final String fileName;
  final int fileSize;
  final String category;
  final int targetPerSession;
  final int totalTargetQuestions;
  final String status;
  final String stageMessage;
  final int totalPages;
  final int extractedPagesCount;
  final bool ocrRequired;
  final int totalSessions;
  final int completedSessions;
  final int failedSessions;
  final int totalQuestionsGenerated;
  final int totalQuestionsVerified;
  final int totalQuestionsRejected;
  final int totalQuestionsUploaded;
  final String uploadStatus;
  final int progressPercent;
  final int? activeSessionNumber;
  final String lastError;
  final String aiProvider;
  final String aiModel;
  final List<BookQuizSessionModel> sessions;

  const BookQuizJobModel({
    required this.id,
    required this.fileName,
    required this.fileSize,
    required this.category,
    required this.targetPerSession,
    required this.totalTargetQuestions,
    required this.status,
    required this.stageMessage,
    required this.totalPages,
    required this.extractedPagesCount,
    required this.ocrRequired,
    required this.totalSessions,
    required this.completedSessions,
    required this.failedSessions,
    required this.totalQuestionsGenerated,
    required this.totalQuestionsVerified,
    required this.totalQuestionsRejected,
    required this.totalQuestionsUploaded,
    required this.uploadStatus,
    required this.progressPercent,
    required this.activeSessionNumber,
    required this.lastError,
    required this.aiProvider,
    required this.aiModel,
    required this.sessions,
  });

  int get totalApprovedCount =>
      sessions.fold(0, (sum, s) => sum + s.approvedCount);

  int get pendingUploadCount {
    final diff = totalApprovedCount - totalQuestionsUploaded;
    return diff > 0 ? diff : 0;
  }

  BookQuizSessionModel? get firstFailedSession {
    for (final s in sessions) {
      if (s.status == 'failed') return s;
    }
    return null;
  }

  factory BookQuizJobModel.fromJson(Map<String, dynamic> json) {
    final rawSessions = json['sessions'] as List? ?? const [];
    return BookQuizJobModel(
      id: _asString(json['id']),
      fileName: _asString(json['fileName'], 'book.pdf'),
      fileSize: _asInt(json['fileSize']),
      category: _asString(json['category'], 'General'),
      targetPerSession: _asInt(json['targetPerSession'], 50),
      totalTargetQuestions: _asInt(json['totalTargetQuestions']),
      status: _asString(json['status'], 'uploaded'),
      stageMessage: _asString(json['stageMessage']),
      totalPages: _asInt(json['totalPages']),
      extractedPagesCount: _asInt(json['extractedPagesCount']),
      ocrRequired: _asBool(json['ocrRequired']),
      totalSessions: _asInt(json['totalSessions']),
      completedSessions: _asInt(json['completedSessions']),
      failedSessions: _asInt(json['failedSessions']),
      totalQuestionsGenerated: _asInt(json['totalQuestionsGenerated']),
      totalQuestionsVerified: _asInt(json['totalQuestionsVerified']),
      totalQuestionsRejected: _asInt(json['totalQuestionsRejected']),
      totalQuestionsUploaded: _asInt(json['totalQuestionsUploaded']),
      uploadStatus: _asString(json['uploadStatus'], 'not_uploaded'),
      progressPercent: _asInt(json['progressPercent']),
      activeSessionNumber: json['activeSessionNumber'] == null
          ? null
          : _asInt(json['activeSessionNumber']),
      lastError: _asString(json['lastError']),
      aiProvider: _asString(json['aiProvider']),
      aiModel: _asString(json['aiModel']),
      sessions: rawSessions
          .whereType<Map<String, dynamic>>()
          .map(BookQuizSessionModel.fromJson)
          .toList(),
    );
  }
}

class BookQuizStagedQuestionModel {
  final String uid;
  final int sessionNumber;
  final String sessionTitle;
  final String questionText;
  final List<String> options;
  final String correctAnswer;
  final String explanation;
  final String topic;
  final String difficulty;
  final String sourcePage;
  final bool approved;
  final bool verified;
  final bool uploaded;

  const BookQuizStagedQuestionModel({
    required this.uid,
    required this.sessionNumber,
    required this.sessionTitle,
    required this.questionText,
    required this.options,
    required this.correctAnswer,
    required this.explanation,
    required this.topic,
    required this.difficulty,
    required this.sourcePage,
    required this.approved,
    required this.verified,
    required this.uploaded,
  });

  factory BookQuizStagedQuestionModel.fromJson(Map<String, dynamic> json) {
    return BookQuizStagedQuestionModel(
      uid: _asString(json['uid']),
      sessionNumber: _asInt(json['sessionNumber'], 1),
      sessionTitle: _asString(json['sessionTitle']),
      questionText: _asString(json['question_text']),
      options: _asStringList(json['options']),
      correctAnswer: _asString(json['correct_answer']),
      explanation: _asString(json['explanation']),
      topic: _asString(json['topic']),
      difficulty: _asString(json['difficulty'], 'Medium'),
      sourcePage: _asString(json['source_page']),
      approved: _asBool(json['approved'], true),
      verified: _asBool(json['verified'], true),
      uploaded: _asBool(json['uploaded'], false),
    );
  }
}

class BookQuizStepResult {
  final bool done;
  final bool paused;
  final bool cancelled;
  final bool locked;
  final bool needsMoreSteps;
  final bool retryable;
  final bool rateLimited;
  final int retryAfterSeconds;
  final String message;
  final BookQuizJobModel? job;

  const BookQuizStepResult({
    required this.done,
    required this.paused,
    required this.cancelled,
    required this.locked,
    required this.needsMoreSteps,
    required this.retryable,
    required this.rateLimited,
    required this.retryAfterSeconds,
    required this.message,
    required this.job,
  });

  factory BookQuizStepResult.fromJson(Map<String, dynamic> json) {
    final jobMap = json['job'] as Map<String, dynamic>?;
    return BookQuizStepResult(
      done: _asBool(json['done']),
      paused: _asBool(json['paused']),
      cancelled: _asBool(json['cancelled']),
      locked: _asBool(json['locked']),
      needsMoreSteps: _asBool(json['needsMoreSteps']),
      retryable: _asBool(json['retryable']),
      rateLimited: _asBool(json['rateLimited']),
      retryAfterSeconds: _asInt(json['retryAfterSeconds'], 5),
      message: _asString(json['message']),
      job: jobMap != null ? BookQuizJobModel.fromJson(jobMap) : null,
    );
  }
}

class BookQuizUploadDbResult {
  final int uploaded;
  final int skippedDuplicates;
  final int skippedInvalid;
  final String category;
  final BookQuizJobModel? job;

  const BookQuizUploadDbResult({
    required this.uploaded,
    required this.skippedDuplicates,
    required this.skippedInvalid,
    required this.category,
    required this.job,
  });

  factory BookQuizUploadDbResult.fromJson(Map<String, dynamic> json) {
    final jobMap = json['job'] as Map<String, dynamic>?;
    return BookQuizUploadDbResult(
      uploaded: _asInt(json['uploaded']),
      skippedDuplicates: _asInt(json['skippedDuplicates']),
      skippedInvalid: _asInt(json['skippedInvalid']),
      category: _asString(json['category']),
      job: jobMap != null ? BookQuizJobModel.fromJson(jobMap) : null,
    );
  }
}
