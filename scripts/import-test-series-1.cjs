const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const sourceDir = 'C:/Users/harik/Downloads/lucky_academy_test_series_1_complete';
const jsonPath = path.join(sourceDir, 'lucky_academy_test_series_1_with_answers.json');
const uri = process.env.MONGODB_URI;

if (!uri) throw new Error('MONGODB_URI is missing');

async function run() {
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  await mongoose.connect(uri, { bufferCommands: false });
  const db = mongoose.connection;
  const questions = db.collection('questions');
  const tests = db.collection('tests');

  await questions.deleteMany({});
  await tests.deleteMany({});

  const docs = data.questions.map((q) => ({
    subject: q.subject,
    chapter: q.chapter || '',
    topic: q.topic || '',
    difficulty: 'Medium',
    type: q.type || 'single_correct',
    statement: q.statement,
    statements: q.statements || undefined,
    options: q.options || [],
    correctAnswer: q.correctAnswer ?? undefined,
    correctAnswerText: q.correctAnswerText || undefined,
    explanation: q.explanation || '',
    marks: q.marks || { correct: 4, incorrect: -1, unanswered: 0 },
    negative: q.marks?.incorrect ?? 1,
    answerStatus: q.answerStatus || undefined,
    transcriptionConfidence: q.transcriptionConfidence || undefined,
    transcriptionNote: q.transcriptionNote || undefined,
    diagramData: q.diagramData || undefined,
    diagramImageRequired: Boolean(q.diagramImageRequired),
    images: (q.images || []).map((image) => ({
      ...image,
      url: image.url.replace(/^assets\//, '/assets/test-series-1/'),
      sourcePage: image.sourcePage?.replace(/^assets\//, '/assets/test-series-1/')
    })),
    createdAt: new Date(),
    updatedAt: new Date()
  }));

  const inserted = await questions.insertMany(docs);
  const questionIds = Object.values(inserted.insertedIds);
  await tests.insertOne({
    title: data.title,
    description: 'Lucky Academy Test Series 1 - Physics',
    testType: 'JEE Main',
    difficulty: 'Medium',
    subjects: ['Physics'],
    duration: 45,
    totalMarks: docs.reduce((sum, q) => sum + (q.marks?.correct || 4), 0),
    instructions: 'Select one answer for each question. Questions marked needs_review require teacher verification.',
    questionIds,
    publicationStatus: 'PUBLISHED',
    allowGuest: true,
    maxAttempts: 0,
    allowRetakes: true,
    shuffleQuestions: false,
    shuffleOptions: false,
    showSolutions: true,
    resultsVisibility: 'IMMEDIATE',
    createdAt: new Date(),
    updatedAt: new Date()
  });

  console.log(JSON.stringify({ importedQuestions: inserted.length, importedTest: data.title }));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.message);
  try { await mongoose.disconnect(); } catch {}
  process.exitCode = 1;
});
