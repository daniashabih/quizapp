const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

if (fs.existsSync(path.resolve(__dirname, '../.env.local'))) {
    dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
} else {
    dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

const prisma = require('../api/_config/prisma');
const { AGILE_DEVOPS_QUESTIONS, AGILE_DEVOPS_SESSIONS } = require('../api/_models/agileDevopsQuestionsData.js');

const CATEGORY_NAME = 'Agile & DevOps';

async function seedAgileDevops() {
    console.log('====================================================');
    console.log('   SEEDING AGILE & DEVOPS QUESTIONS (16 SESSIONS)   ');
    console.log('====================================================\n');

    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI environment variable is not defined.');
        console.error('👉 If you are syncing directly to the live server, use:');
        console.error('   npm run sync:agile-devops-live\n');
        process.exit(1);
    }

    try {
        // 1. Ensure canonical Category exists in MongoDB
        let category = await prisma.category.findFirst({
            where: {
                OR: [
                    { name: { equals: 'Agile & DevOps', mode: 'insensitive' } },
                    { name: { equals: 'Agile and DevOps', mode: 'insensitive' } },
                    { name: { equals: 'Agile DevOps', mode: 'insensitive' } }
                ]
            }
        });

        if (!category) {
            category = await prisma.category.create({
                data: {
                    name: CATEGORY_NAME,
                    isEnabled: true
                }
            });
            console.log(`✓ Created category: "${category.name}"`);
        } else {
            if (!category.isEnabled) {
                category = await prisma.category.update({
                    where: { id: category.id },
                    data: { isEnabled: true }
                });
            }
            console.log(`✓ Ensured category is enabled: "${category.name}"`);
        }

        const effectiveCategoryName = category.name;
        console.log(`\nInserting/Updating ${AGILE_DEVOPS_QUESTIONS.length} questions across ${Object.keys(AGILE_DEVOPS_SESSIONS).length} sessions...`);
        let inserted = 0;
        let updated = 0;

        for (const q of AGILE_DEVOPS_QUESTIONS) {
            const sessionTitle = q.sessionTitle || AGILE_DEVOPS_SESSIONS[q.session] || `Session ${q.session}`;
            const existing = await prisma.question.findFirst({
                where: {
                    category: { in: ['Agile & DevOps', 'Agile and DevOps', effectiveCategoryName] },
                    questionText: { equals: q.questionText, mode: 'insensitive' }
                }
            });

            const serializedOptions = JSON.stringify(q.options);

            if (!existing) {
                await prisma.question.create({
                    data: {
                        category: effectiveCategoryName,
                        session: q.session,
                        sessionTitle,
                        questionText: q.questionText,
                        options: serializedOptions,
                        correctAnswer: q.correctAnswer,
                        explanation: q.explanation || ''
                    }
                });
                inserted++;
            } else {
                await prisma.question.update({
                    where: { id: existing.id },
                    data: {
                        category: effectiveCategoryName,
                        session: q.session,
                        sessionTitle,
                        options: serializedOptions,
                        correctAnswer: q.correctAnswer,
                        explanation: q.explanation || ''
                    }
                });
                updated++;
            }
        }

        console.log('\n====================================================');
        console.log('🎉 AGILE & DEVOPS SEED COMPLETE:');
        console.log(`   - Category: "${effectiveCategoryName}"`);
        console.log(`   - Total questions: ${AGILE_DEVOPS_QUESTIONS.length}`);
        console.log(`   - Inserted: ${inserted}`);
        console.log(`   - Updated: ${updated}`);
        console.log('====================================================\n');

    } catch (error) {
        console.error('❌ Database seeding encountered error:', error.message);
        console.log('ℹ Note: If syncing directly to the live server, run: npm run sync:agile-devops-live');
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

seedAgileDevops();
