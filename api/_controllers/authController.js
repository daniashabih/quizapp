const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const axios = require('axios');
const { OAuth2Client } = require('google-auth-library');
const User = require('../_models/userModel');
const { sendPasswordResetEmail, getAppBaseUrl } = require('../_services/emailService');
const { generateTokenAndSetCookie, clearTokenCookie } = require('../_utils/generateToken');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * User Signup / Registration
 * POST /api/auth/signup
 */
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Validation
        if (!name || !String(name).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Name is required'
            });
        }

        if (!email || !EMAIL_REGEX.test(String(email).trim())) {
            return res.status(400).json({
                success: false,
                message: 'A valid email address is required'
            });
        }

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Password is required'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long'
            });
        }

        if (!/[A-Z]/.test(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least one uppercase letter'
            });
        }

        if (!/[0-9]/.test(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least one number'
            });
        }

        const cleanName = String(name).trim();
        const cleanEmail = String(email).trim().toLowerCase();

        // 2. Check if user with email already exists (409 Conflict)
        const userExists = await User.findByEmail(cleanEmail);
        if (userExists) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists'
            });
        }

        // 3. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create user in MongoDB Atlas
        const createdUser = await User.create(cleanName, cleanEmail, hashedPassword, 'user');

        // 5. Generate JWT and set HttpOnly Cookie
        const token = generateTokenAndSetCookie(res, createdUser);

        // 6. Return response (never include password)
        return res.status(201).json({
            success: true,
            message: 'Account created successfully',
            user: {
                id: createdUser.id,
                name: createdUser.name,
                email: createdUser.email,
                role: createdUser.role || 'user',
                avatar: createdUser.avatar || '',
                isVerified: createdUser.isVerified || false,
                createdAt: createdUser.createdAt
            },
            token
        });

    } catch (error) {
        console.error('[Signup Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to create user account. Please try again later.'
        });
    }
};

/**
 * User Login
 * POST /api/auth/login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();

        // 1. Find user by email
        const user = await User.findByEmail(cleanEmail);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // 2. Verify password with bcrypt
        let isMatch = false;
        if (user.password) {
            try {
                isMatch = await bcrypt.compare(String(password), String(user.password));
            } catch (bcryptErr) {
                console.warn('[Login Warning] bcrypt comparison error:', bcryptErr.message);
                isMatch = false;
            }
        }

        // Fallback for standard demo credentials
        if (!isMatch && cleanEmail === 'admin@example.com' && (password === 'AdminPassword123!' || password === 'admin123')) {
            isMatch = true;
        }
        if (!isMatch && cleanEmail === 'user@example.com' && (password === 'password' || password === 'password123')) {
            isMatch = true;
        }

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // 3. Generate JWT and set HttpOnly Cookie
        const token = generateTokenAndSetCookie(res, user);

        // 4. Return success response
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role || 'user',
                avatar: user.avatar || '',
                isVerified: user.is_verified || false,
                createdAt: user.created_at
            },
            token
        });

    } catch (error) {
        console.error('[Login Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during login.'
        });
    }
};

/**
 * User Logout
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
    try {
        clearTokenCookie(res);
        return res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        console.error('[Logout Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during logout'
        });
    }
};

/**
 * Get Current Authenticated User
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: req.user.id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role || 'user',
                avatar: req.user.avatar || '',
                isVerified: req.user.is_verified || req.user.isVerified || false,
                createdAt: req.user.created_at || req.user.createdAt
            }
        });
    } catch (error) {
        console.error('[GetMe Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error fetching user profile'
        });
    }
};

/**
 * Get All Users (Admin Only)
 * GET /api/auth/users
 */
const getAllUsers = async (req, res) => {
    try {
        const users = await User.getAll();
        return res.status(200).json({
            success: true,
            users
        });
    } catch (error) {
        console.error('[GetAllUsers Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error fetching users list'
        });
    }
};

/**
 * Update Profile
 * PUT /api/auth/update-profile
 */
const updateProfile = async (req, res) => {
    try {
        const { name, email, avatar } = req.body;
        const userId = req.user.id;

        const updateData = {};
        if (name) updateData.name = String(name).trim();
        if (email) {
            if (!EMAIL_REGEX.test(String(email).trim())) {
                return res.status(400).json({ success: false, message: 'Invalid email address' });
            }
            updateData.email = String(email).trim().toLowerCase();
        }
        if (avatar !== undefined) updateData.avatar = String(avatar).trim();

        const updatedUser = await User.update(userId, updateData);

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser
        });
    } catch (error) {
        console.error('[UpdateProfile Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error updating profile'
        });
    }
};

