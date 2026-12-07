const fs = require('fs');
const path = require('path');

const rawPath = path.join(__dirname, 'raw_python_mcqs.txt');
const rawText = fs.readFileSync(rawPath, 'utf8');

const lines = rawText.split(/\r?\n/);

const sessions = {};
let currentSession = null;
let currentQuestion = null;
let inAnswerKey = false;
const answerKeys = {};

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check for Answer Key header: "Session 1 – Answer Key"
    const akHeaderMatch = trimmed.match(/^Session\s+(\d+)\s+[–-]\s+Answer\s+Key$/i);
    if (akHeaderMatch) {
        if (currentQuestion && currentSession) {
            sessions[currentSession].questions.push(currentQuestion);
            currentQuestion = null;
        }
        currentSession = parseInt(akHeaderMatch[1], 10);
        inAnswerKey = true;
        if (!answerKeys[currentSession]) answerKeys[currentSession] = {};
        continue;
    }

    // Check for Session header: "Session 1 – Basics of Python"
    const sessionMatch = trimmed.match(/^Session\s+(\d+)\s+[–-]\s+(.+)$/);
    if (sessionMatch) {
        if (currentQuestion && currentSession) {
            sessions[currentSession].questions.push(currentQuestion);
            currentQuestion = null;
        }
        currentSession = parseInt(sessionMatch[1], 10);
        inAnswerKey = false;
        sessions[currentSession] = {
            sessionNumber: currentSession,
            title: sessionMatch[2].trim(),
            questions: []
        };
        continue;
    }

    if (inAnswerKey) {
        // Parse table rows like "| 1. B   | 11. D   | 21. D   | 31. C   | 41. D   |"
        const pairs = trimmed.matchAll(/(\d+)\.\s*([A-D])/g);
        for (const m of pairs) {
            answerKeys[currentSession][parseInt(m[1], 10)] = m[2];
        }
        continue;
    }

    if (!currentSession) continue;

    // Check for Question start: "1.\tWho developed..." or "1. Who developed..."
    const qMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (qMatch && !trimmed.match(/^[A-D]\./)) {
        if (currentQuestion) {
            sessions[currentSession].questions.push(currentQuestion);
        }
        currentQuestion = {
            number: parseInt(qMatch[1], 10),
            question: qMatch[2].trim(),
            options: [],
            rawOptions: {}
        };
        continue;
    }

    // Check for Option: "A.\tBjarne Stroustrup" or "A. Bjarne Stroustrup"
    const optMatch = trimmed.match(/^([A-D])\.\s+(.+)$/);
    if (optMatch && currentQuestion) {
        const letter = optMatch[1];
        const text = optMatch[2].trim();
        currentQuestion.rawOptions[letter] = text;
        currentQuestion.options.push(text);
        continue;
    }

    // Otherwise, it's a continuation line of the current question (e.g. code snippet)
    if (currentQuestion && currentQuestion.options.length === 0) {
        currentQuestion.question += '\n' + line.replace(/^\s+/, (m) => m);
    }
}

if (currentQuestion && currentSession && !inAnswerKey) {
    sessions[currentSession].questions.push(currentQuestion);
}

let totalQuestions = 0;
const sessionNumbers = Object.keys(sessions).map(Number).sort((a, b) => a - b);

for (const sNum of sessionNumbers) {
    const sess = sessions[sNum];
    const ak = answerKeys[sNum] || {};
    const formatted = sess.questions.map(q => {
        const ansLetter = ak[q.number];
        const correctText = q.rawOptions[ansLetter];
        if (!correctText) {
            throw new Error(`Missing answer for Session ${sNum} Q${q.number} (letter: ${ansLetter})`);
        }
        if (q.options.length !== 4) {
            throw new Error(`Session ${sNum} Q${q.number} has ${q.options.length} options`);
        }
        return {
            question: q.question,
            options: q.options,
            correctAnswer: correctText,
            category: 'Python',
            session: sNum,
            difficulty: 'medium'
        };
    });

    const outPath = path.join(__dirname, `python_session${sNum}.json`);
    fs.writeFileSync(outPath, JSON.stringify(formatted, null, 2), 'utf8');
    console.log(`Session ${sNum} (${sess.title}): ${formatted.length} questions -> python_session${sNum}.json`);
    totalQuestions += formatted.length;
}

console.log(`\nTotal parsed: ${totalQuestions} questions across ${sessionNumbers.length} sessions.`);
