const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('1. GA4 analytics module defines all 8 SXO events and strips PII/sensitive quiz payloads', async () => {
    const analytics = await import('../src/utils/analytics.js');

    // Verify PII & sensitive quiz data redaction
    const cleaned = analytics.sanitizeAnalyticsParams({
        quiz_category: 'JavaScript',
        percentage: 85,
        email: 'learner@example.com',
        password: 'Password123!',
        learner_name: 'Jane Doe',
        user_name: 'janedoe',
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sig',
        answer_text: 'let x = 1',
        question_text: 'What is hoisting?',
        safe_note: 'email me at user@domain.com'
    });

    assert.equal(cleaned.quiz_category, 'JavaScript');
    assert.equal(cleaned.percentage, 85);
    assert.equal('email' in cleaned, false);
    assert.equal('password' in cleaned, false);
    assert.equal('learner_name' in cleaned, false);
    assert.equal('user_name' in cleaned, false);
    assert.equal('token' in cleaned, false);
    assert.equal('answer_text' in cleaned, false);
    assert.equal('question_text' in cleaned, false);
    assert.equal('safe_note' in cleaned, false);

    // Verify all required tracker helpers exist
    assert.equal(typeof analytics.trackPageView, 'function');
    assert.equal(typeof analytics.trackTechnologyView, 'function');
    assert.equal(typeof analytics.trackQuizStart, 'function');
    assert.equal(typeof analytics.trackQuizCompletion, 'function');
    assert.equal(typeof analytics.trackSignUp, 'function');
    assert.equal(typeof analytics.trackLogin, 'function');
    assert.equal(typeof analytics.trackGameStart, 'function');
    assert.equal(typeof analytics.trackCertificateView, 'function');

    // Verify conversion catalog includes technology_view and certificate_view
    const names = new Set(analytics.GA4_CONVERSION_EVENTS.map(e => e.eventName));
    for (const expected of ['sign_up', 'login', 'technology_view', 'quiz_start', 'quiz_complete', 'game_start', 'certificate_view']) {
        assert.ok(names.has(expected), `GA4_CONVERSION_EVENTS missing ${expected}`);
    }
});

test('2. Web pages wire all 8 SXO analytics events cleanly', () => {
    const appJsx = readText('src/App.jsx');
    const techJsx = readText('src/pages/quiz/Technologies.jsx');
    const techDetailJsx = readText('src/pages/quiz/TechnologyDetail.jsx');
    const quizJsx = readText('src/pages/quiz/Quiz.jsx');
    const authJsx = readText('src/pages/auth/Auth.jsx');
    const gamePlayerJsx = readText('src/pages/games/GamePlayer.jsx');
    const certViewJsx = readText('src/pages/certificates/CertificateView.jsx');

    assert.ok(appJsx.includes('trackPageView'), 'App.jsx must track page_view');
    assert.ok(techJsx.includes('trackTechnologyView'), 'Technologies.jsx must track technology_view');
    assert.ok(techDetailJsx.includes('trackTechnologyView'), 'TechnologyDetail.jsx must track technology_view');
    assert.ok(quizJsx.includes('trackQuizStart'), 'Quiz.jsx must track quiz_start');
    assert.ok(quizJsx.includes('trackQuizCompletion'), 'Quiz.jsx must track quiz_complete');
    assert.ok(authJsx.includes('trackSignUp') && authJsx.includes('trackLogin'), 'Auth.jsx must track sign_up and login');
    assert.ok(gamePlayerJsx.includes('trackGameStart'), 'GamePlayer.jsx must track game_start');
    assert.ok(certViewJsx.includes('trackCertificateView'), 'CertificateView.jsx must track certificate_view');
});

