class AppConfig {
  static const String appName = 'Hangbug';
  static const String appVersion = '1.3.3';
  static const int appBuildNumber = 17;

  // Production API Base URL (Vercel Live Deployment)
  static const String defaultProductionApiUrl = 'https://www.hangbug.com/api';

  // Configurable at compile time via: --dart-define=API_URL=https://...
  static const String baseUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: defaultProductionApiUrl,
  );

  // Google OAuth 2.0 Web Client ID (used as serverClientId for ID token verification).
  // Configurable at compile time via: --dart-define=GOOGLE_CLIENT_ID=...
  // When empty, falls back to the public googleClientId returned by GET /api/settings.
  static const String googleClientId = String.fromEnvironment(
    'GOOGLE_CLIENT_ID',
    defaultValue: '',
  );

  static const String apiBaseUrl = baseUrl;

  // Legal and Documentation URLs
  static const String aboutUrl = 'https://www.hangbug.com/about';
  static const String editorialGuidelinesUrl = 'https://www.hangbug.com/editorial-guidelines';
  static const String privacyPolicyUrl = 'https://www.hangbug.com/privacy-policy';
  static const String termsOfServiceUrl = 'https://www.hangbug.com/terms';
  static const String accountDeletionUrl = 'https://www.hangbug.com/delete-account';
  static const String supportEmail = 'support@hangbug.com';
  static const String websiteUrl = 'https://www.hangbug.com';
}
