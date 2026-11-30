const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const sourceDir = 'C:/Users/harik/Downloads/lucky_academy_test_series_1_complete/assets';
const uri = process.env.MONGODB_URI;
const token = process.env.BLOB_READ_WRITE_TOKEN;

if (!uri) throw new Error('MONGODB_URI is missing');
if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is missing');

async function run() {
  const { put } = await import('@vercel/blob');
  await mongoose.connect(uri, { bufferCommands: false });
  const questions = mongoose.connection.db.collection('questions');
  const rows = await questions.find({ 'images.0': { $exists: true } }).toArray();
  const uploaded = {};

  for (const row of rows) {
    const images = [];
    for (const image of row.images || []) {
      const relative = image.url.replace(/^\/assets\/test-series-1\//, '');
      const filePath = path.join(sourceDir, relative.replace(/^question_diagrams\//, 'question_diagrams/'));
      const blob = await put(`test-series-1/${path.basename(filePath)}`, fs.readFileSync(filePath), {
        access: 'private',
        addRandomSuffix: false,
        contentType: 'image/jpeg',
        token
      });
      images.push({ ...image, url: `/api/images/${blob.pathname}` });
      uploaded[relative] = blob.url;
    }
    await questions.updateOne({ _id: row._id }, { $set: { images } });
  }

  console.log(JSON.stringify({ updatedQuestions: rows.length, uploaded }));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error.message);
  try { await mongoose.disconnect(); } catch {}
  process.exitCode = 1;
});
