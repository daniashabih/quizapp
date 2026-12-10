import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:hangbug/models/category_model.dart';
import 'package:hangbug/models/question_model.dart';
import 'package:hangbug/providers/core_providers.dart';
import 'package:hangbug/providers/dashboard_provider.dart';
import 'package:hangbug/repositories/quiz_repository.dart';
import 'package:hangbug/screens/explore/explore_screen.dart';
import 'package:hangbug/screens/quiz/quiz_screen.dart';

class _DartAzureAgileStubQuizRepository implements QuizRepository {
  static const String categoryName = 'Dart, Azure, Agile';

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);

  @override
  Future<List<CategoryModel>> getCategories() async {
    return const [
      CategoryModel(
        id: 'cat_dart_azure_agile',
        name: categoryName,
        questionCount: 15,
        sessions: [1],
        isEnabled: true,
      ),
    ];
  }

  @override
  Future<List<CategorySessionInfo>> getCategorySessionDetails(
    String categoryName,
  ) async {
    return const [
      CategorySessionInfo(
        session: 1,
        title: 'Session 1',
        count: 15,
      ),
    ];
  }

  @override
  Future<List<QuestionModel>> getQuestions({
    required String category,
    int? session,
  }) async {
    return const [
      QuestionModel(
        id: 'daa_s1_q1',
        category: categoryName,
        session: 1,
        questionText:
            'Which of the following statements are true?\na. An identifier can have set of characters\nb. An identifier cannot contain any spaces\nc. An identifier can be duplicated\nd. Identifiers can have special characters',
        options: [
          'a, b, and c',
          'a, c, and d',
          'a, b, and d',
          'b, c, and d',
        ],
        correctAnswer: 'a, b, and d',
        explanation:
            r'In Dart, identifiers can contain characters and special characters ($ and _), cannot contain spaces, and cannot be duplicated in the same scope.',
      ),
    ];
  }

  @override
  Future<Map<String, dynamic>?> startOrResumeAttempt({
    required String category,
    required int session,
    List<Map<String, dynamic>>? questionsSnapshot,
    int? totalQuestions,
    bool forceNew = false,
    bool checkOnly = false,
  }) async {
    return null;
  }

  @override
  Future<bool> updateAttemptProgress(
    String attemptId, {
    required int currentQuestionIndex,
    required Map<String, dynamic> answers,
    List<String>? flaggedQuestions,
    int? score,
    int? answeredCount,
    double? progressPercentage,
    String? status,
  }) async {
    return true;
  }
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets(
    'ExploreScreen displays Dart, Azure, Agile under Mobile and Cloud & Data filters and opens Session 1 selector',
    (tester) async {
      final stubRepo = _DartAzureAgileStubQuizRepository();

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            quizRepositoryProvider.overrideWithValue(stubRepo),
            categoriesProvider.overrideWith((ref) => stubRepo.getCategories()),
          ],
          child: const MaterialApp(
            home: ExploreScreen(),
          ),
        ),
      );

      await tester.pumpAndSettle();

      expect(
        find.text(_DartAzureAgileStubQuizRepository.categoryName),
        findsOneWidget,
      );
      expect(find.text('15 Questions'), findsOneWidget);

      await tester.tap(find.text('Mobile'));
      await tester.pumpAndSettle();
      expect(
        find.text(_DartAzureAgileStubQuizRepository.categoryName),
        findsOneWidget,
      );

      await tester.tap(find.text('Cloud & Data'));
      await tester.pumpAndSettle();
      expect(
        find.text(_DartAzureAgileStubQuizRepository.categoryName),
        findsOneWidget,
      );

      await tester.tap(
        find.text(_DartAzureAgileStubQuizRepository.categoryName),
      );
      await tester.pumpAndSettle();

      expect(find.text('1 Session · 15 Qs'), findsOneWidget);
      expect(find.text('Session 1 (15)'), findsOneWidget);
      expect(find.textContaining('All Sessions'), findsNothing);
    },
  );

  testWidgets('QuizScreen renders Dart, Azure, Agile multi-line question cleanly', (
    tester,
  ) async {
    final stubRepo = _DartAzureAgileStubQuizRepository();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          quizRepositoryProvider.overrideWithValue(stubRepo),
        ],
        child: const MaterialApp(
          home: QuizScreen(
            category: _DartAzureAgileStubQuizRepository.categoryName,
            session: 1,
          ),
        ),
      ),
    );

    await tester.pumpAndSettle();

    expect(
      find.text(_DartAzureAgileStubQuizRepository.categoryName),
      findsOneWidget,
    );
    expect(
      find.textContaining('Which of the following statements are true?'),
      findsOneWidget,
    );
    expect(find.text('a, b, and d'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
