import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hangbug/models/quiz_result_model.dart';
import 'package:hangbug/screens/results/result_screen.dart';
import 'package:hangbug/services/analytics_service.dart';

void main() {
  test('AnalyticsService sanitizes PII and sensitive quiz payload keys', () {
    AnalyticsService.clearRecentEvents();

    AnalyticsService.trackEvent('quiz_complete', {
      'quiz_category': 'JavaScript',
      'percentage': 85,
      'email': 'student@example.com',
      'password': 'SecretPassword1',
      'learner_name': 'Jane Doe',
      'token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sig',
      'answer_text': 'const x = 1',
      'note': 'contact student@example.com',
    });

    expect(AnalyticsService.recentEvents.length, 1);
    final params =
        AnalyticsService.recentEvents.first['params'] as Map<String, Object>;
    expect(params['quiz_category'], 'JavaScript');
    expect(params['percentage'], 85);
    expect(params.containsKey('email'), isFalse);
    expect(params.containsKey('password'), isFalse);
    expect(params.containsKey('learner_name'), isFalse);
    expect(params.containsKey('token'), isFalse);
    expect(params.containsKey('answer_text'), isFalse);
    expect(params.containsKey('note'), isFalse);
  });

  test('AnalyticsService records all canonical SXO events', () {
    AnalyticsService.clearRecentEvents();

    AnalyticsService.trackPageView(screenName: 'home', routePath: '/home');
    AnalyticsService.trackTechnologyView(
      technologyName: 'HTML',
      questionCount: 845,
    );
    AnalyticsService.trackQuizStart(category: 'HTML', session: 1);
    AnalyticsService.trackQuizComplete(
      category: 'HTML',
      session: 1,
      score: 9,
      totalQuestions: 10,
      percentage: 90,
      passed: true,
    );
    AnalyticsService.trackSignUp(method: 'email');
    AnalyticsService.trackLogin(method: 'email');
    AnalyticsService.trackGameStart(slug: 'find-the-bug', name: 'Find The Bug');
    AnalyticsService.trackCertificateView(category: 'HTML', percentage: 90);

    final recordedNames =
        AnalyticsService.recentEvents.map((e) => e['event']).toSet();
    expect(
      recordedNames,
      containsAll([
        'page_view',
        'technology_view',
        'quiz_start',
        'quiz_complete',
        'sign_up',
        'login',
        'game_start',
        'certificate_view',
      ]),
    );
  });

  testWidgets('ResultScreen displays certificate progress hint and next learning steps',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    const result = QuizResultModel(
      id: 'res-test-1',
      score: 15,
      total: 20,
      percentage: 75,
      category: 'HTML',
      session: 1,
      passed: true,
      isEligibleForCertificate: false,
    );

    await tester.pumpWidget(
      MaterialApp(
        home: ResultScreen(result: result),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Recommended Next Learning Steps'), findsOneWidget);
    expect(find.text('Continue to Session 2'), findsOneWidget);
    expect(find.text('Coding Games'), findsOneWidget);
    expect(find.text('Other Tracks'), findsOneWidget);
    expect(find.textContaining('5% more'), findsOneWidget);
  });
}
