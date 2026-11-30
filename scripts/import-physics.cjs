const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const projectDir = path.resolve(__dirname, '..');
const sourceDir = 'C:/Users/harik/Downloads/physics';

function loadLocalEnv() {
  const envPath = path.join(projectDir, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)=(.*)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}

loadLocalEnv();

const uri = process.env.MONGODB_URI;
const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!uri) throw new Error('MONGODB_URI is missing');
if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is missing');

const dataPath = path.join(sourceDir, 'jee_mains_2027_questions.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
if (!Array.isArray(data.questions) || data.questions.length !== 21) {
  throw new Error(`Expected 21 questions, found ${data.questions?.length ?? 0}`);
}

function optionsFor(q) {
  if (q.questionNumber !== 4) return q.options;
  return [
    { key: 'A', text: '√[2L / (g sin 2θ − a₀(1 + cos 2θ))]' },
    { key: 'B', text: '√[4L / (g sin 2θ − a₀(1 + cos 2θ))]' },
    { key: 'C', text: '√[4L / (g cos²θ − a₀ sinθ cosθ)]' },
    { key: 'D', text: '√[2L / (g sinθ − a₀ cosθ)]' }
  ];
}

function validateQuestion(q) {
  if (!q.statement || !q.subject || !q.chapter || !q.correctAnswer) throw new Error(`Incomplete question ${q.questionNumber}`);
  if (!['single_correct', 'multiple_correct'].includes(q.type)) throw new Error(`Unsupported type for Q${q.questionNumber}`);
  const options = optionsFor(q);
  if (!Array.isArray(options) || options.length !== 4) throw new Error(`Q${q.questionNumber} must have 4 options`);
  const keys = options.map((option) => option.key);
  if (keys.join('') !== 'ABCD') throw new Error(`Q${q.questionNumber} options are not A-D`);
  if (!/^[A-D]$/.test(q.correctAnswer)) throw new Error(`Q${q.questionNumber} has invalid answer ${q.correctAnswer}`);
}

for (const q of data.questions) validateQuestion(q);

async function run() {
  const { put, list, del } = await import('@vercel/blob');
  await mongoose.connect(uri, { bufferCommands: false });
  const db = mongoose.connection.db;
  const questions = db.collection('questions');
  const tests = db.collection('tests');

  // Remove the previous imported question bank and its test container.
  await questions.deleteMany({});
  await tests.deleteMany({});

  // Remove only the old question-bank blob namespace, never unrelated blobs.
  const oldBlobUrls = [];
  for (const prefix of ['test-series-1/', 'physics/']) {
    let cursor;
    do {
      const page = await list({ prefix, cursor, token });
      for (const blob of page.blobs || []) oldBlobUrls.push(blob.url);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  }
  if (oldBlobUrls.length) await del(oldBlobUrls, { token });

  const docs = [];
  const uploaded = [];
  for (const q of data.questions) {
    const options = optionsFor(q);
    const imageName = path.basename(q.source.image);
    const filePath = path.join(sourceDir, q.source.image);
    if (!fs.existsSync(filePath)) throw new Error(`Missing source image for Q${q.questionNumber}: ${filePath}`);
    const blob = await put(`physics/${imageName}`, fs.readFileSync(filePath), {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'image/png',
      token
    });
    uploaded.push(blob.pathname);

    const isKnownMismatch = q.questionNumber === 19;
    docs.push({
      subject: 'Physics',
      chapter: q.chapter,
      topic: q.topic,
      difficulty: 'Medium',
      type: q.type,
      statement: q.statement,
      options: options.map((option) => option.text),
      correctAnswer: q.correctAnswer,
      correctAnswerText: q.correctAnswerText || options.find((option) => option.key === q.correctAnswer)?.text || undefined,
      explanation: isKnownMismatch
        ? 'Source key is option C (49.3 J), but direct substitution of the stated values gives approximately 49.58 J. Keep flagged for teacher review.'
        : `Source answer ${q.correctAnswer} (${q.correctAnswerText || options.find((option) => option.key === q.correctAnswer)?.text || 'see source image'}) was checked against the supplied options and standard relations.`,
      marks: q.marks,
      negative: Math.abs(q.marks.incorrect),
      answerStatus: isKnownMismatch ? 'needs_review' : 'verified',
      factCheckStatus: isKnownMismatch ? 'needs_review' : 'verified',
      factCheckNote: isKnownMismatch
        ? 'Numerical mismatch in source: calculated total is about 49.58 J; source option C says 49.3 J.'
        : 'Answer key and option text are internally consistent with the supplied source package.',
      transcriptionConfidence: isKnownMismatch ? 'review_required' : 'high',
      transcriptionNote: q.transcriptionNote,
      source: q.source,
      sourceQuestionNumber: q.questionNumber,
      images: [{ url: `/api/images/${blob.pathname}`, alt: `JEE Main Physics question ${q.questionNumber}` }],
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  const inserted = await questions.insertMany(docs);
  const questionIds = Object.values(inserted.insertedIds);
  await tests.insertOne({
    title: data.title,
    description: 'JEE Main 2027 Physics question bank imported from the supplied source package.',
    testType: data.testType,
    difficulty: 'Medium',
    subjects: ['Physics'],
    duration: 45,
    totalMarks: docs.reduce((sum, q) => sum + q.marks.correct, 0),
    instructions: 'Select one answer for each question. Q19 is retained from the source but marked needs_review due to a numerical mismatch.',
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

  console.log(JSON.stringify({
    deletedQuestionBank: true,
    importedQuestions: inserted.length,
    importedTest: data.title,
    uploadedAssets: uploaded.length,
    verifiedAnswers: docs.filter((q) => q.answerStatus === 'verified').length,
    needsReview: docs.filter((q) => q.answerStatus === 'needs_review').map((q) => q.sourceQuestionNumber),
    oldBlobAssetsDeleted: oldBlobUrls.length
  }, null, 2));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.stack || error.message);
  try { await mongoose.disconnect(); } catch {}
  process.exitCode = 1;
});
