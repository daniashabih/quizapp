import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/aeo_question_model.dart';
import '../services/aeo_service.dart';
import 'core_providers.dart';

final aeoServiceProvider = Provider<AeoService>((ref) {
  final client = ref.watch(apiClientProvider);
  return AeoService(apiClient: client);
});

final aeoQuestionsCatalogProvider = FutureProvider<AeoQuestionsResponse>((ref) async {
  final service = ref.watch(aeoServiceProvider);
  return service.getQuestions();
});

final aeoQuestionDetailProvider =
    FutureProvider.family<AeoQuestionDetailResponse, String>((ref, slug) async {
  final service = ref.watch(aeoServiceProvider);
  return service.getQuestionBySlug(slug);
});

final aeoFaqsProvider =
    FutureProvider.family<List<AeoFaqItemModel>, String>((ref, pageKey) async {
  final service = ref.watch(aeoServiceProvider);
  try {
    final items = await service.getFaqs(pageKey);
    if (items.isNotEmpty) return items;
  } catch (_) {
    // Graceful fallback when offline
  }
  return _fallbackFaqsForPage(pageKey);
});

List<AeoFaqItemModel> _fallbackFaqsForPage(String pageKey) {
  switch (pageKey) {
    case 'home':
      return const [
        AeoFaqItemModel(
          question: 'Where can I practice programming quizzes online for free?',
          answer:
              'Hangbug lets you practice free, session-based programming quizzes across HTML, JavaScript, React, PHP, Laravel, MySQL, MongoDB, Python, Dart, C#, and more with instant explanations.',
        ),
        AeoFaqItemModel(
          question: 'Can I sync my quiz progress between Web and Android?',
          answer:
              'Yes. Signing in with the same Hangbug account keeps your saved attempts, results, leaderboard XP, and completion certificates synchronized across web and Android.',
        ),
      ];
    case 'technologies':
      return const [
        AeoFaqItemModel(
          question: 'How are Hangbug programming quiz sessions organized?',
          answer:
              'Each active technology track groups published multiple-choice questions into focused topic sessions with immediate answer checking and clear explanations.',
        ),
        AeoFaqItemModel(
          question: 'Can I pause a technology quiz and resume it later?',
          answer:
              'Yes. Save an in-progress attempt anytime and resume from the exact question where you stopped on either Android or hangbug.com.',
        ),
      ];
    case 'games':
      return const [
        AeoFaqItemModel(
          question: 'How do interactive coding games improve real programming skills?',
          answer:
              'Coding games train bug detection, mental output tracing, algorithmic block ordering, SQL query writing, and developer syntax typing speed.',
        ),
      ];
    case 'missing-code':
      return const [
        AeoFaqItemModel(
          question: 'How does Missing Code improve syntax recall?',
          answer:
              'By masking critical keywords, operators, and method tokens, Missing Code forces active syntax recall rather than passive recognition.',
        ),
        AeoFaqItemModel(
          question: 'What happens when I pick the wrong token in Missing Code?',
          answer:
              'You get immediate verification feedback so you see why the correct keyword or operator is required to compile and run cleanly.',
        ),
      ];
    default:
      return const [];
  }
}
