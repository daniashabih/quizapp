const fs = require('fs');
const path = require('path');

function normalizeQuestionText(text) {
    return String(text || '')
        .trim()
        .toLowerCase()
        .replace(/_+/g, '_')
        .replace(/\s+/g, ' ');
}

async function postQuestionWithRetry(baseUrl, token, payload, maxRetries = 2) {
    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const postRes = await fetch(`${baseUrl}/api/questions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(payload)
            });

            if (postRes.ok) {
                return { ok: true };
            }

            const errText = await postRes.text();
            lastError = `HTTP ${postRes.status}: ${errText}`;
        } catch (err) {
            lastError = err.message;
        }

        if (attempt < maxRetries) {
            await new Promise(r => setTimeout(r, 250 * (attempt + 1)));
        }
    }
    return { ok: false, error: lastError };
}

async function syncAllPythonSessions() {
    const BASE_URL = process.env.LIVE_API_URL || 'https://www.hangbug.com';
    const CATEGORY_NAME = 'Python';
    const TOTAL_SESSIONS = 15;

    console.log('================================================================');
    console.log(`  UPLOADING ALL 15 PYTHON SESSIONS (768 MCQs) TO LIVE SERVER (${BASE_URL})`);
    console.log('================================================================\n');

    // Step 1: Admin Login
    console.log('Logging in as Admin...');
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: process.env.ADMIN_EMAIL || 'admin@example.com',
            password: process.env.ADMIN_PASSWORD || 'AdminPassword123!'
        })
    });

    if (!loginRes.ok) {
        throw new Error(`Admin login failed with status ${loginRes.status}`);
    }

    const { token } = await loginRes.json();
    console.log('✅ Admin login successful.\n');

    // Step 2: Ensure Category Exists and is Enabled
    console.log(`Checking category "${CATEGORY_NAME}" on live server...`);
    const catRes = await fetch(`${BASE_URL}/api/categories`);
    const existingCats = catRes.ok ? await catRes.json() : [];
    const pythonCat = (Array.isArray(existingCats) ? existingCats : []).find(
        c => c.name.toLowerCase() === CATEGORY_NAME.toLowerCase()
    );

    if (!pythonCat || String(pythonCat.id).startsWith('cat_') || String(pythonCat.id).startsWith('mem_cat_')) {
        console.log(`Creating category "${CATEGORY_NAME}"...`);
        const createCatRes = await fetch(`${BASE_URL}/api/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ name: CATEGORY_NAME, isEnabled: true })
        });
        if (!createCatRes.ok) {
            const errTxt = await createCatRes.text();
            if (!errTxt.includes('already exists')) {
                throw new Error(`Failed to create category "${CATEGORY_NAME}": ${errTxt}`);
            }
        }
        console.log(`✅ Category "${CATEGORY_NAME}" ensured.\n`);
    } else {
        console.log(`✔ Category "${CATEGORY_NAME}" found (ID: ${pythonCat.id}, current questions: ${pythonCat.questionCount || 0}, isEnabled: ${pythonCat.isEnabled}).`);
        if (pythonCat.isEnabled === false) {
            console.log(`Enabling category "${CATEGORY_NAME}"...`);
            await fetch(`${BASE_URL}/api/categories/${pythonCat.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({ isEnabled: true })
            });
            console.log(`✅ Category "${CATEGORY_NAME}" enabled.\n`);
        } else {
            console.log('');
        }
    }

    // Step 3: Fetch existing Python questions to avoid duplicates
    console.log(`Fetching existing "${CATEGORY_NAME}" questions from live server...`);
    const existingRes = await fetch(`${BASE_URL}/api/questions?category=${encodeURIComponent(CATEGORY_NAME)}&limit=5000`);
    const existingData = existingRes.ok ? await existingRes.json() : {};
    const existingQuestions = Array.isArray(existingData) ? existingData : (existingData.questions || []);

    const existingKeys = new Set();
    for (const q of existingQuestions) {
        const s = q.session || 1;
        existingKeys.add(`${s}::${normalizeQuestionText(q.question_text || q.questionText || q.question)}`);
    }
    console.log(`Found ${existingQuestions.length} existing "${CATEGORY_NAME}" questions.\n`);

    let totalUploaded = 0;
    let totalSkipped = 0;
    let totalFailed = 0;

    // Step 4: Upload each session
    const UPLOAD_BATCH_SIZE = 5;
    for (let s = 1; s <= TOTAL_SESSIONS; s++) {
        const filePath = path.join(__dirname, `python_session${s}.json`);
        const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        let sUploaded = 0;
        let sSkipped = 0;
        let sFailed = 0;

        console.log(`--- Session ${s} (${questions.length} questions) ---`);

        for (let i = 0; i < questions.length; i += UPLOAD_BATCH_SIZE) {
            const batch = questions.slice(i, i + UPLOAD_BATCH_SIZE);
            await Promise.all(batch.map(async q => {
                const key = `${s}::${normalizeQuestionText(q.question)}`;
                if (existingKeys.has(key)) {
                    sSkipped++;
                    totalSkipped++;
                    return;
                }

                const payload = {
                    category: CATEGORY_NAME,
                    session: s,
                    question_text: q.question,
                    options: q.options,
                    correct_answer: q.correctAnswer,
                    explanation: ''
                };

                const res = await postQuestionWithRetry(BASE_URL, token, payload);
                if (res.ok) {
                    sUploaded++;
                    totalUploaded++;
                    existingKeys.add(key);
                } else {
                    sFailed++;
                    totalFailed++;
                    console.error(`  ❌ Failed Q: "${q.question.slice(0, 50)}..." -> ${res.error}`);
                }
            }));
        }

        console.log(`Session ${s} done: ${sUploaded} uploaded, ${sSkipped} skipped, ${sFailed} failed.\n`);
    }

    console.log('================================================================');
    console.log(`  SYNC COMPLETE: ${totalUploaded} uploaded, ${totalSkipped} skipped, ${totalFailed} failed.`);
    console.log('================================================================');
}

syncAllPythonSessions().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
