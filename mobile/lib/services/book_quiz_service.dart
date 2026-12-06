import 'dart:io';
import 'dart:math' as math;
import 'dart:typed_data';
import 'package:dio/dio.dart';
import '../core/constants/api_endpoints.dart';
import '../core/network/api_client.dart';
import '../models/book_quiz_model.dart';

class BookQuizService {
  static const int chunkThresholdBytes = 3 * 1024 * 1024;
  static const int chunkSizeBytes = 2 * 1024 * 1024;

  final ApiClient apiClient;

  BookQuizService({required this.apiClient});

  Future<List<BookQuizJobModel>> listJobs({String category = 'all'}) async {
    final response = await apiClient.get(
      ApiEndpoints.adminBookQuizJobs,
      queryParameters: category != 'all' ? {'category': category} : null,
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    final list = data['jobs'] as List? ?? const [];
    return list
        .whereType<Map<String, dynamic>>()
        .map(BookQuizJobModel.fromJson)
        .toList();
  }

  Future<BookQuizJobModel> getJobDetails(String jobId) async {
    final response = await apiClient.get(ApiEndpoints.adminBookQuizJob(jobId));
    final data = response.data as Map<String, dynamic>? ?? const {};
    final jobMap = data['job'] as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(jobMap);
  }

  Future<BookQuizJobModel> uploadPdf({
    String? filePath,
    Uint8List? bytes,
    required String fileName,
    required int fileSize,
    required String category,
    int targetPerSession = 50,
    void Function(int percent)? onProgress,
  }) async {
    final longTimeout = Options(
      sendTimeout: const Duration(seconds: 90),
      receiveTimeout: const Duration(seconds: 90),
    );

    if (fileSize <= chunkThresholdBytes) {
      final MultipartFile multipart;
      if (filePath != null && filePath.isNotEmpty) {
        multipart = await MultipartFile.fromFile(filePath, filename: fileName);
      } else if (bytes != null) {
        multipart = MultipartFile.fromBytes(bytes, filename: fileName);
      } else {
        throw Exception('No PDF file data available for upload.');
      }

      final formData = FormData.fromMap({
        'file': multipart,
        'category': category,
        'targetPerSession': targetPerSession.toString(),
      });

      final response = await apiClient.post(
        ApiEndpoints.adminBookQuizUpload,
        data: formData,
        options: longTimeout,
      );
      onProgress?.call(100);
      final data = response.data as Map<String, dynamic>? ?? const {};
      return BookQuizJobModel.fromJson(data['job'] as Map<String, dynamic>);
    }

    // Chunked upload for PDFs over 3 MB (respecting Vercel 4.5 MB body limit)
    final totalParts = (fileSize / chunkSizeBytes).ceil();
    final initRes = await apiClient.post(
      ApiEndpoints.adminBookQuizInitUpload,
      data: {
        'fileName': fileName,
        'fileSize': fileSize,
        'mimeType': 'application/pdf',
        'totalParts': totalParts,
        'category': category,
        'targetPerSession': targetPerSession,
      },
      options: Options(receiveTimeout: const Duration(seconds: 30)),
    );

    final initData = initRes.data as Map<String, dynamic>? ?? const {};
    final initJob = BookQuizJobModel.fromJson(
      initData['job'] as Map<String, dynamic>,
    );

    if (filePath != null && filePath.isNotEmpty) {
      final raf = await File(filePath).open();
      try {
        for (int partIdx = 0; partIdx < totalParts; partIdx++) {
          final start = partIdx * chunkSizeBytes;
          final len = math.min(chunkSizeBytes, fileSize - start);
          await raf.setPosition(start);
          final chunkBytes = await raf.read(len);

          final formData = FormData.fromMap({
            'chunk': MultipartFile.fromBytes(
              chunkBytes,
              filename: '$fileName.part$partIdx',
            ),
            'partIndex': partIdx.toString(),
          });

          await apiClient.post(
            ApiEndpoints.adminBookQuizUploadPart(initJob.id),
            data: formData,
            options: longTimeout,
          );
          onProgress?.call((((partIdx + 1) / totalParts) * 100).round());
        }
      } finally {
        await raf.close();
      }
    } else if (bytes != null) {
      for (int partIdx = 0; partIdx < totalParts; partIdx++) {
        final start = partIdx * chunkSizeBytes;
        final end = math.min(bytes.length, start + chunkSizeBytes);
        final slice = bytes.sublist(start, end);

        final formData = FormData.fromMap({
          'chunk': MultipartFile.fromBytes(
            slice,
            filename: '$fileName.part$partIdx',
          ),
          'partIndex': partIdx.toString(),
        });

        await apiClient.post(
          ApiEndpoints.adminBookQuizUploadPart(initJob.id),
          data: formData,
          options: longTimeout,
        );
        onProgress?.call((((partIdx + 1) / totalParts) * 100).round());
      }
    } else {
      throw Exception('Unable to read selected PDF bytes.');
    }

    final finalRes = await apiClient.post(
      ApiEndpoints.adminBookQuizFinalizeUpload(initJob.id),
      data: const {},
      options: Options(receiveTimeout: const Duration(seconds: 60)),
    );
    final finalData = finalRes.data as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(finalData['job'] as Map<String, dynamic>);
  }

  Future<BookQuizStepResult> runExtractStep(String jobId) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizExtractStep(jobId),
      data: const {},
      options: Options(receiveTimeout: const Duration(seconds: 60)),
    );
    return BookQuizStepResult.fromJson(
      response.data as Map<String, dynamic>? ?? const {},
    );
  }

  Future<BookQuizJobModel> startGeneration(String jobId) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizStart(jobId),
      data: const {},
      options: Options(receiveTimeout: const Duration(seconds: 25)),
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(data['job'] as Map<String, dynamic>);
  }

  Future<BookQuizStepResult> runGenerationStep(String jobId) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizStep(jobId),
      data: const {},
      options: Options(receiveTimeout: const Duration(seconds: 60)),
    );
    return BookQuizStepResult.fromJson(
      response.data as Map<String, dynamic>? ?? const {},
    );
  }

  Future<BookQuizJobModel> pauseGeneration(String jobId) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizPause(jobId),
      data: const {},
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(data['job'] as Map<String, dynamic>);
  }

  Future<BookQuizJobModel> resumeGeneration(String jobId) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizResume(jobId),
      data: const {},
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(data['job'] as Map<String, dynamic>);
  }

  Future<BookQuizJobModel> retrySession(String jobId, int sessionNumber) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizRetrySession(jobId, sessionNumber),
      data: const {},
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(data['job'] as Map<String, dynamic>);
  }

  Future<List<BookQuizStagedQuestionModel>> getJobQuestions(
    String jobId, {
    String session = 'all',
    String difficulty = 'all',
    String approved = 'all',
    String search = '',
  }) async {
    final response = await apiClient.get(
      ApiEndpoints.adminBookQuizQuestions(jobId),
      queryParameters: {
        'session': session,
        'difficulty': difficulty,
        'approved': approved,
        if (search.trim().isNotEmpty) 'search': search.trim(),
      },
      options: Options(receiveTimeout: const Duration(seconds: 25)),
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    final list = data['questions'] as List? ?? const [];
    return list
        .whereType<Map<String, dynamic>>()
        .map(BookQuizStagedQuestionModel.fromJson)
        .toList();
  }

  Future<BookQuizStagedQuestionModel> updateStagedQuestion(
    String jobId,
    int sessionNumber,
    String uid,
    Map<String, dynamic> patch,
  ) async {
    final response = await apiClient.patch(
      ApiEndpoints.adminBookQuizUpdateQuestion(jobId, sessionNumber, uid),
      data: patch,
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    return BookQuizStagedQuestionModel.fromJson(
      data['question'] as Map<String, dynamic>,
    );
  }

  Future<BookQuizUploadDbResult> uploadApprovedQuestions(
    String jobId, {
    dynamic sessionNumber = 'all',
  }) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizUploadQuestions(jobId),
      data: {'sessionNumber': sessionNumber},
      options: Options(receiveTimeout: const Duration(seconds: 60)),
    );
    return BookQuizUploadDbResult.fromJson(
      response.data as Map<String, dynamic>? ?? const {},
    );
  }

  Future<BookQuizJobModel> cancelProcessing(String jobId) async {
    final response = await apiClient.post(
      ApiEndpoints.adminBookQuizCancel(jobId),
      data: const {},
    );
    final data = response.data as Map<String, dynamic>? ?? const {};
    return BookQuizJobModel.fromJson(data['job'] as Map<String, dynamic>);
  }

  Future<void> deleteJob(String jobId) async {
    await apiClient.delete(ApiEndpoints.adminBookQuizJob(jobId));
  }
}
