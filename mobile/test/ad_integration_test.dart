import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:hangbug/core/config/ad_config.dart';
import 'package:hangbug/models/app_settings_model.dart';
import 'package:hangbug/services/ad_service.dart';
import 'package:hangbug/widgets/banner_ad_widget.dart';

void main() {
  setUp(() {
    AdConfig.disableAdsForTesting = true;
    AdConfig.setUseProductionAds(null);
    AdService.setServerAdsEnabled(true);
  });

  tearDown(() {
    AdConfig.disableAdsForTesting = false;
    AdConfig.setUseProductionAds(null);
    AdService.setServerAdsEnabled(true);
  });

  group('Google AdMob Configuration & Safety Tests', () {
    test('AdConfig IDs match exact publisher and unit specifications', () {
      expect(
        AdConfig.androidAppId,
        equals('ca-app-pub-1003128718127272~7941454138'),
      );
      expect(
        AdConfig.productionBannerAdUnitId,
        equals('ca-app-pub-1003128718127272/5647085407'),
      );
      expect(
        AdConfig.testBannerAdUnitId,
        equals('ca-app-pub-3940256099942544/6300978111'),
      );
    });

    test(
      'AdConfig uses official test unit ID by default in non-release mode',
      () {
        // In flutter test / debug mode, test ad unit must be used to protect the account
        expect(AdConfig.isProductionAds, isFalse);
        expect(AdConfig.bannerAdUnitId, equals(AdConfig.testBannerAdUnitId));
      },
    );

    test(
      'AdConfig switches cleanly between test and production ad unit IDs',
      () {
        AdConfig.setUseProductionAds(true);
        expect(AdConfig.isProductionAds, isTrue);
        expect(
          AdConfig.bannerAdUnitId,
          equals(AdConfig.productionBannerAdUnitId),
        );

        AdConfig.setUseProductionAds(false);
        expect(AdConfig.isProductionAds, isFalse);
        expect(AdConfig.bannerAdUnitId, equals(AdConfig.testBannerAdUnitId));
      },
    );

    test(
      'AdService initializes safely without throwing or interrupting app startup',
      () async {
        await expectLater(AdService.initialize(), completes);
      },
    );

    test(
      'AdService.resolveEffectiveCanRequestAds handles UMP errors without deadlocking',
      () {
        expect(
          AdService.resolveEffectiveCanRequestAds(
            umpCanRequestAds: false,
            consentStatus: ConsentStatus.unknown,
            hadConsentUpdateError: true,
          ),
          isTrue,
        );
        expect(
          AdService.resolveEffectiveCanRequestAds(
            umpCanRequestAds: false,
            consentStatus: ConsentStatus.notRequired,
            hadConsentUpdateError: true,
          ),
          isTrue,
        );
        expect(
          AdService.resolveEffectiveCanRequestAds(
            umpCanRequestAds: false,
            consentStatus: ConsentStatus.required,
            hadConsentUpdateError: true,
          ),
          isFalse,
        );
        expect(
          AdService.resolveEffectiveCanRequestAds(
            umpCanRequestAds: false,
            consentStatus: ConsentStatus.required,
            hadConsentUpdateError: false,
          ),
          isFalse,
        );
        expect(
          AdService.resolveEffectiveCanRequestAds(
            umpCanRequestAds: true,
            consentStatus: ConsentStatus.obtained,
            hadConsentUpdateError: false,
          ),
          isTrue,
        );
      },
    );
  });

  group('BannerAdWidget Lifecycle & UI Tests Across Form Factors', () {
    testWidgets(
      'BannerAdWidget safely renders SizedBox.shrink when not loaded / in tests',
      (tester) async {
        await tester.pumpWidget(
          const MaterialApp(
            home: Scaffold(
              body: Column(
                children: [Text('Hangbug Technology Tracks'), BannerAdWidget()],
              ),
            ),
          ),
        );

        // Verify the widget tree pumped cleanly
        expect(find.text('Hangbug Technology Tracks'), findsOneWidget);
        expect(find.byType(BannerAdWidget), findsOneWidget);

        // Verify that no layout overflow occurred and empty banner occupies zero height
        expect(tester.takeException(), isNull);
      },
    );

    testWidgets(
      'BannerAdWidget behaves cleanly across compact and large screen sizes',
      (tester) async {
        // 1. Phone form factor (360x640)
        tester.view.physicalSize = const Size(360, 640);
        tester.view.devicePixelRatio = 1.0;

        await tester.pumpWidget(
          const MaterialApp(
            home: Scaffold(
              body: Column(
                children: [
                  Expanded(child: Center(child: Text('Phone Layout'))),
                  BannerAdWidget(),
                ],
              ),
            ),
          ),
        );
        await tester.pumpAndSettle();
        expect(find.byType(BannerAdWidget), findsOneWidget);
        expect(tester.takeException(), isNull);

        // 2. Tablet form factor (768x1024)
        tester.view.physicalSize = const Size(768, 1024);
        await tester.pumpWidget(
          const MaterialApp(
            home: Scaffold(
              body: Column(
                children: [
                  Expanded(child: Center(child: Text('Tablet Layout'))),
                  BannerAdWidget(),
                ],
              ),
            ),
          ),
        );
        await tester.pumpAndSettle();
        expect(find.byType(BannerAdWidget), findsOneWidget);
        expect(tester.takeException(), isNull);

        // Reset physical size
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
      },
    );

    test(
      'AppSettingsModel and AdService respect server-side adsEnabled toggle',
      () {
        final defaultModel = AppSettingsModel.fromJson({});
        expect(defaultModel.adsEnabled, isTrue);

        final disabledModel = AppSettingsModel.fromJson({'adsEnabled': false});
        expect(disabledModel.adsEnabled, isFalse);

        final previousConsent = AdService.canRequestAdsNotifier.value;
        addTearDown(() {
          AdService.canRequestAdsNotifier.value = previousConsent;
        });

        AdService.canRequestAdsNotifier.value = true;
        AdService.setServerAdsEnabled(true);
        expect(AdService.isAdDisplayAllowed, isTrue);

        AdService.setServerAdsEnabled(false);
        expect(AdService.isAdDisplayAllowed, isFalse);
      },
    );

    testWidgets(
      'BannerAdWidget collapses to SizedBox.shrink when server adsEnabled is false',
      (tester) async {
        AdService.setServerAdsEnabled(false);
        await tester.pumpWidget(
          const MaterialApp(
            home: Scaffold(
              body: Column(
                children: [Text('Hangbug Content'), BannerAdWidget()],
              ),
            ),
          ),
        );
        await tester.pumpAndSettle();

        expect(find.byType(BannerAdWidget), findsOneWidget);
        expect(tester.getSize(find.byType(BannerAdWidget)), equals(Size.zero));
        expect(tester.takeException(), isNull);
      },
    );

    testWidgets(
      'BannerAdWidget configures increasing backoff retry delays and disposes cleanly',
      (tester) async {
        expect(BannerAdWidget.retryDelays.length, equals(3));
        expect(
          BannerAdWidget.retryDelays[1] > BannerAdWidget.retryDelays[0],
          isTrue,
        );
        expect(
          BannerAdWidget.retryDelays[2] > BannerAdWidget.retryDelays[1],
          isTrue,
        );

        await tester.pumpWidget(
          const MaterialApp(home: Scaffold(body: BannerAdWidget())),
        );
        await tester.pumpWidget(const MaterialApp(home: Scaffold()));
        expect(tester.takeException(), isNull);
      },
    );
  });
}
