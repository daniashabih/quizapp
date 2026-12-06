import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/book_quiz_model.dart';
import '../services/book_quiz_service.dart';
import 'core_providers.dart';

final bookQuizServiceProvider = Provider<BookQuizService>((ref) {
  final client = ref.watch(apiClientProvider);
  return BookQuizService(apiClient: client);
});

final bookQuizJobsProvider = FutureProvider.autoDispose<List<BookQuizJobModel>>((ref) async {
  final service = ref.watch(bookQuizServiceProvider);
  return await service.listJobs();
});
