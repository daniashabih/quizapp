import 'package:google_sign_in/google_sign_in.dart';

/// Thin wrapper around `google_sign_in` v7 for obtaining a Google ID token
/// verified by Hangbug's backend (`POST /api/auth/google`).
class GoogleAuthHelper {
  static String? _initializedServerClientId;

  /// Launches the native Google Sign-In flow and returns a verified Google ID token.
  /// Returns `null` when the user cancels the account picker.
  Future<String?> signInAndGetIdToken({required String serverClientId}) async {
    final trimmedClientId = serverClientId.trim();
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
