const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

if (fs.existsSync(path.resolve(__dirname, '../.env.local'))) {
    dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
} else if (fs.existsSync(path.resolve(__dirname, '../.env'))) {
    dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

function normalizeQuestionText(text) {
    return String(text || '')
        .trim()
        .toLowerCase()
        .replace(/_+/g, '_')
        .replace(/\s+/g, ' ');
}

function csvEscape(val) {
    const s = String(val ?? '');
    if (/[",\r\n]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function buildCsvBuffer(categoryName, session, shortTitle, questions) {
    const rows = [
        'category,session,session_title,question,option1,option2,option3,option4,correct_answer,explanation',
        ...questions.map(q => [
            categoryName,
            session,
            shortTitle,
            q.questionText,
            q.options[0],
            q.options[1],
            q.options[2],
            q.options[3],
            q.correctAnswer,
            q.explanation || ''
        ].map(csvEscape).join(','))
    ];
    return Buffer.from(rows.join('\n'), 'utf8');
}

async function importCsvChunkWithRetry(baseUrl, token, csvBuffer, filename, maxRetries = 2) {
    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const form = new FormData();
            form.append('file', new Blob([csvBuffer], { type: 'text/csv' }), filename);
            const res = await fetch(`${baseUrl}/api/questions/import`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: form
            });

            if (res.ok) {
                return { ok: true, data: await res.json() };
            }
            const errText = await res.text();
            lastError = `HTTP ${res.status}: ${errText}`;
        } catch (err) {
            lastError = err.message;
        }

        if (attempt < maxRetries) {
            await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
        }
    }
    return { ok: false, error: lastError };
}

