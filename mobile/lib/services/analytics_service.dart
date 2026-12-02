import 'package:flutter/foundation.dart';

/// Privacy-safe analytics event dispatcher for Hangbug Android app.
/// Mirrors the canonical GA4 event taxonomy used on https://www.hangbug.com/
/// (`page_view`, `technology_view`, `quiz_start`, `quiz_complete`,
/// `sign_up`, `login`, `game_start`, `certificate_view`) and strips any PII
/// or sensitive quiz answer payload before recording.
class AnalyticsService {
  static final RegExp _sensitiveKeyRegex = RegExp(
    r'^(password|pass|passwd|pwd|email|user_email|mail|token|access_token|refresh_token|id_token|secret|api_key|authorization|cookie|ssn|phone|learner_name|user_name|full_name|username|answer_text|selected_answer|correct_answer|question_text)$',
    caseSensitive: false,
  );

  static final RegExp _emailValueRegex = RegExp(
    r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}',
  );

  static final RegExp _jwtValueRegex = RegExp(
    r'^eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$',
  );

  static final List<Map<String, dynamic>> _recentEvents = [];

  static List<Map<String, dynamic>> get recentEvents =>
      List.unmodifiable(_recentEvents);

  @visibleForTesting
  static void clearRecentEvents() {
    _recentEvents.clear();
  }

  /// Strips sensitive keys, emails, and JWTs from analytics parameters.
  static Map<String, Object> sanitizeParams(Map<String, Object?> params) {
    final clean = <String, Object>{};
    params.forEach((key, value) {
      if (value == null) return;
      if (_sensitiveKeyRegex.hasMatch(key)) return;
      if (value is String) {
        if (_emailValueRegex.hasMatch(value) || _jwtValueRegex.hasMatch(value)) {
          return;
        }
        clean[key] = value;
      } else if (value is num || value is bool) {
        clean[key] = value;
      }
    });
    return clean;
  }

  static void trackEvent(String eventName, [Map<String, Object?> params = const {}]) {
    final safeParams = sanitizeParams(params);
    _recentEvents.insert(0, {
      'event': eventName,
      'params': safeParams,
      'timestamp': DateTime.now().toIso8601String(),
    });
    if (_recentEvents.length > 50) {
      _recentEvents.removeRange(50, _recentEvents.length);
    }
    if (kDebugMode) {
      debugPrint('[HangbugAnalytics] $eventName $safeParams');
    }
  }

  static void trackPageView({required String screenName, String? routePath}) {
    trackEvent('page_view', {
      'screen_name': screenName,
      if (routePath != null) 'page_path': routePath,
    });
  }

  static void trackTechnologyView({
    required String technologyName,
    int questionCount = 0,
    String source = 'mobile_explore',
  }) {
    trackEvent('technology_view', {
      'technology_name': technologyName,
      'question_count': questionCount,
      'source': source,
    });
  }

  static void trackQuizStart({
    required String category,
    required int session,
    int totalQuestions = 0,
    bool isResumed = false,
  }) {
    trackEvent('quiz_start', {
      'quiz_category': category,
      'quiz_session': session == 0 ? 'all' : '$session',
      'total_questions': totalQuestions,
      if (isResumed) 'is_resumed': true,
    });
  }

  static void trackQuizComplete({
    required String category,
    required int session,
    required int score,
    required int totalQuestions,
    required double percentage,
    required bool passed,
  }) {
    trackEvent('quiz_complete', {
      'quiz_category': category,
      'quiz_session': session == 0 ? 'all' : '$session',
      'score': score,
      'total_questions': totalQuestions,
      'percentage': percentage.round(),
      'passed': passed,
    });
  }

  static void trackSignUp({String method = 'email'}) {
    trackEvent('sign_up', {'method': method});
  }

  static void trackLogin({String method = 'email'}) {
    trackEvent('login', {'method': method});
  }

  static void trackGameStart({
    required String slug,
    required String name,
    String? technology,
  }) {
    trackEvent('game_start', {
      'game_slug': slug,
      'game_name': name,
      if (technology != null && technology.isNotEmpty)
        'game_technology': technology,
    });
  }

  static void trackCertificateView({
    required String category,
    required double percentage,
  }) {
    trackEvent('certificate_view', {
      'certificate_category': category,
      'percentage': percentage.round(),
      'verification_status': 'verified',
    });
  }
}