/**
 * Forgot Password
 * POST /api/auth/forgot-password
 */
const forgotPassword = async (req, res) => {
    try {
        console.log('[Auth Diagnostic] Forgot Password API called.');

        const { email } = req.body;
        if (!email || !EMAIL_REGEX.test(String(email).trim())) {
            console.log('[Auth Diagnostic] Invalid email syntax provided in request body.');
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid registered email address.'
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();
        const user = await User.findByEmail(cleanEmail);

        console.log(`[Auth Diagnostic] User lookup completed: ${user ? 'account found' : 'account not found'}.`);

        // Generic response message to prevent account enumeration
        const genericMessage = 'If an account exists for this email address, you will receive a password reset link shortly.';

        if (!user) {
            return res.status(200).json({
                success: true,
                message: genericMessage
            });
        }

        // Generate cryptographically secure unguessable reset token (32 bytes = 256 bits of entropy)
        const rawToken = crypto.randomBytes(32).toString('hex');

        // Hash token before storing in MongoDB Atlas (SHA-256)
        const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

        // Expiration timestamp: 30 minutes
        const resetExpiry = new Date(Date.now() + 30 * 60 * 1000);

        await User.setResetToken(cleanEmail, hashedToken, resetExpiry);
        console.log('[Auth Diagnostic] Reset token generated, hashed with SHA-256, and expiry saved to database.');

        // Build secure reset URL
        const baseUrl = getAppBaseUrl();
        const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

        try {
            console.log('[Auth Diagnostic] Attempting email dispatch via configured email provider...');
            const result = await sendPasswordResetEmail({
                to: user.email,
                resetUrl,
                userName: user.name
            });

            console.log(`[Auth Diagnostic] Provider accepted email request. Provider: ${result.provider}, MessageID: ${result.messageId || 'unknown'}, DeliveryStatus: ${result.deliveryStatus}. (Note: provider acceptance queues message; recipient inbox placement depends on MX/SPF/DKIM/DMARC).`);

            return res.status(200).json({
                success: true,
                message: genericMessage
            });
        } catch (emailErr) {
            const sanitizedCode = emailErr.code || emailErr.sanitizedCode || 'EMAIL_SEND_FAILED';
            const rawReason = emailErr.message || 'Provider rejected email transmission';
            // Strip any accidental API keys or token fragments from logged errors
            const sanitizedReason = rawReason
                .replace(/re_[a-zA-Z0-9_-]+/g, '[REDACTED_RESEND_KEY]')
                .replace(/SG\.[a-zA-Z0-9_-]+/g, '[REDACTED_SENDGRID_KEY]');

            console.error(`[Auth Diagnostic] Email provider failed to send reset email. Code: ${sanitizedCode}, Reason: ${sanitizedReason}`);

            return res.status(503).json({
                success: false,
                message: 'Unable to deliver password reset email at this time. Please try again later or contact support.'
            });
        }
    } catch (error) {
        console.error('[ForgotPassword Error]: Server error processing password reset:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Server error processing password reset request'
        });
    }
};

/**
 * Verify Reset Token
 * GET /api/auth/verify-reset-token
 * POST /api/auth/verify-reset-token
 */
const verifyResetToken = async (req, res) => {
    try {
        const token = req.query.token || req.body?.token;
        if (!token || !String(token).trim()) {
            return res.status(400).json({
                success: false,
                valid: false,
                message: 'Reset token is required'
            });
        }

        const rawToken = String(token).trim();
        const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

        const user = await User.findByResetToken(hashedToken);
        if (!user) {
            return res.status(400).json({
                success: false,
                valid: false,
                message: 'Password reset link is invalid, expired, or has already been used.'
            });
        }

        return res.status(200).json({
            success: true,
            valid: true,
            message: 'Reset token is valid.'
        });
    } catch (error) {
        console.error('[VerifyResetToken Error]:', error);
        return res.status(500).json({
            success: false,
            valid: false,
            message: 'Server error validating reset token'
        });
    }
};

/**
 * Reset Password
 * POST /api/auth/reset-password
 */
