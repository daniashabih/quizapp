import 'package:google_sign_in/google_sign_in.dart';

/// Thin wrapper around `google_sign_in` v7 for obtaining a Google ID token
/// verified by Hangbug's backend (`POST /api/auth/google`).
class GoogleAuthHelper {
  static String? _initializedServerClientId;

  static const Set<String> _retiredClientIdFingerprints = {
    '0c066aced9b31e7a',
    '3ec9e17971a3549d',
    '2dcb0bb6af99789a',
  };

  static String _fnv1aHex(String str, int seed) {
    var h = seed & 0xFFFFFFFF;
    for (var i = 0; i < str.length; i++) {
      h = (h ^ str.codeUnitAt(i)) & 0xFFFFFFFF;
      final lo = h & 0xFFFF;
      final hi = (h >>> 16) & 0xFFFF;
      h = (lo * 0x01000193 + (((hi * 0x01000193) & 0xFFFF) << 16)) & 0xFFFFFFFF;
    }
    return h.toRadixString(16).padLeft(8, '0');
  }

  static String _clientIdFingerprint(String value) =>
      _fnv1aHex(value, 0x811c9dc5) + _fnv1aHex(value, 0x9e3779b9);

  /// Sanitizes a Google OAuth Web Client ID, rejecting placeholders, invalid
  /// suffixes, and retired/typo fingerprints without hardcoding raw Client IDs.
  static String sanitizeClientId(String? rawValue) {
    final cleaned = (rawValue ?? '')
        .trim()
        .replaceAll(RegExp(r'''^["']+|["']+$'''), '')
        .trim();
    if (cleaned.isEmpty ||
        cleaned.contains('your_google_client_id') ||
        cleaned.contains('your_google_oauth') ||
        cleaned.contains('replace-with-new-google') ||
        cleaned.contains('<') ||
        cleaned.contains('>') ||
        _retiredClientIdFingerprints.contains(_clientIdFingerprint(cleaned)) ||
        !cleaned.endsWith('.apps.googleusercontent.com')) {
      return '';
    }
    return cleaned;
  }

  /// Launches the native Google Sign-In flow and returns a verified Google ID token.
  /// Returns `null` when the user cancels the account picker.
  Future<String?> signInAndGetIdToken({required String serverClientId}) async {
    final trimmedClientId = sanitizeClientId(serverClientId);
    if (trimmedClientId.isEmpty) {
      throw Exception(
        'Google Sign-In is unavailable until a valid Google OAuth Web Client ID is configured.',
      );
    }

    final googleSignIn = GoogleSignIn.instance;

    if (_initializedServerClientId == null) {
      await googleSignIn.initialize(serverClientId: trimmedClientId);
      _initializedServerClientId = trimmedClientId;
    }

    if (!googleSignIn.supportsAuthenticate()) {
      throw Exception(
        'Google Sign-In is not supported on this device.',
      );
    }

    try {
      final account = await googleSignIn.authenticate(
        scopeHint: const ['email', 'profile'],
      );
      final idToken = account.authentication.idToken?.trim() ?? '';
      if (idToken.isEmpty) {
        throw Exception(
          'Google Sign-In did not return an ID token. Please try again.',
        );
      }
      return idToken;
    } on GoogleSignInException catch (e) {
      if (e.code == GoogleSignInExceptionCode.canceled) {
        return null;
      }
      if (e.code == GoogleSignInExceptionCode.clientConfigurationError ||
          e.code == GoogleSignInExceptionCode.providerConfigurationError) {
        throw Exception(
          'Google Sign-In is not properly configured for this app build.',
        );
      }
      if (e.code == GoogleSignInExceptionCode.interrupted) {
        throw Exception('Google Sign-In was interrupted. Please try again.');
      }
      final detail = e.description?.trim();
      throw Exception(
        detail != null && detail.isNotEmpty
            ? detail
            : 'Google Sign-In failed. Please try again.',
      );
    }
  }

  /// Signs out from Google only if `GoogleSignIn` was initialized in this session.
  Future<void> signOutIfInitialized() async {
    if (_initializedServerClientId == null) return;
    try {
      await GoogleSignIn.instance.signOut();
    } catch (_) {
      // Ignore Google sign-out errors so local session wipe always succeeds.
    }
  }
}
