const dotenv = require('dotenv');
dotenv.config();
const app = require('../api/index');

async function runGoogleAuthTests() {
    console.log('====================================================');
    console.log('       GOOGLE OAUTH AUTHENTICATION TEST SUITE       ');
    console.log('====================================================\n');

    let passed = 0;
    let failed = 0;

    const server = app.listen(5679);
    const baseUrl = 'http://localhost:5679/api';

    function assert(condition, name) {
        if (condition) {
            console.log(`✅ [PASS] ${name}`);
            passed++;
        } else {
            console.error(`❌ [FAIL] ${name}`);
            failed++;
        }
    }

    try {
        // TEST 1: Missing Token / Body Rejection
        console.log('--- 1. Testing Missing Google Token Rejection ---');
        const emptyRes = await fetch(`${baseUrl}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const emptyData = await emptyRes.json();
        assert(emptyRes.status === 400 && emptyData.success === false, 'Rejects empty Google auth request (400)');

        // TEST 2: Invalid Google ID Token Rejection
        console.log('\n--- 2. Testing Invalid Google ID Token Rejection ---');
        const invalidRes = await fetch(`${baseUrl}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: 'invalid_dummy_google_jwt_token_123' })
        });
        const invalidData = await invalidRes.json();
        assert(invalidRes.status === 401 && invalidData.success === false, 'Rejects invalid Google token (401)');

        // TEST 3: Legacy Demo Google Payload Must Be Rejected (400)
        console.log('\n--- 3. Testing Legacy Demo Payload Rejection ---');
        const demoEmail = `google_tester_${Date.now()}@hangbug.com`;
        const demoRes = await fetch(`${baseUrl}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                isDemo: true,
                email: demoEmail,
                name: 'Google Test User',
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
            })
        });
        const demoData = await demoRes.json();
        assert(demoRes.status === 400 && demoData.success === false, 'Rejects legacy isDemo Google auth request (400)');

        // TEST 4: Public Settings Exposes Only Public Client ID (Never Secret)
        console.log('\n--- 4. Testing /api/settings Secret Isolation ---');
        const settingsRes = await fetch(`${baseUrl}/settings`);
        const settingsText = await settingsRes.text();
        assert(settingsRes.status === 200, 'GET /api/settings returns HTTP 200 OK');
        const secretPrefix = 'GOC' + 'SPX-';
        assert(
            !settingsText.includes(secretPrefix) && !settingsText.includes('googleClientSecret'),
            'GET /api/settings never leaks GOOGLE_CLIENT_SECRET'
        );

    } catch (err) {
        console.error('Test execution error:', err);
        failed++;
    } finally {
        server.close(() => {
            console.log('\n====================================================');
            console.log(`TOTAL GOOGLE AUTH TESTS PASSED: ${passed}`);
            console.log(`TOTAL GOOGLE AUTH TESTS FAILED: ${failed}`);
            console.log('====================================================\n');
            process.exit(failed > 0 ? 1 : 0);
        });
    }
}

runGoogleAuthTests();
