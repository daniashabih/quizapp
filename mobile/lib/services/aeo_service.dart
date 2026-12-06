import '../core/constants/api_endpoints.dart';
import '../core/network/api_client.dart';
import '../models/aeo_question_model.dart';

class AeoService {
  final ApiClient apiClient;

  AeoService({required this.apiClient});

  Future<AeoQuestionsResponse> getQuestions({
    String? track,
    String? query,
  }) async {
    final params = <String, dynamic>{};
    if (track != null && track.isNotEmpty && track != 'all') {
      params['track'] = track;
    }
    if (query != null && query.trim().isNotEmpty) {
      params['q'] = query.trim();
    }

    final response = await apiClient.get(
      ApiEndpoints.aeoQuestions,
      queryParameters: params.isEmpty ? null : params,
    );
    final data = response.data as Map<String, dynamic>;
    final tracks = (data['tracks'] as List<dynamic>? ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(AeoTrackModel.fromJson)
        .toList();
    final questions = (data['questions'] as List<dynamic>? ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(AeoQuestionModel.fromJson)
        .toList();

    return AeoQuestionsResponse(tracks: tracks, questions: questions);
  }

  Future<AeoQuestionDetailResponse> getQuestionBySlug(String slug) async {
    final response = await apiClient.get(ApiEndpoints.aeoQuestionBySlug(slug));
    final data = response.data as Map<String, dynamic>;
    final question = AeoQuestionModel.fromJson(
      data['question'] as Map<String, dynamic>,
    );
    final related = (data['relatedQuestions'] as List<dynamic>? ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(AeoQuestionModel.fromJson)
        .toList();

    return AeoQuestionDetailResponse(
      question: question,
      relatedQuestions: related,
    );
  }

  Future<List<AeoFaqItemModel>> getFaqs(
    String pageKey, {
    Map<String, dynamic>? queryParameters,
  }) async {
    final response = await apiClient.get(
      ApiEndpoints.aeoFaqs(pageKey),
      queryParameters: queryParameters,
    );
    final data = response.data as Map<String, dynamic>;
    return (data['faqs'] as List<dynamic>? ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(AeoFaqItemModel.fromJson)
        .where((item) => item.question.isNotEmpty && item.answer.isNotEmpty)
        .toList();
  }
}
