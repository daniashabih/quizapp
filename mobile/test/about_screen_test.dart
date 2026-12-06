import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hangbug/core/constants/brand_knowledge_base.dart';
import 'package:hangbug/screens/legal/about_screen.dart';

void main() {
  testWidgets(
      'AboutScreen renders canonical brand knowledge and editorial trust info',
      (WidgetTester tester) async {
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

    expect(find.text('About Hangbug'), findsWidgets);
    expect(find.text(BrandKnowledgeBase.brandDescription), findsOneWidget);
    expect(find.text('Platform Quick Facts'), findsOneWidget);
    expect(find.text('Topic-Based Learning Resources'), findsOneWidget);

    await tester.scrollUntilVisible(
      find.text('Editorial Guidelines & Content Trust'),
      300,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Editorial Guidelines & Content Trust'), findsOneWidget);
    expect(
      find.text('Authored by: ${BrandKnowledgeBase.defaultAuthor}'),
      findsOneWidget,
    );
  });
}