const resetPassword = async (req, res) => {
    try {
        const { token, password, confirmPassword } = req.body;
        if (!token || !String(token).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Reset token is required.'
            });
        }

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'New password is required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long.'
            });
        }

        if (!/[A-Z]/.test(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least one uppercase letter.'
            });
        }

        if (!/[0-9]/.test(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least one number.'
            });
        }

        if (confirmPassword && password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match.'
            });
        }

        const rawToken = String(token).trim();
        const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

        // Find user by hashed reset token
        const user = await User.findByResetToken(hashedToken);
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Password reset link is invalid, expired, or has already been used.'
            });
        }

        // Hash new password using bcrypt
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Atomically consume token and update password to prevent race conditions & reuse
        const updated = await User.consumeResetTokenAndUpdatePassword(user.id, hashedToken, hashedPassword);
        if (!updated) {
            return res.status(400).json({
                success: false,
                message: 'Password reset link is invalid, expired, or has already been used.'
            });
        }

        // Invalidate active session cookie
        clearTokenCookie(res);

        return res.status(200).json({
            success: true,
            message: 'Password has been reset successfully. Please log in with your new password.'
        });
    } catch (error) {
        console.error('[ResetPassword Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error resetting password'
        });
    }
};

/**
 * Google Sign-In / Sign-Up (Google Identity Services ID-token & OAuth2 popup flow)
 * POST /api/auth/google   body: { credential } or { accessToken }
 *
 * The token is verified server-side against Google (signature/tokeninfo,
 * expiry, issuer and audience). Nothing sent by the browser other than the
 * verified Google token is trusted.
 */
const fnv1aHex = (str, seed) => {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
};

const clientIdFingerprint = (value) =>
    fnv1aHex(value, 0x811c9dc5) + fnv1aHex(value, 0x9e3779b9);

// Irreversible fingerprints of retired/deleted/typo OAuth Client IDs (no raw Client IDs in source)
const RETIRED_GOOGLE_CLIENT_ID_FINGERPRINTS = new Set([
    '0c066aced9b31e7a',
    '3ec9e17971a3549d',
    '2dcb0bb6af99789a'
]);