async function deleteQuestionsInBatches(baseUrl, token, ids) {
    const BATCH_SIZE = 8;
    let deleted = 0;
    for (let i = 0; i < ids.length; i += BATCH_SIZE) {
        const batch = ids.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(async (qId) => {
            try {
                const res = await fetch(`${baseUrl}/api/questions/${qId}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) deleted++;
            } catch (err) {
                console.error(`Delete error for ${qId}:`, err.message);
            }
        }));
        await new Promise(r => setTimeout(r, 60));
    }
    return deleted;
}

async function syncAllAgileDevOpsSessions() {
    const BASE_URL = process.env.LIVE_API_URL || 'https://www.hangbug.com';
    const CATEGORY_NAME = 'Agile & DevOps';
    const TOTAL_SESSIONS = 16;

    console.log('================================================================');
    console.log(`  UPLOADING ALL 16 AGILE & DEVOPS SESSIONS (939 MCQs) TO LIVE (${BASE_URL})`);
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
    const agileCat = (Array.isArray(existingCats) ? existingCats : []).find(
        c => c.name.toLowerCase() === CATEGORY_NAME.toLowerCase() || c.name.toLowerCase() === 'agile and devops'
    );

    const effectiveCategoryName = agileCat ? agileCat.name : CATEGORY_NAME;

    if (!agileCat || String(agileCat.id).startsWith('cat_') || String(agileCat.id).startsWith('mem_cat_')) {
        console.log(`Creating category "${CATEGORY_NAME}"...`);
        const createCatRes = await fetch(`${BASE_URL}/api/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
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
        console.log(`✔ Category "${agileCat.name}" found (ID: ${agileCat.id}, current questions: ${agileCat.questionCount || 0}, isEnabled: ${agileCat.isEnabled}).`);
        if (agileCat.isEnabled === false) {
            await fetch(`${BASE_URL}/api/categories/${agileCat.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ isEnabled: true })
            });
            console.log(`✅ Category "${agileCat.name}" enabled.\n`);
        } else {
            console.log('');
        }
    }

    // Step 3: Load all 16 sessions from JSON files
    const sessionPacks = [];
    const expectedByNormText = new Map();

    for (let s = 1; s <= TOTAL_SESSIONS; s++) {
        const jsonFile = path.resolve(__dirname, `agile_devops_session${s}.json`);
        if (!fs.existsSync(jsonFile)) {
            throw new Error(`Missing session file: ${jsonFile}`);
        }
        const sData = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
        sessionPacks.push(sData);
        for (const q of sData.questions) {
            expectedByNormText.set(normalizeQuestionText(q.questionText), {
                session: s,
                shortTitle: sData.shortTitle,
                question: q
            });
        }
    }

    // Step 4: Inspect existing live DB questions
    console.log(`Checking existing questions in "${effectiveCategoryName}"...`);
    const existingQRes = await fetch(`${BASE_URL}/api/questions?category=${encodeURIComponent(effectiveCategoryName)}`);
    const existingQs = existingQRes.ok ? await existingQRes.json() : [];
    const realDbQs = (Array.isArray(existingQs) ? existingQs : []).filter(q =>
        /^[0-9a-fA-F]{24}$/.test(String(q.id || q._id || ''))
    );
    console.log(`Found ${realDbQs.length} existing MongoDB question(s) in "${effectiveCategoryName}".`);

    const cleanExistingNormTexts = new Set();
    const overlappingToDeleteBeforeImport = [];
    const outdatedToDeleteAfterImport = [];

    for (const q of realDbQs) {
        const qId = String(q.id || q._id);
        const norm = normalizeQuestionText(q.question_text || q.questionText || '');
        const expected = expectedByNormText.get(norm);
        if (!expected) {
            outdatedToDeleteAfterImport.push(qId);
            continue;
        }
        const optsMatch = Array.isArray(q.options) &&
            q.options.length === expected.question.options.length &&
            q.options.every((opt, idx) => opt === expected.question.options[idx]);
        const ansMatch = (q.correct_answer || q.correctAnswer) === expected.question.correctAnswer;
        const sessMatch = Number(q.session || 1) === expected.session;
        const titleMatch = String(q.sessionTitle || '').trim() === expected.shortTitle;

        if (optsMatch && ansMatch && sessMatch && titleMatch) {
            cleanExistingNormTexts.add(norm);
        } else {
            overlappingToDeleteBeforeImport.push(qId);
        }
    }

    if (overlappingToDeleteBeforeImport.length > 0) {
        console.log(`Removing ${overlappingToDeleteBeforeImport.length} overlapping outdated question(s) before import...`);
        const del = await deleteQuestionsInBatches(BASE_URL, token, overlappingToDeleteBeforeImport);
        console.log(`✅ Removed ${del} overlapping question(s).\n`);
    }

    // Step 5: Upload Sessions 1..16 via /api/questions/import in chunks
    let grandTotalUploaded = 0;
    let grandTotalSkipped = 0;
    let grandTotalFailed = 0;
    const CHUNK_SIZE = 30;

    for (const sData of sessionPacks) {
        const s = sData.session;
        const toUpload = sData.questions.filter(q => !cleanExistingNormTexts.has(normalizeQuestionText(q.questionText)));
        const alreadyCleanCount = sData.questions.length - toUpload.length;
        grandTotalSkipped += alreadyCleanCount;

        console.log('----------------------------------------------------------------');
        console.log(`📂 Session ${s}: "${sData.shortTitle}" (${sData.questions.length} total, ${toUpload.length} to upload, ${alreadyCleanCount} already clean)`);
        console.log('----------------------------------------------------------------');

        let sessionUploaded = 0;
        let sessionSkipped = 0;
        let sessionFailed = 0;

        for (let i = 0; i < toUpload.length; i += CHUNK_SIZE) {
            const chunk = toUpload.slice(i, i + CHUNK_SIZE);
            const csvBuf = buildCsvBuffer(effectiveCategoryName, s, sData.shortTitle, chunk);
            const filename = `agile_devops_session${s}_chunk${Math.floor(i / CHUNK_SIZE) + 1}.csv`;
            const res = await importCsvChunkWithRetry(BASE_URL, token, csvBuf, filename);

            if (res.ok) {
                sessionUploaded += Number(res.data?.success || 0);
                sessionSkipped += Number(res.data?.skipped || 0);
                sessionFailed += Number(res.data?.failed || 0);
                if (Number(res.data?.failed || 0) > 0 || Number(res.data?.skipped || 0) > 0) {
                    console.log(`   ℹ Chunk ${filename}:`, res.data?.message);
                }
            } else {
                sessionFailed += chunk.length;
                console.error(`   ❌ Failed chunk ${filename}: ${res.error}`);
            }
        }

        grandTotalUploaded += sessionUploaded;
        grandTotalSkipped += sessionSkipped;
        grandTotalFailed += sessionFailed;
        console.log(`✔ Session ${s} done: +${sessionUploaded} uploaded, ${alreadyCleanCount + sessionSkipped} skipped, ${sessionFailed} failed.`);
    }

    // Step 6: Remove outdated non-overlapping DB questions now that all 16 sessions are uploaded
    if (outdatedToDeleteAfterImport.length > 0) {
        console.log(`\nCleaning up ${outdatedToDeleteAfterImport.length} old outdated question(s) from "${effectiveCategoryName}"...`);
        const deleted = await deleteQuestionsInBatches(BASE_URL, token, outdatedToDeleteAfterImport);
        console.log(`✅ Cleanup complete. Deleted ${deleted} outdated question(s).`);
    }

    // Step 7: Live Verification
    console.log('\n================================================================');
    console.log('🔎 VERIFYING LIVE SERVER STATE...');
    console.log('================================================================');
    const verifySessionsRes = await fetch(`${BASE_URL}/api/questions/sessions?category=${encodeURIComponent(effectiveCategoryName)}`);
    const liveSessions = verifySessionsRes.ok ? await verifySessionsRes.json() : [];
    const verifyQuestionsRes = await fetch(`${BASE_URL}/api/questions?category=${encodeURIComponent(effectiveCategoryName)}`);
    const liveQuestions = verifyQuestionsRes.ok ? await verifyQuestionsRes.json() : [];

    console.log(`Live Sessions (${liveSessions.length}):`);
    for (const s of liveSessions) {
        console.log(`  - Session ${s.session}: ${s.title} (${s.count} questions)`);
    }

    console.log('\n================================================================');
    console.log('🎉 AGILE & DEVOPS LIVE SYNC SUMMARY:');
    console.log(`   - Newly Uploaded: ${grandTotalUploaded}`);
    console.log(`   - Skipped (Already Clean): ${grandTotalSkipped}`);
    console.log(`   - Failed: ${grandTotalFailed}`);
    console.log(`   - Live Total Questions in DB: ${Array.isArray(liveQuestions) ? liveQuestions.length : 0}`);
    console.log(`   - Live Total Sessions: ${Array.isArray(liveSessions) ? liveSessions.length : 0}`);
    console.log('================================================================\n');

    if (grandTotalFailed > 0 || !Array.isArray(liveQuestions) || liveQuestions.length !== 939 || liveSessions.length !== 16) {
        throw new Error(`Verification mismatch: expected 16 sessions / 939 questions, got ${liveSessions.length} sessions / ${Array.isArray(liveQuestions) ? liveQuestions.length : 0} questions (failed=${grandTotalFailed}).`);
    }
}

syncAllAgileDevOpsSessions().catch(err => {
    console.error('❌ Live sync failed:', err);
    process.exit(1);
});
