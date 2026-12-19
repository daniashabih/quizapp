import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hangbug/core/network/network_exceptions.dart';
import 'package:hangbug/core/storage/secure_storage_service.dart';
import 'package:hangbug/models/app_settings_model.dart';
import 'package:hangbug/models/user_model.dart';
import 'package:hangbug/providers/auth_provider.dart';
import 'package:hangbug/providers/core_providers.dart';
import 'package:hangbug/repositories/auth_repository.dart';
import 'package:hangbug/screens/auth/login_screen.dart';
import 'package:hangbug/screens/auth/register_screen.dart';
import 'package:hangbug/services/auth_service.dart';
import 'package:hangbug/services/google_auth_helper.dart';
import 'package:hangbug/widgets/google_sign_in_button.dart';

class _InMemorySecureStorage extends SecureStorageService {
  final Map<String, String> _tokens = {};
  Map<String, dynamic>? _userData;

  _InMemorySecureStorage() : super(const FlutterSecureStorage());

  @override
  Future<void> saveToken(String token) async {
    _tokens['hb_jwt_token'] = token;
  }

  @override
  Future<String?> getToken() async => _tokens['hb_jwt_token'];

  @override
  Future<bool> hasToken() async => (_tokens['hb_jwt_token'] ?? '').isNotEmpty;

  @override
  Future<void> deleteToken() async {
    _tokens.remove('hb_jwt_token');
  }

  @override
  Future<void> saveUserData(Map<String, dynamic> userData) async {
    _userData = Map<String, dynamic>.from(userData);
  }

  @override
  Future<Map<String, dynamic>?> getUserData() async => _userData;

  @override
  Future<void> deleteUserData() async {
    _userData = null;
  }

  @override
  Future<void> clearAll() async {
    _tokens.clear();
    _userData = null;
  }
}

class _FakeAuthService implements AuthService {
  String? lastGoogleCredential;
  UserModel? mockUser;
  String? mockToken;
  Object? errorToThrow;
  bool logoutCalled = false;

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);

  @override
  Future<({UserModel user, String token})> loginWithGoogle({
    required String credential,
  }) async {
    lastGoogleCredential = credential;
    if (errorToThrow != null) throw errorToThrow!;
    return (
      user: mockUser ??
          const UserModel(
            id: 'g_user_1',
            name: 'Google User',
            email: 'google@hangbug.com',
            role: 'user',
            isVerified: true,
          ),
      token: mockToken ?? 'google_jwt_token_123',
    );
  }

  @override
  Future<UserModel> getMe() async {
    if (errorToThrow != null) throw errorToThrow!;
    return mockUser ??
        const UserModel(
          id: 'g_user_1',
          name: 'Google User',
          email: 'google@hangbug.com',
          role: 'user',
          isVerified: true,
        );
  }

  @override
  Future<void> logout() async {
    logoutCalled = true;
  }
}

