process.env.NODE_ENV = 'test';
process.env.HANGBUG_ALLOW_AI_TEST_OVERRIDE = '1';

const test = require('node:test');
const assert = require('node:assert/strict');
const prisma = require('../api/_config/prisma');
const Category = require('../api/_models/categoryModel');
const Question = require('../api/_models/questionModel');
const adminRoutes = require('../api/_routes/adminRoutes');
const { setAiProviderOverride } = require('../api/_services/aiProviderService');
const { detectBookSessions } = require('../api/_services/bookSessionDetectorService');
const bookQuizService = require('../api/_services/bookQuizGeneratorService');

/**
 * Minimal pure-JS multi-page searchable PDF builder so analyzePdfPages() (pdfjs-dist)
 * extracts each page accurately without external fixture binaries.
 */
function buildSearchablePdfBuffer(pageLinesList) {
    const objects = [];
    const pageCount = pageLinesList.length;
    const fontObjNum = 3 + pageCount * 2;

    const escapePdf = (str) => String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');

    objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    const kidsRefs = [];
    for (let i = 0; i < pageCount; i++) {
        kidsRefs.push(`${3 + i * 2} 0 R`);
    }
    objects.push(`2 0 obj\n<< /Type /Pages /Kids [${kidsRefs.join(' ')}] /Count ${pageCount} >>\nendobj\n`);

    for (let i = 0; i < pageCount; i++) {
        const pageObjNum = 3 + i * 2;
        const streamObjNum = pageObjNum + 1;
        const lines = pageLinesList[i];
        const ops = ['BT', '/F1 11 Tf', '40 740 Td', '14 TL'];
        for (const line of lines) {
            ops.push(`(${escapePdf(line)}) Tj T*`);
        }
        ops.push('ET');
        const streamBody = ops.join('\n');

        objects.push(
            `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontObjNum} 0 R >> >> /Contents ${streamObjNum} 0 R >>\nendobj\n`
        );
        objects.push(
            `${streamObjNum} 0 obj\n<< /Length ${Buffer.byteLength(streamBody, 'utf8')} >>\nstream\n${streamBody}\nendstream\nendobj\n`
        );
    }

    objects.push(`${fontObjNum} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const objStr of objects) {
        offsets.push(Buffer.byteLength(pdf, 'utf8'));
        pdf += objStr;
    }

    const xrefOffset = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    return Buffer.from(pdf, 'utf8');
}

function matchesWhere(record, where = {}) {
    if (!where || Object.keys(where).length === 0) return true;
    for (const [k, cond] of Object.entries(where)) {
        if (k === 'OR' && Array.isArray(cond)) {
            if (!cond.some(sub => matchesWhere(record, sub))) return false;
            continue;
        }
        const val = record[k];
        if (cond === null) {
            if (val !== null && val !== undefined) return false;
            continue;
        }
        if (typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date)) {
            if ('in' in cond) {
                if (!cond.in.includes(val)) return false;
            }
            if ('not' in cond) {
                if (val === cond.not) return false;
            }
            if ('lt' in cond) {
                if (!(val instanceof Date && val < cond.lt)) return false;
            }
            if ('equals' in cond) {
                const a = String(val ?? '');
                const b = String(cond.equals ?? '');
                const ok = cond.mode === 'insensitive' ? a.toLowerCase() === b.toLowerCase() : a === b;
                if (!ok) return false;
            }
            continue;
        }
        if (val !== cond) return false;
    }
    return true;
}

function applySelect(record, select) {
    if (!select || !record) return record;
    const out = {};
    for (const [k, enabled] of Object.entries(select)) {
        if (enabled) out[k] = record[k];
    }
    return out;
}

function installMockPrisma({ preSeedCategories = [], preSeedQuestions = [] } = {}) {
    const state = {
        jobs: new Map(),
        fileParts: new Map(),
        pages: new Map(),
        sessions: new Map(),
        categories: new Map(),
        questions: new Map(),
        idSeq: 1
    };
    const nextOid = () => `${String(state.idSeq++).padStart(24, '0')}`;

    for (const c of preSeedCategories) {
        const id = c.id || nextOid();
        state.categories.set(id, { id, isEnabled: true, createdAt: new Date(), ...c });
    }
    for (const q of preSeedQuestions) {
        const id = q.id || nextOid();
        state.questions.set(id, { id, createdAt: new Date(), updatedAt: new Date(), ...q });
    }

    const originals = {
        bookQuizJob: prisma.bookQuizJob,
        bookQuizFilePart: prisma.bookQuizFilePart,
        bookQuizPage: prisma.bookQuizPage,
        bookQuizSession: prisma.bookQuizSession,
        category: prisma.category,
        question: prisma.question
    };

    prisma.bookQuizJob = {
        create: async ({ data }) => {
            const id = nextOid();
            const rec = {
                id,
                processingLockId: '',
                processingLockedAt: null,
                processingHeartbeatAt: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
                ...data
            };
            state.jobs.set(id, rec);
            return { ...rec };
        },
        findUnique: async ({ where }) => {
            const rec = state.jobs.get(where.id);
            return rec ? { ...rec } : null;
        },
        findMany: async ({ where = {}, orderBy } = {}) => {
            let list = Array.from(state.jobs.values()).filter(j => matchesWhere(j, where));
            if (orderBy?.createdAt === 'desc') {
                list = list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }
            return list.map(j => ({ ...j }));
        },
        update: async ({ where, data }) => {
            const cur = state.jobs.get(where.id);
            if (!cur) throw new Error('BookQuizJob not found');
            const next = { ...cur, ...data, updatedAt: new Date() };
            state.jobs.set(where.id, next);
            return { ...next };
        },
        updateMany: async ({ where, data }) => {
            let count = 0;
            for (const [id, cur] of state.jobs.entries()) {
                if (matchesWhere(cur, where)) {
                    state.jobs.set(id, { ...cur, ...data, updatedAt: new Date() });
                    count++;
                }
            }
            return { count };
        },
        delete: async ({ where }) => {
            const cur = state.jobs.get(where.id);
            state.jobs.delete(where.id);
            return cur;
        }
    };

    prisma.bookQuizFilePart = {
        create: async ({ data }) => {
            const key = `${data.jobId}:${data.partIndex}`;
            const rec = { id: nextOid(), createdAt: new Date(), ...data };
            state.fileParts.set(key, rec);
            return rec;
        },
        upsert: async ({ where, update, create }) => {
            const { jobId, partIndex } = where.jobId_partIndex;
            const key = `${jobId}:${partIndex}`;
            const cur = state.fileParts.get(key);
            if (cur) {
                const next = { ...cur, ...update };
                state.fileParts.set(key, next);
                return next;
            }
            const rec = { id: nextOid(), createdAt: new Date(), ...create };
            state.fileParts.set(key, rec);
            return rec;
        },
        findMany: async ({ where = {} } = {}) => {
            return Array.from(state.fileParts.values())
                .filter(p => matchesWhere(p, where))
                .sort((a, b) => a.partIndex - b.partIndex);
        },
        deleteMany: async ({ where = {} } = {}) => {
            let count = 0;
            for (const [k, p] of state.fileParts.entries()) {
                if (matchesWhere(p, where)) {
                    state.fileParts.delete(k);
                    count++;
                }
            }
            return { count };
        }
    };

    prisma.bookQuizPage = {
        create: async ({ data }) => {
            const key = `${data.jobId}:${data.pageNumber}`;
            const rec = { id: nextOid(), ...data };
            state.pages.set(key, rec);
            return rec;
        },
        createMany: async ({ data }) => {
            for (const item of data || []) {
                const key = `${item.jobId}:${item.pageNumber}`;
                state.pages.set(key, { id: nextOid(), ...item });
            }
            return { count: (data || []).length };
        },
        upsert: async ({ where, update, create }) => {
            const { jobId, pageNumber } = where.jobId_pageNumber;
            const key = `${jobId}:${pageNumber}`;
            const cur = state.pages.get(key);
            if (cur) {
                const next = { ...cur, ...update };
                state.pages.set(key, next);
                return next;
            }
            const rec = { id: nextOid(), ...create };
            state.pages.set(key, rec);
            return rec;
        },
        findMany: async ({ where = {} } = {}) => {
            return Array.from(state.pages.values())
                .filter(p => matchesWhere(p, where))
                .sort((a, b) => a.pageNumber - b.pageNumber);
        },
        update: async ({ where, data }) => {
            const key = `${where.jobId_pageNumber.jobId}:${where.jobId_pageNumber.pageNumber}`;
            const cur = state.pages.get(key);
            if (!cur) throw new Error('BookQuizPage not found');
            const next = { ...cur, ...data };
            if (data.ocrAttempts?.increment) {
                next.ocrAttempts = (cur.ocrAttempts || 0) + data.ocrAttempts.increment;
            }
            state.pages.set(key, next);
            return next;
        },
        deleteMany: async ({ where = {} } = {}) => {
            let count = 0;
            for (const [k, p] of state.pages.entries()) {
                if (matchesWhere(p, where)) {
                    state.pages.delete(k);
                    count++;
                }
            }
            return { count };
        }
    };

    prisma.bookQuizSession = {
        create: async ({ data }) => {
            const id = nextOid();
            const rec = { id, generatedCount: 0, verifiedCount: 0, rejectedCount: 0, uploadedCount: 0, easyCount: 0, mediumCount: 0, hardCount: 0, batchAttempts: 0, consecutiveFailures: 0, lastError: '', ...data };
            state.sessions.set(id, rec);
            return { ...rec };
        },
        findFirst: async ({ where = {} } = {}) => {
            for (const s of state.sessions.values()) {
                if (matchesWhere(s, where)) return { ...s };
            }
            return null;
        },
        findMany: async ({ where = {} } = {}) => {
            return Array.from(state.sessions.values())
                .filter(s => matchesWhere(s, where))
                .sort((a, b) => a.sessionNumber - b.sessionNumber)
                .map(s => ({ ...s }));
        },
        update: async ({ where, data }) => {
            const cur = state.sessions.get(where.id);
            if (!cur) throw new Error('BookQuizSession not found');
            const next = { ...cur, ...data };
            state.sessions.set(where.id, next);
            return { ...next };
        },
        updateMany: async ({ where, data }) => {
            let count = 0;
            for (const [id, cur] of state.sessions.entries()) {
                if (matchesWhere(cur, where)) {
                    state.sessions.set(id, { ...cur, ...data });
                    count++;
                }
            }
            return { count };
        },
        deleteMany: async ({ where = {} } = {}) => {
            let count = 0;
            for (const [id, s] of state.sessions.entries()) {
                if (matchesWhere(s, where)) {
                    state.sessions.delete(id);
                    count++;
                }
            }
            return { count };
        }
    };

    prisma.category = {
        findFirst: async ({ where = {} } = {}) => {
            for (const c of state.categories.values()) {
                if (matchesWhere(c, where)) return { ...c };
            }
            return null;
        },
        findUnique: async ({ where = {} } = {}) => {
            if (where.id) return state.categories.get(where.id) || null;
            if (where.name) {
                for (const c of state.categories.values()) {
                    if (c.name === where.name) return { ...c };
                }
            }
            return null;
        },
        findMany: async ({ where = {} } = {}) => {
            return Array.from(state.categories.values()).filter(c => matchesWhere(c, where));
        },
        create: async ({ data }) => {
            for (const c of state.categories.values()) {
                if (c.name.toLowerCase() === String(data.name).toLowerCase()) {
                    throw new Error('Unique constraint failed (P2002)');
                }
            }
            const id = nextOid();
            const rec = { id, createdAt: new Date(), ...data };
            state.categories.set(id, rec);
            return { ...rec };
        },
        update: async ({ where, data }) => {
            const cur = state.categories.get(where.id);
            if (!cur) throw new Error('Category not found');
            const next = { ...cur, ...data };
            state.categories.set(where.id, next);
            return { ...next };
        }
    };

    prisma.question = {
        create: async ({ data }) => {
            const id = nextOid();
            const rec = { id, createdAt: new Date(), updatedAt: new Date(), ...data };
            state.questions.set(id, rec);
            return { ...rec };
        },
        findUnique: async ({ where }) => state.questions.get(where.id) || null,
        findFirst: async ({ where = {}, select } = {}) => {
            for (const q of state.questions.values()) {
                if (matchesWhere(q, where)) return applySelect({ ...q }, select);
            }
            return null;
        },
        findMany: async ({ where = {}, select } = {}) => {
            return Array.from(state.questions.values())
                .filter(q => matchesWhere(q, where))
                .map(q => applySelect({ ...q }, select));
        },
        update: async ({ where, data }) => {
            const cur = state.questions.get(where.id);
            if (!cur) throw new Error('Question not found');
            const next = { ...cur, ...data, updatedAt: new Date() };
            state.questions.set(where.id, next);
            return { ...next };
        },
        count: async ({ where = {} } = {}) => {
            return Array.from(state.questions.values()).filter(q => matchesWhere(q, where)).length;
        }
    };

    return {
        state,
        restore: () => {
            Object.assign(prisma, originals);
        }
    };
}

/**
 * Create a rich multi-page PDF representing a 2-session WordPress book with a TOC & Appendix.
 */
function buildWordPressBookPdf() {
    const pages = [
        // Page 1: Front Matter & Table of Contents (detector excludes TOC)
        [
            'Build and Manage Websites Using WordPress CMS',
            'Table of Contents',
            'Session 1: WordPress Architecture and Themes ........ 2',
            'Session 2: Managing Plugins, Gutenberg Blocks and SEO .... 5',
            'Appendix: Shortcut Reference ...................... 8'
        ],
        // Pages 2..4: Session 1
        [
            'Session 1: WordPress Architecture and Themes',
            'The session explains how WordPress separates core PHP engine files, themes, and wp-config.php.',
            '1.1 Overview of WordPress File Structure',
            'The wp-config.php file stores database credentials DB_NAME, DB_USER, and security salts.',
            'Core template hierarchy loads single.php, page.php, archive.php, and falls back to index.php.',
            'Child themes inherit styles from a parent theme using style.css and functions.php safely.'
        ],
        [
            'Session 1: WordPress Architecture and Themes',
            '1.2 Database Tables and Prefix Configuration',
            'WordPress MySQL database tables include wp_posts, wp_postmeta, wp_users, wp_options, and wp_terms.',
            'Changing the table_prefix value in wp-config.php improves isolation and security hygiene.',
            'The functions.php file registers navigation menus using register_nav_menus() and widget sidebars.'
        ],
        [
            'Session 1: WordPress Architecture and Themes',
            '1.3 Enqueueing Scripts and Stylesheets',
            'Developers enqueue CSS and JavaScript with wp_enqueue_style() and wp_enqueue_script() on wp_enqueue_scripts.',
            'Block themes use theme.json to configure global color palettes, spacing presets, and typography.'
        ],
        // Pages 5..7: Session 2
        [
            'Session 2: Managing Plugins, Gutenberg Blocks and SEO',
            'The session explains how plugins extend functionality via action hooks and filter hooks.',
            '2.1 Action Hooks vs Filter Hooks',
            'Action hooks execute custom functions at specific lifecycle events using add_action().',
            'Filter hooks modify data before rendering or database saving using add_filter().',
            'WordPress plugins are stored inside the wp-content/plugins directory with a standard plugin header.'
        ],
        [
            'Session 2: Managing Plugins, Gutenberg Blocks and SEO',
            '2.2 Gutenberg Block Editor and Permalinks',
            'The Gutenberg editor organizes page layouts into modular reusable content blocks stored as block comments.',
            'Permalinks settings determine human-readable URL slugs such as Post Name instead of plain query IDs.'
        ],
        [
            'Session 2: Managing Plugins, Gutenberg Blocks and SEO',
            '2.3 Search Engine Optimization and Caching',
            'XML sitemaps help search engines index WordPress posts, custom post types, and category taxonomies.',
            'Object caching with Redis and page caching reduce PHP execution time and MySQL database queries.'
        ],
        // Page 8: Appendix (detector excludes Appendix back-matter)
        [
            'Appendix',
            'Keyboard Shortcuts for Block Editor Editing',
            'Use Ctrl+Shift+Alt+M to toggle between visual editor and code editor modes quickly.'
        ]
    ];

    return buildSearchablePdfBuffer(pages);
}

/**
 * Stateful deterministic AI mock for both MCQ generation and Stage-2 book verification.
 */
function buildMockAiProvider({
    injectInvalidInFirstBatch = false,
    failSessionNumber = null,
    failUntilAttempt = 0
} = {}) {
    const uniqueTopics = [
        'wp-config.php DB_NAME configuration', 'template hierarchy fallback', 'child theme style.css inheritance',
        'wp_posts database storage', 'wp_postmeta custom fields', 'wp_options autoload settings',
        'wp_users role records', 'wp_terms taxonomy linking', 'table_prefix security setting',
        'register_nav_menus registration', 'widget sidebar hooks', 'wp_enqueue_style loading',
        'wp_enqueue_script dependencies', 'wp_enqueue_scripts action hook', 'theme.json color palette',
        'single.php post rendering', 'page.php static layout', 'archive.php taxonomy loop',
        'parent theme preservation', 'security salt keys', 'functions.php bootstrap',
        'PHP engine separation', 'index.php fallback template', 'typography presets theme.json',
        'spacing tokens global styles',
        'add_action lifecycle registration', 'add_filter data mutation', 'wp-content/plugins directory',
        'Gutenberg block comments', 'permalinks Post Name structure', 'XML sitemap indexing',
        'Redis object caching', 'MySQL query reduction', 'plugin header metadata',
        'reusable content blocks', 'custom post type indexing', 'filter return values',
        'action execution timing', 'plain query ID permalinks', 'page caching speed',
        'category taxonomy sitemaps', 'visual vs code block mode', 'hook callback priority',
        'plugin activation safety', 'modular editor layout', 'URL slug readability',
        'PHP execution overhead', 'search crawler discovery', 'wordpress hook architecture',
        'plugin lifecycle extensibility'
    ];

    let s1ConceptIdx = 0;
    let s2ConceptIdx = 0;
    let firstBatchInjected = false;
    let session2FailureCount = 0;

    return {
        provider: 'groq',
        verificationModel: 'llama-3.3-70b-versatile',
        createChatCompletion: async ({ messages, operation }) => {
            const userPrompt = String(messages.find(m => m.role === 'user')?.content || '');

            if (operation === 'book_quiz_generate') {
                const sessionMatch = userPrompt.match(/^Session\s+(\d+)\s*:/m);
                const sNum = sessionMatch ? parseInt(sessionMatch[1], 10) : 1;

                if (failSessionNumber === sNum && session2FailureCount < failUntilAttempt) {
                    session2FailureCount++;
                    const err = new Error(`Simulated transient failure on Session ${sNum}`);
                    err.status = 500;
                    throw err;
                }

                // Parse exact requested difficulty counts from prompt
                const easyMatch = userPrompt.match(/^- Easy:\s*(\d+)/m);
                const medMatch = userPrompt.match(/^- Medium:\s*(\d+)/m);
                const hardMatch = userPrompt.match(/^- Hard:\s*(\d+)/m);
                const reqEasy = easyMatch ? parseInt(easyMatch[1], 10) : 4;
                const reqMed = medMatch ? parseInt(medMatch[1], 10) : 4;
                const reqHard = hardMatch ? parseInt(hardMatch[1], 10) : 2;
                const pageMatch = userPrompt.match(/\[PAGE (\d+)\]/);
                const validPage = pageMatch ? pageMatch[1] : (sNum === 1 ? '2' : '5');

                const planDiffs = [];
                for (let i = 0; i < reqEasy; i++) planDiffs.push('Easy');
                for (let i = 0; i < reqMed; i++) planDiffs.push('Medium');
                for (let i = 0; i < reqHard; i++) planDiffs.push('Hard');

                const keywordsS1 = [
                    'wp-config.php stores database credentials and table_prefix',
                    'Child themes extend parent theme functions.php safely',
                    'wp_enqueue_style loads theme CSS via wp_enqueue_scripts',
                    'theme.json configures block theme palettes and spacing',
                    'WordPress loads single.php, page.php, and index.php hierarchy'
                ];
                const keywordsS2 = [
                    'add_action attaches lifecycle callbacks in WordPress plugins',
                    'add_filter modifies values before rendering in plugins',
                    'Gutenberg blocks save modular markup in wp-content/plugins workflows',
                    'Permalinks Post Name slugs improve SEO over plain query IDs',
                    'XML sitemaps and Redis object caching improve SEO and speed'
                ];

                const candidates = [];

                // Intentionally inject invalid/duplicate/unsupported candidates in Batch 1 if requested
                if (injectInvalidInFirstBatch && !firstBatchInjected) {
                    firstBatchInjected = true;
                    // 1) Invalid: only 3 options
                    candidates.push({
                        question_text: 'Invalid 3-option WordPress wp-config.php question that must fail validation?',
                        options: ['One', 'Two', 'Three'],
                        correct_answer: 'One',
                        explanation: 'Has only 3 options so deterministic validator rejects it.',
                        topic: 'Validation Test',
                        difficulty: 'Easy',
                        source_page: '2'
                    });
                    // 2) Invalid: mismatched correct_answer
                    candidates.push({
                        question_text: 'Invalid answer mismatch in wp-config.php theme.json test question?',
                        options: ['Opt A', 'Opt B', 'Opt C', 'Opt D'],
                        correct_answer: 'Nonexistent Answer',
                        explanation: 'Answer is not among the 4 options and must be rejected.',
                        topic: 'Validation Test',
                        difficulty: 'Medium',
                        source_page: '2'
                    });
                    // 3) Invalid Stage 2: passes Stage 1, but verifier flags supported_by_book: false
                    candidates.push({
                        question_text: 'UNSUPPORTED_BY_BOOK: Which external React compiler replaces wp-config.php in WordPress?',
                        options: ['Turbopack', 'Vite', 'Webpack', 'Parcel'],
                        correct_answer: 'Turbopack',
                        explanation: 'Claims external tooling not documented anywhere in the uploaded book.',
                        topic: 'Unsupported Claim',
                        difficulty: 'Hard',
                        source_page: '2'
                    });
                }

                for (const diff of planDiffs) {
                    const idx = sNum === 1 ? s1ConceptIdx++ : s2ConceptIdx++;
                    const concept = uniqueTopics[idx % uniqueTopics.length];
                    const grounding = sNum === 1
                        ? keywordsS1[idx % keywordsS1.length]
                        : keywordsS2[idx % keywordsS2.length];
                    const stem = `Topic${sNum}_${idx + 100}: Regarding ${concept}, how does ${grounding.split(' ').slice(0, 4).join(' ')} operate cleanly?`;
                    const correctOpt = `${grounding} (Verified item ${idx + 1})`;
                    candidates.push({
                        question_text: stem,
                        options: [
                            correctOpt,
                            `Deprecated legacy override ${idx + 1}A`,
                            `Unrelated FTP file deletion ${idx + 1}B`,
                            `Manual browser cache purge ${idx + 1}C`
                        ],
                        correct_answer: correctOpt,
                        explanation: `Per Session ${sNum}, ${grounding}, matching page ${validPage} (${concept}).`,
                        topic: concept,
                        difficulty: diff,
                        source_page: validPage
                    });
                }

                // Include one exact duplicate of the first valid question to verify dedup rejection
                if (injectInvalidInFirstBatch && candidates.length > 3) {
                    const lastValid = candidates[candidates.length - 1];
                    candidates.push({ ...lastValid });
                }

                return {
                    content: JSON.stringify({ questions: candidates }),
                    provider: 'groq',
                    modelUsed: 'llama-3.3-70b-versatile'
                };
            }

            if (operation === 'book_quiz_verify') {
                const candMatch = userPrompt.match(/<CANDIDATES>\s*([\s\S]*?)\s*<\/CANDIDATES>/);
                const list = candMatch ? JSON.parse(candMatch[1]) : [];
                const results = list.map((c) => {
                    const unsupported = String(c.question_text || '').includes('UNSUPPORTED_BY_BOOK');
                    return {
                        index: c.index,
                        is_valid: !unsupported,
                        supported_by_book: !unsupported,
                        exactly_one_correct: !unsupported,
                        explanation_matches_answer: !unsupported,
                        verified_correct_option_index: c.proposed_correct_index,
                        reason: unsupported ? 'Unsupported by uploaded PDF excerpts.' : 'Directly supported by PDF.'
                    };
                });
                return {
                    content: JSON.stringify({ results }),
                    provider: 'groq',
                    modelUsed: 'llama-3.3-70b-versatile'
                };
            }

            throw new Error(`Unexpected mock AI operation: ${operation}`);
        }
    };
}

test('1. ensureRealCategory reuses existing MongoDB category and upgrades synthetic mem_cat fallbacks without duplicates', async (t) => {
    const db = installMockPrisma({
        preSeedCategories: [{ id: '6a8441e34c9187288d0e9110', name: 'WordPress', isEnabled: true }]
    });
    t.after(() => db.restore());

    const resolvedExisting = await bookQuizService.ensureRealCategory('WordPress');
    assert.equal(resolvedExisting, 'WordPress');
    assert.equal(db.state.categories.size, 1);

    // Case-insensitive match also reuses existing category cleanly
    const resolvedLower = await bookQuizService.ensureRealCategory('wordpress');
    assert.equal(resolvedLower, 'WordPress');
    assert.equal(db.state.categories.size, 1);

    // Simulate synthetic fallback on an uncreated category -> must insert real MongoDB category
    const origFindByName = Category.findByName;
    Category.findByName = async () => ({ id: 'mem_cat_99', name: 'Drupal', isEnabled: true });
    t.after(() => { Category.findByName = origFindByName; });

    const createdName = await bookQuizService.ensureRealCategory('Drupal');
    assert.equal(createdName, 'Drupal');
    assert.equal(db.state.categories.size, 2);
});

test('2. detectBookSessions handles Aptech sessions (excluding TOC & Appendix), Chapter books, and flat PDF fallback', () => {
    const aptechPages = [
        { pageNumber: 1, text: 'Table of Contents\nSession 1: Intro ....... 2\nSession 2: Setup ....... 4\nAppendix ....... 6' },
        { pageNumber: 2, text: 'Session 1\nIntroduction to CMS\nThe session explains CMS fundamentals.\n1.1 Overview of CMS\n1.2 Popular Platforms\nCMS platforms power dynamic websites.' },
        { pageNumber: 3, text: 'Session 1 details continued with dashboard architecture and workflows.' },
        { pageNumber: 4, text: 'Session 2\nWordPress Setup\nThe session explains local installation.\n2.1 PHP Setup\n2.2 MySQL Setup\nConfigure wp-config.php cleanly.' },
        { pageNumber: 5, text: 'Session 2 Permalinks and theme configuration details.' },
        { pageNumber: 6, text: 'Appendix\nGlossary and index entries for quick reference.' }
    ];
    const detectedSessions = detectBookSessions(aptechPages);
    assert.equal(detectedSessions.length, 2);
    assert.equal(detectedSessions[0].title, 'Introduction to CMS');
    assert.equal(detectedSessions[0].startPage, 2);
    assert.equal(detectedSessions[0].endPage, 3);
    assert.equal(detectedSessions[1].title, 'WordPress Setup');
    assert.equal(detectedSessions[1].startPage, 4);
    assert.equal(detectedSessions[1].endPage, 5);
    assert.ok(detectedSessions[0].contentText.includes('[PAGE 2]'));

    // Chapter-based book
    const chapterPages = [
        { pageNumber: 1, text: 'Chapter 1: Getting Started\nDetailed content on WordPress themes and child theme setup.' },
        { pageNumber: 2, text: 'Chapter 2: Plugins and Hooks\nDetailed content on WordPress actions, filters, and security.' }
    ];
    const chapters = detectBookSessions(chapterPages);
    assert.equal(chapters.length, 2);
    assert.match(chapters[0].title, /Getting Started/i);
    assert.match(chapters[1].title, /Plugins and Hooks/i);

    // Flat PDF fallback (no explicit session/chapter headings)
    const flatPages = Array.from({ length: 12 }, (_, idx) => ({
        pageNumber: idx + 1,
        text: `Detailed paragraph content on page ${idx + 1} covering WordPress architecture, queries, and caching without explicit headings.`
    }));
    const flatSessions = detectBookSessions(flatPages, { bookTitle: 'Flat Guide' });
    assert.ok(flatSessions.length >= 1);
    assert.equal(flatSessions[0].sessionNumber, 1);
});

test('3. Direct upload validation & multi-part chunked PDF upload reassembly', async (t) => {
    const db = installMockPrisma({
        preSeedCategories: [{ id: '6a8441e34c9187288d0e9110', name: 'WordPress', isEnabled: true }]
    });
    t.after(() => db.restore());

    await assert.rejects(
        () => bookQuizService.createDirectJob({
            buffer: Buffer.from('Plain text book'),
            originalname: 'notes.txt',
            mimetype: 'text/plain',
            category: 'WordPress'
        }),
        /PDF/i
    );

    const pdfBuf = buildWordPressBookPdf();
    const mid = Math.ceil(pdfBuf.length / 2);
    const job = await bookQuizService.initChunkedJob({
        fileName: 'WordPress_Book.pdf',
        fileSize: pdfBuf.length,
        mimeType: 'application/pdf',
        totalParts: 2,
        category: 'WordPress',
        targetPerSession: 50,
        createdBy: 'admin@hangbug.com'
    });
    assert.equal(job.status, 'uploading');

    await bookQuizService.saveJobFilePart(job.id, 0, pdfBuf.subarray(0, mid));
    await bookQuizService.saveJobFilePart(job.id, 1, pdfBuf.subarray(mid));
    const finalized = await bookQuizService.finalizeChunkedJob(job.id);
    assert.equal(finalized.status, 'uploaded');
    assert.equal(finalized.fileSize, pdfBuf.length);
    assert.equal(finalized.category, 'WordPress');
});

test('4. End-to-End 50 MCQs/session generation (40/40/20 split), AI verification rejection/regen, preview/edit & idempotent DB upload', async (t) => {
    const preExistingStem = 'Existing live database WordPress question that must never be overwritten';
    const db = installMockPrisma({
        preSeedCategories: [{ id: '6a8441e34c9187288d0e9110', name: 'WordPress', isEnabled: true }],
        preSeedQuestions: [{
            id: '69a000000000000000000001',
            category: 'WordPress',
            session: 1,
            questionText: preExistingStem,
            options: ['A', 'B', 'C', 'D'],
            correctAnswer: 'A',
            explanation: 'Existing question explanation.',
            difficulty: 'Easy'
        }]
    });
    t.after(() => {
        setAiProviderOverride(null);
        db.restore();
    });

    setAiProviderOverride(buildMockAiProvider({ injectInvalidInFirstBatch: true }));

    const pdfBuf = buildWordPressBookPdf();
    let job = await bookQuizService.createDirectJob({
        buffer: pdfBuf,
        originalname: 'Build_and_Manage_Websites_Using_CMS_ACE_INTL.pdf',
        mimetype: 'application/pdf',
        category: 'WordPress',
        targetPerSession: 50,
        createdBy: 'admin@hangbug.com'
    });

    const extractRes = await bookQuizService.runJobExtractionStep(job.id);
    assert.equal(extractRes.done, true);
    assert.equal(extractRes.job.status, 'ready');
    assert.equal(extractRes.job.totalSessions, 2);

    job = await bookQuizService.startJob(job.id);
    assert.equal(job.status, 'processing');

    let sawSession1BeforeSession2 = false;
    let guard = 0;
    while (guard++ < 30) {
        const step = await bookQuizService.runJobGenerationStep(job.id);
        job = step.job;
        if (job.sessions[0].verifiedCount > 0 && job.sessions[0].verifiedCount < 50 && job.sessions[1].verifiedCount === 0) {
            sawSession1BeforeSession2 = true;
        }
        if (step.done) break;
    }

    assert.equal(sawSession1BeforeSession2, true, 'Must process one session at a time (Session 1 before Session 2)');
    assert.equal(job.status, 'completed');
    assert.equal(job.completedSessions, 2);
    assert.equal(job.totalQuestionsVerified, 100);
    assert.ok(job.totalQuestionsRejected >= 4, 'Invalid 3-option, mismatch, duplicate & unsupported questions must be rejected');

    for (const s of job.sessions) {
        assert.equal(s.status, 'completed');
        assert.equal(s.verifiedCount, 50, `Session ${s.sessionNumber} must hit exact 50 verified MCQs`);
        assert.equal(s.easyCount, 20, `Session ${s.sessionNumber} must have 40% (20) Easy`);
        assert.equal(s.mediumCount, 20, `Session ${s.sessionNumber} must have 40% (20) Medium`);
        assert.equal(s.hardCount, 10, `Session ${s.sessionNumber} must have 20% (10) Hard`);
        assert.equal(s.verificationStatus, 'verified');
    }

    // Preview & filtering
    const hardS1 = await bookQuizService.getJobQuestions(job.id, { session: 1, difficulty: 'Hard' });
    assert.equal(hardS1.total, 10);
    for (const q of hardS1.questions) {
        assert.equal(q.options.length, 4);
        assert.ok(q.options.includes(q.correct_answer));
        assert.ok(q.explanation.length >= 20);
        assert.ok(q.topic.length > 0);
        assert.ok(Number(q.source_page) >= 2);
    }

    // Edit and Exclude 1 staged question before uploading
    const firstQ = hardS1.questions[0];
    const edited = await bookQuizService.updateStagedQuestion(job.id, 1, firstQ.uid, {
        topic: 'Edited Theme Hierarchy',
        approved: false
    });
    assert.equal(edited.question.topic, 'Edited Theme Hierarchy');
    assert.equal(edited.question.approved, false);

    // Upload approved (99/100) into existing Question Bank
    const uploadRes = await bookQuizService.uploadApprovedQuestions(job.id);
    assert.equal(uploadRes.uploaded, 99);
    assert.equal(uploadRes.category, 'WordPress');
    assert.equal(db.state.questions.size, 100, '99 uploaded + 1 preexisting question intact');

    // Re-running uploadApprovedQuestions must be idempotent (0 duplicates inserted)
    const uploadAgain = await bookQuizService.uploadApprovedQuestions(job.id);
    assert.equal(uploadAgain.uploaded, 0);
    assert.equal(db.state.questions.size, 100);

    // Re-approve excluded question and upload ONLY that remaining question
    await bookQuizService.updateStagedQuestion(job.id, 1, firstQ.uid, { approved: true });
    const uploadLast = await bookQuizService.uploadApprovedQuestions(job.id);
    assert.equal(uploadLast.uploaded, 1);
    assert.equal(db.state.questions.size, 101);

    // Existing Quiz flows must discover both sessions & questions seamlessly
    const sessionsMeta = await Question.getSessionsByCategory('WordPress');
    assert.equal(sessionsMeta.length, 2);
    assert.equal(sessionsMeta[0].title, 'WordPress Architecture and Themes');
    assert.equal(sessionsMeta[1].title, 'Managing Plugins, Gutenberg Blocks and SEO');

    const s2QuizQuestions = await Question.getFiltered({ category: 'WordPress', session: 2 });
    assert.equal(s2QuizQuestions.length, 50);
    assert.equal(s2QuizQuestions[0].sessionTitle, 'Managing Plugins, Gutenberg Blocks and SEO');
});

test('5. Pause/Resume, Failed-Session Isolation & Retry, Cancel & Delete preserve Question Bank integrity', async (t) => {
    const db = installMockPrisma({
        preSeedCategories: [{ id: '6a8441e34c9187288d0e9110', name: 'WordPress', isEnabled: true }]
    });
    t.after(() => {
        setAiProviderOverride(null);
        db.restore();
    });

    // Fail Session 2 consistently (3 consecutive errors -> marks Session 2 failed while preserving Session 1)
    setAiProviderOverride(buildMockAiProvider({ failSessionNumber: 2, failUntilAttempt: 10 }));

    let job = await bookQuizService.createDirectJob({
        buffer: buildWordPressBookPdf(),
        originalname: 'WP_Resumable_Test.pdf',
        mimetype: 'application/pdf',
        category: 'WordPress',
        targetPerSession: 50
    });
    await bookQuizService.runJobExtractionStep(job.id);
    await bookQuizService.startJob(job.id);

    // Run 1 batch, then pause and resume cleanly
    await bookQuizService.runJobGenerationStep(job.id);
    const paused = await bookQuizService.pauseJob(job.id);
    assert.equal(paused.status, 'paused');

    const whilePaused = await bookQuizService.runJobGenerationStep(job.id);
    assert.equal(whilePaused.paused, true);

    await bookQuizService.resumeJob(job.id);

    // Drive until Session 1 completes (50/50) and Session 2 fails after 3 consecutive errors
    let guard = 0;
    let stepRes;
    while (guard++ < 30) {
        stepRes = await bookQuizService.runJobGenerationStep(job.id);
        if (stepRes.done) break;
    }

    assert.equal(stepRes.job.status, 'completed_with_errors');
    assert.equal(stepRes.job.sessions[0].status, 'completed');
    assert.equal(stepRes.job.sessions[0].verifiedCount, 50);
    assert.equal(stepRes.job.sessions[1].status, 'failed');
    assert.equal(stepRes.job.sessions[1].verifiedCount, 0);

    // Recover Session 2 with working AI without restarting Session 1
    setAiProviderOverride(buildMockAiProvider());
    const retried = await bookQuizService.retrySession(job.id, 2);
    assert.equal(retried.sessions[1].status, 'pending');
    assert.equal(retried.sessions[0].verifiedCount, 50);

    guard = 0;
    while (guard++ < 20) {
        stepRes = await bookQuizService.runJobGenerationStep(job.id);
        if (stepRes.done) break;
    }
    assert.equal(stepRes.job.status, 'completed');
    assert.equal(stepRes.job.totalQuestionsVerified, 100);

    // Upload Session 1 only, then cancel & delete staging job -> Session 1 bank questions remain untouched
    await bookQuizService.uploadApprovedQuestions(job.id, { sessionNumber: 1 });
    assert.equal(db.state.questions.size, 50);

    const cancelled = await bookQuizService.cancelJob(job.id);
    assert.equal(cancelled.status, 'cancelled');

    await bookQuizService.deleteJob(job.id);
    assert.equal(db.state.jobs.size, 0);
    assert.equal(db.state.questions.size, 50, 'Deleting staging job must never delete saved Question Bank rows');
});

test('6. Admin routes enforce authMiddleware & adminMiddleware across all /book-quiz endpoints', () => {
    const layers = adminRoutes.stack || [];
    const middlewareNames = layers.filter(l => !l.route).map(l => l.name);
    assert.ok(middlewareNames.includes('authMiddleware'), 'adminRoutes must enforce authMiddleware');
    assert.ok(middlewareNames.includes('adminMiddleware'), 'adminRoutes must enforce adminMiddleware');

    const registeredPaths = layers.filter(l => l.route).map(l => l.route.path);
    for (const expectedPath of [
        '/book-quiz/jobs',
        '/book-quiz/jobs/upload',
        '/book-quiz/jobs/init-upload',
        '/book-quiz/jobs/:id/extract-step',
        '/book-quiz/jobs/:id/start',
        '/book-quiz/jobs/:id/step',
        '/book-quiz/jobs/:id/pause',
        '/book-quiz/jobs/:id/resume',
        '/book-quiz/jobs/:id/sessions/:sessionNumber/retry',
        '/book-quiz/jobs/:id/questions',
        '/book-quiz/jobs/:id/upload-questions',
        '/book-quiz/jobs/:id/cancel'
    ]) {
        assert.ok(registeredPaths.includes(expectedPath), `Missing route: ${expectedPath}`);
    }
});