test('3. Homepage & Auth implement clear SXO messaging, honest CTAs, and accessible forms', () => {
    const landing = readText('src/pages/Landing.jsx');
    const auth = readText('src/pages/auth/Auth.jsx');
    const inputField = readText('src/components/ui/InputField.jsx');

    assert.ok(landing.includes('Who Should Use Hangbug?'), 'Landing.jsx must explain who should use Hangbug');
    assert.ok(landing.includes('savedAttempts'), 'Landing.jsx must surface returning-user saved quiz resume CTA');
    assert.ok(landing.includes('Start Free Quiz'), 'Landing.jsx must have clear guest primary CTA');
    assert.ok(landing.includes('Play Coding Games'), 'Landing.jsx must surface Coding Games CTA');

    assert.ok(auth.includes('role="alert"'), 'Auth.jsx error banner must use role="alert"');
    assert.ok(auth.includes('Free account includes:'), 'Auth.jsx must show honest free account benefits');
    assert.ok(!auth.includes('tabIndex={-1}'), 'Auth.jsx password visibility toggles must be keyboard focusable');
    assert.ok(inputField.includes('useId'), 'InputField.jsx must generate accessible label/input IDs via useId');
    assert.ok(inputField.includes('aria-invalid'), 'InputField.jsx must expose aria-invalid on error');
    assert.ok(inputField.includes('aria-describedby'), 'InputField.jsx must associate error text with aria-describedby');
});

test('4. Technology Discovery, Quiz Flow, and Results implement full SXO journey & accessibility', () => {
    const tech = readText('src/pages/quiz/Technologies.jsx');
    const techDetail = readText('src/pages/quiz/TechnologyDetail.jsx');
    const quiz = readText('src/pages/quiz/Quiz.jsx');
    const result = readText('src/pages/quiz/Result.jsx');

    assert.ok(tech.includes('DOMAIN_FILTERS'), 'Technologies.jsx must provide domain filter chips');
    assert.ok(tech.includes('role="dialog"') && tech.includes('aria-modal="true"'), 'Technologies.jsx session modal must be an accessible dialog');
    assert.ok(techDetail.includes('Instant Feedback:') && techDetail.includes('Save &amp; Resume:'), 'TechnologyDetail.jsx must explain how quizzes work');

    assert.ok(quiz.includes('How this quiz works:'), 'Quiz.jsx must show dismissible quiz instructions');
    assert.ok(quiz.includes('role="progressbar"') && quiz.includes('aria-valuenow'), 'Quiz.jsx progress bar must expose ARIA progressbar attributes');
    assert.ok(quiz.includes('role="dialog"'), 'Quiz.jsx confirmation modals must use role="dialog"');

    assert.ok(result.includes('Recommended Next Learning Steps'), 'Result.jsx must display Recommended Next Learning Steps');
    assert.ok(result.includes('Continue to Session'), 'Result.jsx must link to next session when passed');
    assert.ok(result.includes('handleShareLinkedIn'), 'Result.jsx LinkedIn share button must be wired');
    assert.ok(result.includes('Play Find The Bug'), 'Result.jsx must recommend related coding game');
});

test('5. Flutter Mobile mirrors SXO domain filters, quiz instructions, next steps, and privacy-safe analytics', () => {
    const analyticsDart = readText('mobile/lib/services/analytics_service.dart');
    const exploreDart = readText('mobile/lib/screens/explore/explore_screen.dart');
    const quizDart = readText('mobile/lib/screens/quiz/quiz_screen.dart');
    const resultDart = readText('mobile/lib/screens/results/result_screen.dart');
    const certDart = readText('mobile/lib/screens/certificates/certificate_view_screen.dart');
    const gameDart = readText('mobile/lib/screens/games/game_player_screen.dart');

    assert.ok(analyticsDart.includes('trackTechnologyView') && analyticsDart.includes('trackCertificateView'));
    assert.ok(exploreDart.includes('FilterChip') && exploreDart.includes('AnalyticsService.trackTechnologyView'));
    assert.ok(quizDart.includes('How This Quiz Works') && quizDart.includes('AnalyticsService.trackQuizStart'));
    assert.ok(resultDart.includes('Recommended Next Learning Steps') && resultDart.includes('Continue to Session'));
    assert.ok(certDart.includes('AnalyticsService.trackCertificateView'));
    assert.ok(gameDart.includes('AnalyticsService.trackGameStart'));
});