void main() {
  group('Flutter Google Auth Repository & Model Tests', () {
    late _InMemorySecureStorage storage;
    late _FakeAuthService authService;
    late AuthRepository repository;

    setUp(() {
      storage = _InMemorySecureStorage();
      authService = _FakeAuthService();
      repository = AuthRepository(
        authService: authService,
        secureStorage: storage,
      );
    });

    test('loginWithGoogle persists JWT token and user profile', () async {
      final user = await repository.loginWithGoogle(credential: 'id_token_abc');
      expect(authService.lastGoogleCredential, 'id_token_abc');
      expect(user.email, 'google@hangbug.com');
      expect(user.isVerified, isTrue);
      expect(await storage.getToken(), 'google_jwt_token_123');
      final cached = await storage.getUserData();
      expect(cached?['email'], 'google@hangbug.com');
    });

    test('loginWithGoogle propagates 401 expired token error without storing session', () async {
      authService.errorToThrow = const NetworkException(
        message: 'Your Google sign-in credential has expired.',
        statusCode: 401,
      );

      await expectLater(
        () => repository.loginWithGoogle(credential: 'expired_token'),
        throwsA(isA<NetworkException>()),
      );
      expect(await storage.getToken(), isNull);
    });

    test('loginWithGoogle propagates 409 conflict error without overwriting session', () async {
      authService.errorToThrow = const NetworkException(
        message: 'This email is already linked to a different Google account.',
        statusCode: 409,
      );

      await expectLater(
        () => repository.loginWithGoogle(credential: 'conflict_token'),
        throwsA(isA<NetworkException>()),
      );
      expect(await storage.getToken(), isNull);
    });

    test('AppSettingsModel parses public googleClientId safely', () {
      const placeholderId =
          'test-placeholder-client-id.apps.googleusercontent.com';
      final model = AppSettingsModel.fromJson({
        'appName': 'HangBug',
        'googleClientId': placeholderId,
      });
      expect(model.googleClientId, placeholderId);
      expect(model.toJson()['googleClientId'], placeholderId);
    });

    test('GoogleAuthHelper.sanitizeClientId rejects placeholders and accepts valid test IDs', () {
      const placeholderId =
          'test-placeholder-client-id.apps.googleusercontent.com';
      expect(GoogleAuthHelper.sanitizeClientId(''), '');
      expect(GoogleAuthHelper.sanitizeClientId(null), '');
      expect(GoogleAuthHelper.sanitizeClientId('your_google_client_id'), '');
      expect(
        GoogleAuthHelper.sanitizeClientId(
          'replace-with-new-google-web-client-id.apps.googleusercontent.com',
        ),
        '',
      );
      expect(
        GoogleAuthHelper.sanitizeClientId(
          '<client-id>.apps.googleusercontent.com',
        ),
        '',
      );
      expect(GoogleAuthHelper.sanitizeClientId('invalid-client.example.com'), '');
      expect(
        GoogleAuthHelper.sanitizeClientId('"$placeholderId"'),
        placeholderId,
      );
      expect(GoogleAuthHelper.sanitizeClientId(placeholderId), placeholderId);
    });

    test('session restores after Google login and clears on logout', () async {
      await repository.loginWithGoogle(credential: 'id_token_ok');
      final restored = await repository.restoreSession();
      expect(restored?.id, 'g_user_1');

      await repository.logout();
      expect(authService.logoutCalled, isTrue);
      expect(await storage.getToken(), isNull);
    });
  });

  group('Flutter Google Sign-In UI Widget Tests', () {
    testWidgets('LoginScreen renders Google Sign-In button', (tester) async {
      final storage = _InMemorySecureStorage();
      final fakeService = _FakeAuthService();
      final fakeRepo = AuthRepository(
        authService: fakeService,
        secureStorage: storage,
      );

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            secureStorageProvider.overrideWithValue(storage),
            authServiceProvider.overrideWithValue(fakeService),
            authRepositoryProvider.overrideWithValue(fakeRepo),
            authProvider.overrideWith((ref) => AuthNotifier(ref)),
          ],
          child: const MaterialApp(
            home: LoginScreen(),
          ),
        ),
      );
      await tester.pump();

      expect(find.byType(GoogleSignInButton), findsOneWidget);
      expect(find.text('Continue with Google'), findsOneWidget);
      expect(find.text('or with email'), findsOneWidget);
    });

    testWidgets('RegisterScreen renders Google Sign-Up button', (tester) async {
      final storage = _InMemorySecureStorage();
      final fakeService = _FakeAuthService();
      final fakeRepo = AuthRepository(
        authService: fakeService,
        secureStorage: storage,
      );

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            secureStorageProvider.overrideWithValue(storage),
            authServiceProvider.overrideWithValue(fakeService),
            authRepositoryProvider.overrideWithValue(fakeRepo),
            authProvider.overrideWith((ref) => AuthNotifier(ref)),
          ],
          child: const MaterialApp(
            home: RegisterScreen(),
          ),
        ),
      );
      await tester.pump();

      expect(find.byType(GoogleSignInButton), findsOneWidget);
      expect(find.text('Sign up with Google'), findsOneWidget);
      expect(find.text('or with email'), findsOneWidget);
    });
  });
}
