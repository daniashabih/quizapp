const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { AGILE_DEVOPS_QUESTIONS, AGILE_DEVOPS_SESSIONS } = require('../api/_models/agileDevopsQuestionsData');
const prisma = require('../api/_config/prisma');
const Category = require('../api/_models/categoryModel');
const Question = require('../api/_models/questionModel');
const Attempt = require('../api/_models/attemptModel');

const EXPECTED_SESSIONS = {
    1: { title: 'Session 1: Software Characteristics', shortTitle: 'Software Characteristics', count: 59 },
    2: { title: 'Session 2: Software Development Life Cycle', shortTitle: 'Software Development Life Cycle', count: 59 },
    3: { title: 'Session 3: Linear Process Models', shortTitle: 'Linear Process Models', count: 58 },
    4: { title: 'Session 4: Iterative Process Models', shortTitle: 'Iterative Process Models', count: 60 },
    5: { title: 'Session 5: Specialized Process Models', shortTitle: 'Specialized Process Models', count: 60 },
    6: { title: 'Session 6: Agile Software Development - I', shortTitle: 'Agile Software Development - I', count: 60 },
    7: { title: 'Session 7: Agile Software Development - II', shortTitle: 'Agile Software Development - II', count: 60 },
    8: { title: 'Session 8: Extreme Programming', shortTitle: 'Extreme Programming', count: 60 },
    9: { title: 'Session 9: Scrum', shortTitle: 'Scrum', count: 60 },
    10: { title: 'Session 10: Agile Process Models - I', shortTitle: 'Agile Process Models - I', count: 60 },
    11: { title: 'Session 11: Agile Process Models - II', shortTitle: 'Agile Process Models - II', count: 60 },
    12: { title: 'Session 12: Comparing Agile with Traditional Models', shortTitle: 'Comparing Agile with Traditional Models', count: 51 },
    13: { title: 'Session 13: Introduction to DevOps and Configuration Management', shortTitle: 'Introduction to DevOps and Configuration Management', count: 60 },
    14: { title: 'Session 14: Continuous Integration and Delivery', shortTitle: 'Continuous Integration and Delivery', count: 52 },
    15: { title: 'Session 15: Continuous Deployment and Monitoring', shortTitle: 'Continuous Deployment and Monitoring', count: 60 },
    16: { title: 'Session 16: DevOps Tools', shortTitle: 'DevOps Tools', count: 60 }
};

test('1. Agile & DevOps Question Bank: all 16 session JSON/CSV files and data module exist with exact titles and 939 unique MCQs', () => {
    assert.equal(Object.keys(AGILE_DEVOPS_SESSIONS).length, 16, 'Must define 16 Agile & DevOps sessions');
    assert.equal(AGILE_DEVOPS_QUESTIONS.length, 939, 'Must contain 939 Agile & DevOps MCQs');

    let grandTotal = 0;
    for (let s = 1; s <= 16; s++) {
        assert.equal(AGILE_DEVOPS_SESSIONS[s], EXPECTED_SESSIONS[s].shortTitle, `Session ${s} title must match`);

        const jsonPath = path.join(__dirname, '..', 'scripts', `agile_devops_session${s}.json`);
        const csvPath = path.join(__dirname, '..', 'scripts', `agile_devops_session${s}.csv`);
        assert.ok(fs.existsSync(jsonPath), `Missing ${jsonPath}`);
        assert.ok(fs.existsSync(csvPath), `Missing ${csvPath}`);

        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        assert.equal(data.category, 'Agile & DevOps');
        assert.equal(data.session, s);
        assert.equal(data.title, EXPECTED_SESSIONS[s].title);
        assert.equal(data.shortTitle, EXPECTED_SESSIONS[s].shortTitle);
        assert.equal(data.totalQuestions, EXPECTED_SESSIONS[s].count);
        assert.equal(data.questions.length, EXPECTED_SESSIONS[s].count);
        grandTotal += data.questions.length;
    }
    assert.equal(grandTotal, 939, 'Total unique Agile & DevOps MCQs must equal 939');
});

test('2. Every single one of the 939 Agile & DevOps MCQs has zero duplicates and grades uniquely', () => {
    const seen = new Map();
    for (let s = 1; s <= 16; s++) {
        const jsonPath = path.join(__dirname, '..', 'scripts', `agile_devops_session${s}.json`);
        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        data.questions.forEach((q, idx) => {
            assert.equal(q.options.length, 4, `Session ${s} Q${idx + 1} must have 4 options`);
            assert.ok(q.options.includes(q.correctAnswer), `Session ${s} Q${idx + 1} correctAnswer must exist in options`);

            const correctIdx = Attempt.getQuestionCorrectIndex(q);
            assert.ok(correctIdx >= 0 && correctIdx < 4, `Session ${s} Q${idx + 1} must resolve valid correct index`);
            assert.equal(q.options[correctIdx], q.correctAnswer);
            assert.equal(Attempt.evaluateAnswerCorrectness(correctIdx, q), true);

            for (let i = 0; i < 4; i++) {
                if (i !== correctIdx) {
                    assert.equal(
                        Attempt.evaluateAnswerCorrectness(i, q),
                        false,
                        `Session ${s} Q${idx + 1} option ${i} should evaluate false`
                    );
                }
            }

            const norm = Question.normalizeQuestionText(q.questionText);
            assert.equal(seen.has(norm), false, `Duplicate question found (${seen.get(norm)} vs S${s} Q${idx + 1}): ${q.questionText}`);
            seen.set(norm, `S${s} Q${idx + 1}`);
        });
    }
    assert.equal(seen.size, 939);
});