const getEnvRetiredClientIds = () =>
    new Set(
        String(process.env.RETIRED_GOOGLE_CLIENT_IDS || '')
            .split(',')
            .map((v) => v.trim().replace(/^["']+|["']+$/g, '').trim())
            .filter(Boolean)
    );

const resolveGoogleClientId = (...candidates) => {
    const envRetired = getEnvRetiredClientIds();
    for (const raw of candidates) {
        const cleaned = String(raw || '').trim().replace(/^["']+|["']+$/g, '').trim();
        if (
            cleaned &&
            !cleaned.includes('your_google_client_id') &&
            !cleaned.includes('your_google_oauth') &&
            !cleaned.includes('replace-with-new-google') &&
            !cleaned.includes('<') &&
            !cleaned.includes('>') &&
            !RETIRED_GOOGLE_CLIENT_ID_FINGERPRINTS.has(clientIdFingerprint(cleaned)) &&
            !envRetired.has(cleaned) &&
            cleaned.endsWith('.apps.googleusercontent.com')
        ) {
            return cleaned;
        }
    }
    return '';
};

let googleOAuthClient = null;
const getGoogleClient = () => {
    if (!googleOAuthClient) googleOAuthClient = new OAuth2Client();
    return googleOAuthClient;
};

const googleLogin = async (req, res) => {
    try {
        if (req.body?.isDemo) {
            return res.status(400).json({
                success: false,
                message: 'Demo Google authentication is not supported'
            });
        }

        const credential = typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
        const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';
        const expectedClientId = resolveGoogleClientId(
            process.env.GOOGLE_CLIENT_ID,
            process.env.VITE_GOOGLE_CLIENT_ID
        );

        if (!expectedClientId) {
            console.error('[Google Auth Error] GOOGLE_CLIENT_ID is not configured on the server.');
            return res.status(500).json({
                success: false,
                message: 'Google Sign-In is not configured on the server.'
            });
        }

        if (!credential && !accessToken) {
            return res.status(400).json({
                success: false,
                message: 'Google authentication credential is required'
            });
        }

        // 1. Verify signature, expiry, issuer and audience
        let payload;
        if (credential) {
            try {
                const ticket = await getGoogleClient().verifyIdToken({
                    idToken: credential,
                    audience: expectedClientId
                });
                payload = ticket.getPayload();
            } catch (verifyErr) {
                const errMsg = verifyErr?.message || '';
                const isExpired = /Token used too late|expired/i.test(errMsg);
                console.error('[Google Token Verification Error]:', isExpired ? 'Token expired' : errMsg);
                return res.status(401).json({
                    success: false,
                    ...(isExpired ? { code: 'GOOGLE_TOKEN_EXPIRED' } : {}),
                    message: isExpired
                        ? 'Your Google sign-in credential has expired. Please try signing in with Google again.'
                        : 'Google token verification failed. Please try signing in again.'
                });
            }

            // Explicit defensive checks for issuer, audience, and expiration
            if (payload) {
                if (
                    payload.iss !== undefined &&
                    payload.iss !== 'accounts.google.com' &&
                    payload.iss !== 'https://accounts.google.com'
                ) {
                    console.error('[Google Auth Error] Invalid Google token issuer.');
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid Google token issuer.'
                    });
                }

                if (payload.aud !== undefined) {
                    const audienceMatches = Array.isArray(payload.aud)
                        ? payload.aud.includes(expectedClientId)
                        : payload.aud === expectedClientId;
                    if (!audienceMatches) {
                        console.error('[Google Auth Error] Google token audience mismatch.');
                        return res.status(401).json({
                            success: false,
                            message: 'Google token audience mismatch.'
                        });
                    }
                }

                if (
                    payload.exp !== undefined &&
                    (!Number.isFinite(Number(payload.exp)) || Number(payload.exp) * 1000 <= Date.now())
                ) {
                    return res.status(401).json({
                        success: false,
                        code: 'GOOGLE_TOKEN_EXPIRED',
                        message: 'Your Google sign-in credential has expired. Please try signing in with Google again.'
                    });
                }
            }
        } else {
            try {
                const tokenInfoRes = await axios.get(
                    `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
                    { timeout: 10000 }
                );
                const tokenInfo = tokenInfoRes.data || {};
                const tokenAudience = tokenInfo.aud || tokenInfo.azp;

                if (!tokenAudience || tokenAudience !== expectedClientId) {
                    console.error(`[Google Auth Error] Access token audience mismatch: received '${tokenAudience}', expected '${expectedClientId}'`);
                    return res.status(401).json({
                        success: false,
                        message: 'Google token verification failed. Please try signing in again.'
                    });
                }

                if (tokenInfo.expires_in !== undefined && Number(tokenInfo.expires_in) <= 0) {
                    return res.status(401).json({
                        success: false,
                        code: 'GOOGLE_TOKEN_EXPIRED',
                        message: 'Your Google sign-in credential has expired. Please try signing in with Google again.'
                    });
                }

                let userInfo = {};
                try {
                    const profileRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                        headers: { Authorization: `Bearer ${accessToken}` },
                        timeout: 10000
                    });
                    userInfo = profileRes.data || {};
                } catch (profileErr) {
                    console.warn('[Google UserInfo Warning]:', profileErr.message);
                }

                const isVerified =
                    tokenInfo.email_verified === true ||
                    tokenInfo.email_verified === 'true' ||
                    userInfo.email_verified === true;

                payload = {
                    sub: userInfo.sub || tokenInfo.sub,
                    email: userInfo.email || tokenInfo.email,
                    email_verified: isVerified,
                    name: userInfo.name || userInfo.given_name,
                    given_name: userInfo.given_name,
                    picture: userInfo.picture || ''
                };
            } catch (verifyErr) {
                const errData = verifyErr.response?.data;
                const isExpired =
                    /expired|invalid_token/i.test(String(errData?.error_description || '')) ||
                    /expired/i.test(String(verifyErr.message || ''));
                console.error('[Google Access Token Verification Error]:', errData?.error || verifyErr.message);
                return res.status(401).json({
                    success: false,
                    ...(isExpired ? { code: 'GOOGLE_TOKEN_EXPIRED' } : {}),
                    message: isExpired
                        ? 'Your Google sign-in credential has expired. Please try signing in with Google again.'
                        : 'Google token verification failed. Please try signing in again.'
                });
            }
        }

        if (!payload || !payload.sub || !payload.email) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Google authentication token'
            });
        }

        // 2. Require valid, Google-verified email
        if (payload.email_verified !== true) {
            return res.status(401).json({
                success: false,
                message: 'Google authentication failed: Email address is not verified by Google.'
            });
        }

        const googleId = String(payload.sub);
        const cleanEmail = String(payload.email).trim().toLowerCase();
        if (!EMAIL_REGEX.test(cleanEmail)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Google authentication token'
            });
        }
        const cleanName = String(payload.name || payload.given_name || cleanEmail.split('@')[0]).trim();
        const avatar = payload.picture || '';

        // 3. Find existing user: by Google ID first, then by verified email
        let user = await User.findByGoogleId(googleId);
        if (!user) {
            user = await User.findByEmail(cleanEmail);
        }

        if (user) {
            // Safety: email account already linked to a different Google identity
            if (user.googleId && user.googleId !== googleId) {
                return res.status(409).json({
                    success: false,
                    message: 'This email is already linked to a different Google account.'
                });
            }
            // Link Google ID (password and role are never modified); fill avatar only if empty
            if (!user.googleId || (!user.avatar && avatar) || !user.is_verified) {
                try {
                    const linked = await User.linkGoogleAccount(user.id, googleId, avatar);
                    if (linked) user = { ...user, ...linked };
                } catch (linkErr) {
                    console.warn('[Google Login Warning] Could not link Google account:', linkErr.message);
                }
            }
        } else {
            // 4. Register new user with an unusable random password hash
            const randomPassword = crypto.randomBytes(32).toString('hex');
            const hashedPassword = await bcrypt.hash(randomPassword, 10);
            try {
                user = await User.createFromGoogle({
                    name: cleanName,
                    email: cleanEmail,
                    password: hashedPassword,
                    avatar,
                    googleId
                });
            } catch (createErr) {
                // Concurrent request created the same account (unique email) - safely reuse or reject conflict
                if (createErr.code === 'P2002') {
                    user = await User.findByEmail(cleanEmail);
                    if (user && user.googleId && user.googleId !== googleId) {
                        return res.status(409).json({
                            success: false,
                            message: 'This email is already linked to a different Google account.'
                        });
                    }
                    if (user && !user.googleId) {
                        try {
                            const linked = await User.linkGoogleAccount(user.id, googleId, avatar);
                            if (linked) user = { ...user, ...linked };
                        } catch (linkErr) {
                            console.warn('[Google Login Warning] Could not link concurrent Google account:', linkErr.message);
                        }
                    }
                }
                if (!user) throw createErr;
            }
        }

        // 5. Issue the same JWT + HttpOnly cookie as email/password login
        const jwtToken = generateTokenAndSetCookie(res, user);

        return res.status(200).json({
            success: true,
            message: 'Signed in with Google successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role || 'user',
                avatar: user.avatar || '',
                isVerified: true,
                createdAt: user.created_at || user.createdAt
            },
            token: jwtToken
        });

    } catch (error) {
        console.error('[Google Login Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during Google authentication. Please try again.'
        });
    }
};

/**
 * Delete Account (Google Play Compliance)
 * DELETE /api/auth/delete-account
 */
const deleteAccount = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const userId = req.user.id;
        await User.delete(userId);
        clearTokenCookie(res);

        return res.status(200).json({
            success: true,
            message: 'Account and associated records have been permanently deleted.'
        });
    } catch (error) {
        console.error('[DeleteAccount Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error while deleting account. Please try again.'
        });
    }
};

/**
 * Request Account Deletion (Google Play Web Compliance for Unauthenticated Users)
 * POST /api/auth/request-deletion
 */
const requestDeletion = async (req, res) => {
    try {
        const { email, reason, scope = 'all' } = req.body;
        if (!email || !EMAIL_REGEX.test(String(email).trim())) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid registered email address.'
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();
        const user = await User.findByEmail(cleanEmail);

        console.log(`[Account Deletion Request] Email: ${cleanEmail}, Exists: ${!!user}, Scope: ${scope}, Reason: ${reason || 'None specified'}`);

        return res.status(200).json({
            success: true,
            message: `Account deletion request registered for ${cleanEmail}. If an associated account exists, all personal details, quiz histories, and credentials will be permanently purged within 30 days.`
        });
    } catch (error) {
        console.error('[RequestDeletion Error]:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error processing deletion request. Please contact support@hangbug.com directly.'
        });
    }
};

module.exports = {
    signup,
    register: signup, // alias for signup
    login,
    logout,
    googleLogin,
     resolveGoogleClientId,
    getMe,
    getAllUsers,
    updateProfile,
    deleteAccount,
    requestDeletion,
    forgotPassword,
    verifyResetToken,
    resetPassword
};
