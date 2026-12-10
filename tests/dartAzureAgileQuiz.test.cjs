const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const prisma = require('../api/_config/prisma');
const Category = require('../api/_models/categoryModel');
const Question = require('../api/_models/questionModel');
const Attempt = require('../api/_models/attemptModel');
const { resolveQuestionTechnologies } = require('../api/_utils/ragTechnology');

const DATASET_PATH = path.join(__dirname, '..', 'scripts', 'dart_azure_agile_session1.json');

test('1. Dart, Azure, Agile Question Bank: JSON exists with exact category, session 1, and 15 MCQs', () => {
    assert.ok(fs.existsSync(DATASET_PATH), `Missing ${DATASET_PATH}`);
    const data = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf8'));

    assert.equal(data.category, 'Dart, Azure, Agile');
    assert.equal(data.session, 1);
    assert.equal(data.title, 'Session 1');
    assert.equal(data.totalQuestions, 15);
    assert.equal(data.questions.length, 15);
});

test('2. Every single one of the 15 MCQs has 4 unique options, verified answer, explanation, zero duplicates, and grades uniquely', () => {
    const data = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf8'));
    const seen = new Map();

    data.questions.forEach((q, idx) => {
        assert.ok(String(q.questionText || '').trim().length > 0, `Q${idx + 1} questionText must be non-empty`);
        assert.ok(String(q.explanation || '').trim().length > 0, `Q${idx + 1} explanation must be non-empty`);
        assert.equal(Array.isArray(q.options), true, `Q${idx + 1} options must be an array`);
        assert.equal(q.options.length, 4, `Q${idx + 1} must have 4 options`);
        assert.equal(new Set(q.options).size, 4, `Q${idx + 1} options must be distinct`);
        assert.ok(q.options.includes(q.correctAnswer), `Q${idx + 1} correctAnswer must exist in options`);

        const correctIdx = Attempt.getQuestionCorrectIndex(q);
        assert.ok(correctIdx >= 0 && correctIdx < 4, `Q${idx + 1} must resolve valid correct index`);
        assert.equal(q.options[correctIdx], q.correctAnswer);
        assert.equal(Attempt.evaluateAnswerCorrectness(correctIdx, q), true);

        for (let i = 0; i < 4; i++) {
            if (i !== correctIdx) {
                assert.equal(
                    Attempt.evaluateAnswerCorrectness(i, q),
                    false,
                    `Q${idx + 1} option ${i} should evaluate false`
                );
            }
        }

        const norm = Question.normalizeQuestionText(q.questionText);
        assert.equal(seen.has(norm), false, `Duplicate question found (${seen.get(norm)} vs Q${idx + 1}): ${q.questionText}`);
        seen.set(norm, `Q${idx + 1}`);
    });

    assert.equal(seen.size, 15);
});

test('3. Backend Category fallback and RAG resolver support "Dart, Azure, Agile"', async () => {
    const originalFindMany = prisma.category.findMany;
    prisma.category.findMany = async () => {
        throw new Error('Simulated offline DB');
    };

    try {
        const cat = await Category.findByName('Dart, Azure, Agile');
        assert.ok(cat, 'Category.findByName should resolve "Dart, Azure, Agile" from DEFAULT_CATEGORIES fallback');
        assert.equal(cat.name, 'Dart, Azure, Agile');
        assert.equal(cat.isEnabled, true);
    } finally {
        prisma.category.findMany = originalFindMany;
    }

    const techs = resolveQuestionTechnologies(
        'Dart, Azure, Agile',
        'Which file includes metadata in Dart applications? pubspec.yaml'
    );
    assert.ok(techs.includes('dart'), 'Should prioritize or include dart');
    assert.ok(techs.includes('azure'), 'Should include azure');
    assert.ok(techs.includes('agile & devops'), 'Should normalize Agile to agile & devops');
});

test('4. Web & Mobile client sources support multi-domain filtering and search for Dart, Azure, Agile', () => {
    const webTech = fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'quiz', 'Technologies.jsx'), 'utf8');
    assert.ok(webTech.includes('matchesTechnologyDomain'), 'Web Technologies.jsx must use matchesTechnologyDomain');
    assert.ok(webTech.includes("name.includes('azure')"), 'Web Technologies.jsx must match combined azure tracks on search');
    assert.ok(webTech.includes("name.includes('agile')"), 'Web Technologies.jsx must match combined agile tracks on search');

    const mobileExplore = fs.readFileSync(
        path.join(__dirname, '..', 'mobile', 'lib', 'screens', 'explore', 'explore_screen.dart'),
        'utf8'
    );
    assert.ok(mobileExplore.includes('_matchesDomain'), 'Mobile ExploreScreen must use _matchesDomain');
    assert.ok(mobileExplore.includes("name.contains('azure')"), 'Mobile ExploreScreen must match combined azure tracks on search');
    assert.ok(mobileExplore.includes("name.contains('agile')"), 'Mobile ExploreScreen must match combined agile tracks on search');
});