test('3. Question.getSessionsByCategory & getFiltered enrich all 16 Agile & DevOps sessions and support "Agile and DevOps" alias', async () => {
    const originalFindMany = prisma.question.findMany;
    const mockSessionRows = [];
    for (let s = 1; s <= 16; s++) {
        for (let i = 0; i < EXPECTED_SESSIONS[s].count; i++) {
            mockSessionRows.push({ session: s });
        }
    }
    prisma.question.findMany = async () => mockSessionRows;

    try {
        const sessions = await Question.getSessionsByCategory('Agile & DevOps');
        assert.equal(sessions.length, 16);
        for (let s = 1; s <= 16; s++) {
            const entry = sessions.find(x => x.session === s);
            assert.ok(entry, `Session ${s} must exist`);
            assert.equal(entry.title, EXPECTED_SESSIONS[s].shortTitle);
            assert.equal(entry.count, EXPECTED_SESSIONS[s].count);
        }

        const aliasSessions = await Question.getSessionsByCategory('Agile and DevOps');
        assert.equal(aliasSessions.length, 16);
        assert.equal(aliasSessions[0].title, EXPECTED_SESSIONS[1].shortTitle);
        assert.equal(aliasSessions[15].title, EXPECTED_SESSIONS[16].shortTitle);

        prisma.question.findMany = async () => ([
            {
                id: 'agile_q_1',
                category: 'Agile & DevOps',
                session: 16,
                questionText: 'Chef Automate can be used to publish new cookbooks to:',
                options: JSON.stringify(['Puppet Forge', 'Jenkins', 'Chef Supermarket', 'SVN']),
                correctAnswer: 'Chef Supermarket',
                explanation: '',
                createdAt: new Date()
            }
        ]);
        const filtered = await Question.getFiltered({ category: 'Agile and DevOps', session: 16 });
        assert.equal(filtered.length, 1);
        assert.equal(filtered[0].sessionTitle, EXPECTED_SESSIONS[16].shortTitle);
    } finally {
        prisma.question.findMany = originalFindMany;
    }
});

test('4. Category.getAll does not synthesize Agile & DevOps when the database is unavailable', async () => {
    const originalFindMany = prisma.category.findMany;
    const originalGroupBy = prisma.question.groupBy;
    const originalQuestionFindMany = prisma.question.findMany;
    prisma.category.findMany = async () => {
        throw new Error('Simulated offline fallback');
    };
    prisma.question.groupBy = async () => [];
    prisma.question.findMany = async () => [];
    try {
        await assert.rejects(Category.getAll(), /Simulated offline fallback/);
    } finally {
        prisma.category.findMany = originalFindMany;
        prisma.question.groupBy = originalGroupBy;
        prisma.question.findMany = originalQuestionFindMany;
    }
});

test('5. Web & Mobile client files support Agile & DevOps logo assets, "agile and devops" search aliases, and sessionTitle', () => {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'assets', 'tech-logos', 'devops.svg')));
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'mobile', 'assets', 'tech_logos', 'devops.svg')));

    const webTech = fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'quiz', 'Technologies.jsx'), 'utf8');
    assert.ok(webTech.includes("q === 'agile and devops'"), 'Web Technologies.jsx must match "agile and devops" search alias');
    assert.ok(webTech.includes('hasSessionTitles'), 'Web Technologies.jsx must render session titles');
    assert.ok(webTech.includes('sessionTitle'), 'Web Technologies.jsx must pass sessionTitle when starting a session');

    const webLogos = fs.readFileSync(path.join(__dirname, '..', 'src', 'utils', 'techLogos.js'), 'utf8');
    assert.ok(webLogos.includes("'agile and devops': ['devops']"), 'Web techLogos.js must resolve "agile and devops"');

    const mobileExplore = fs.readFileSync(
        path.join(__dirname, '..', 'mobile', 'lib', 'screens', 'explore', 'explore_screen.dart'),
        'utf8'
    );
    assert.ok(mobileExplore.includes("q == 'agile and devops'"), 'Mobile ExploreScreen must match "agile and devops" search alias');
    assert.ok(mobileExplore.includes('getCategorySessionDetails'), 'Mobile ExploreScreen must fetch detailed sessions');
    assert.ok(mobileExplore.includes('hasCustomTitles'), 'Mobile ExploreScreen must display custom session titles');

    const mobileLogos = fs.readFileSync(
        path.join(__dirname, '..', 'mobile', 'lib', 'core', 'constants', 'tech_logo_registry.dart'),
        'utf8'
    );
    assert.ok(mobileLogos.includes("'agile and devops': ['devops']"), 'Mobile TechLogoRegistry must resolve "agile and devops"');
});
