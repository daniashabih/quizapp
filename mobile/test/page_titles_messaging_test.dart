import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hangbug/core/constants/app_strings.dart';
import 'package:hangbug/core/constants/brand_knowledge_base.dart';
import 'package:hangbug/screens/legal/about_screen.dart';
import 'package:hangbug/widgets/learning_footer.dart';

void main() {
  test(
    'BrandKnowledgeBase and AppStrings highlight interactive quizzes, free practice, and certificates',
    () {
      expect(
        BrandKnowledgeBase.officialTitle,
        equals('Hangbug: Free Interactive Quizzes, Practice & Certificates'),
      );
      expect(AppStrings.officialTitle, equals(BrandKnowledgeBase.officialTitle));
      expect(
        BrandKnowledgeBase.valueProposition,
        equals('Interactive Quizzes · Free Practice · Certificates'),
      );
      expect(AppStrings.homeHeroSubtitle.toLowerCase(), contains('free interactive quizzes'));
      expect(AppStrings.homeHeroSubtitle.toLowerCase(), contains('practice'));
      expect(AppStrings.homeHeroSubtitle.toLowerCase(), contains('certificates'));
      expect(AppStrings.exploreSubtitle, equals('Free Interactive Quizzes & Certificates'));
      expect(AppStrings.gamesSubtitle, equals('Free Interactive Coding Practice'));
      expect(AppStrings.certificatesSubtitle, equals('Free Interactive Quiz Credentials'));
      expect(AppStrings.leaderboardSubtitle, equals('Free Quiz Rankings & Certificates'));
      expect(AppStrings.questionsSubtitle, equals('Free Interactive Quiz Practice'));
    },
  );

  testWidgets('AboutScreen and LearningFooter surface rewritten cross-platform messaging', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      const MaterialApp(
        home: AboutScreen(),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text(BrandKnowledgeBase.officialTitle), findsOneWidget);

    await tester.pumpWidget(
      const ProviderScope(
        child: MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: LearningFooter(categories: []),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Learn. Practice. Challenge Yourself.'), findsOneWidget);
    expect(
      find.text(
        'Programming quizzes, coding practice, and developer games for learners.',
      ),
      findsOneWidget,
    );
  });
}
