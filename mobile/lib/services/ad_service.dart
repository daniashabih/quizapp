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

  /// Determines whether the Mobile Ads SDK should request ads given the UMP result.
  @visibleForTesting
  static bool resolveEffectiveCanRequestAds({
    required bool umpCanRequestAds,
    required ConsentStatus consentStatus,
    required bool hadConsentUpdateError,
  }) {
    if (!hadConsentUpdateError) {
      return umpCanRequestAds;
    }
    if (umpCanRequestAds) {
      return true;
    }
    // If UMP failed (e.g. no GDPR form configured -> Publisher misconfiguration,
    // or transient UMP network failure) and prior sessions did NOT establish that
    // GDPR consent is required, allow MobileAds SDK initialization rather than
    // permanently deadlocking ad delivery. Fail closed if status is required.
    return consentStatus != ConsentStatus.required;
  }

  /// Requests consent and initializes Google Mobile Ads when UMP permits it
  /// (or falls back safely when UMP is unconfigured and consent is not required).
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

      await _refreshConsentState(hadConsentUpdateError: updateError != null);
    } catch (error, stackTrace) {
      developer.log(
        'UMP consent initialization failed: $error',
        name: 'AdService',
        error: error,
        stackTrace: stackTrace,
      );
      ConsentStatus status = ConsentStatus.unknown;
      try {
        status = await ConsentInformation.instance.getConsentStatus();
      } catch (_) {
        status = ConsentStatus.unknown;
      }
      if (status != ConsentStatus.required) {
        await _initializeMobileAds();
        canRequestAdsNotifier.value = _isInitialized;
      } else {
        canRequestAdsNotifier.value = false;
      }
    }
  }

  static Future<FormError?> _requestConsentInfoUpdate() async {
    final completer = Completer<FormError?>();
    ConsentInformation.instance.requestConsentInfoUpdate(
      ConsentRequestParameters(),
      () {
        if (!completer.isCompleted) completer.complete(null);
      },
      (error) {
        if (!completer.isCompleted) completer.complete(error);
      },
    );
    return completer.future.timeout(
      const Duration(seconds: 8),
      onTimeout: () => FormError(
        errorCode: -1,
        message: 'UMP consent info update timed out.',
      ),
    );
  }

  static Future<FormError?> _showConsentFormIfRequired() async {
    FormError? formError;
    await ConsentForm.loadAndShowConsentFormIfRequired((error) {
      formError = error;
    });
    return formError;
  }

  static Future<void> _refreshConsentState({
    bool hadConsentUpdateError = false,
  }) async {
    final consentInformation = ConsentInformation.instance;
    final umpCanRequestAds = await consentInformation.canRequestAds();
    final consentStatus = await consentInformation.getConsentStatus();
    final privacyOptionsStatus = await consentInformation
        .getPrivacyOptionsRequirementStatus();
    privacyOptionsRequiredNotifier.value =
        privacyOptionsStatus == PrivacyOptionsRequirementStatus.required;

    final effectiveCanRequestAds = resolveEffectiveCanRequestAds(
      umpCanRequestAds: umpCanRequestAds,
      consentStatus: consentStatus,
      hadConsentUpdateError: hadConsentUpdateError,
    );

    if (effectiveCanRequestAds) {
      await _initializeMobileAds();
    }
    canRequestAdsNotifier.value = effectiveCanRequestAds && _isInitialized;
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
