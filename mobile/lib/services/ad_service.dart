import 'dart:async';
import 'dart:developer' as developer;

import 'package:flutter/foundation.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import '../core/config/ad_config.dart';

/// Centralized service for Google Mobile Ads SDK and UMP consent lifecycle.
class AdService {
  AdService._();

  static bool _isInitialized = false;
  static Future<void>? _sdkInitialization;
  static final ValueNotifier<bool> canRequestAdsNotifier = ValueNotifier<bool>(
    false,
  );
  static final ValueNotifier<bool> privacyOptionsRequiredNotifier =
      ValueNotifier<bool>(false);
  static final ValueNotifier<bool> serverAdsEnabledNotifier =
      ValueNotifier<bool>(true);

  /// Whether ads are allowed by both UMP consent and the server-side admin toggle.
  static bool get isAdDisplayAllowed =>
      canRequestAdsNotifier.value && serverAdsEnabledNotifier.value;

  /// Syncs the server-side `adsEnabled` setting from `/api/settings`.
  static void setServerAdsEnabled(bool enabled) {
    if (serverAdsEnabledNotifier.value != enabled) {
      serverAdsEnabledNotifier.value = enabled;
    }
  }

  /// Indicates whether the Google Mobile Ads SDK was initialized.
  static bool get isInitialized => _isInitialized;

  /// Requests consent and initializes Google Mobile Ads only when UMP permits it.
  static Future<void> initialize() async {
    if (AdConfig.disableAdsForTesting ||
        kIsWeb ||
        (defaultTargetPlatform != TargetPlatform.android &&
            defaultTargetPlatform != TargetPlatform.iOS)) {
      developer.log(
        'Google Mobile Ads initialization skipped on non-mobile or test platform.',
        name: 'AdService',
      );
      return;
    }

    try {
      final updateError = await _requestConsentInfoUpdate();
      if (updateError != null) {
        developer.log(
          'UMP consent information update failed: ${updateError.message}',
          name: 'AdService',
          error: updateError,
        );
      } else {
        final formError = await _showConsentFormIfRequired();
        if (formError != null) {
          developer.log(
            'UMP consent form failed: ${formError.message}',
            name: 'AdService',
            error: formError,
          );
        }
      }

      await _refreshConsentState();
    } catch (error, stackTrace) {
      canRequestAdsNotifier.value = false;
      developer.log(
        'UMP consent initialization failed; ads remain disabled: $error',
        name: 'AdService',
        error: error,
        stackTrace: stackTrace,
      );
    }
  }

  static Future<FormError?> _requestConsentInfoUpdate() async {
    final completer = Completer<FormError?>();
    ConsentInformation.instance.requestConsentInfoUpdate(
      ConsentRequestParameters(),
      () => completer.complete(null),
      (error) => completer.complete(error),
    );
    return completer.future;
  }

  static Future<FormError?> _showConsentFormIfRequired() async {
    FormError? formError;
    await ConsentForm.loadAndShowConsentFormIfRequired((error) {
      formError = error;
    });
    return formError;
  }

  static Future<void> _refreshConsentState() async {
    final consentInformation = ConsentInformation.instance;
    final canRequestAds = await consentInformation.canRequestAds();
    final privacyOptionsStatus = await consentInformation
        .getPrivacyOptionsRequirementStatus();
    privacyOptionsRequiredNotifier.value =
        privacyOptionsStatus == PrivacyOptionsRequirementStatus.required;

    if (canRequestAds) {
      await _initializeMobileAds();
    }
    canRequestAdsNotifier.value = canRequestAds && _isInitialized;
  }

  static Future<void> _initializeMobileAds() async {
    if (_isInitialized) return;
    if (_sdkInitialization != null) {
      await _sdkInitialization;
      return;
    }

    _sdkInitialization = _initializeMobileAdsSdk();
    await _sdkInitialization;
    _sdkInitialization = null;
  }

  static Future<void> _initializeMobileAdsSdk() async {
    try {
      final status = await MobileAds.instance.initialize();
      _isInitialized = true;
      developer.log(
        'Google Mobile Ads SDK initialized successfully. Status: ${status.adapterStatuses}',
        name: 'AdService',
      );
    } catch (error, stackTrace) {
      _isInitialized = false;
      developer.log(
        'Google Mobile Ads initialization failed: $error',
        name: 'AdService',
        error: error,
        stackTrace: stackTrace,
      );
    }
  }

  /// Opens UMP privacy options when the current consent configuration requires it.
  static Future<void> showPrivacyOptions() async {
    if (!privacyOptionsRequiredNotifier.value) {
      throw StateError('Google privacy options are not required or available.');
    }

    FormError? formError;
    await ConsentForm.showPrivacyOptionsForm((error) {
      formError = error;
    });
    final error = formError;
    if (error != null) {
      throw StateError('Google privacy options failed: ${error.message}');
    }
    await _refreshConsentState();
  }
}
