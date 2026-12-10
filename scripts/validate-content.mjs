import fs from 'node:fs';
import path from 'node:path';

const CONTENT_DIR = path.resolve('src/data/content');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(full));
    } else if (entry.name.endsWith('.json')) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(CONTENT_DIR);
let errors = 0;

for (const file of files) {
  const rel = path.relative(CONTENT_DIR, file);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`[FAIL] ${rel}: Invalid JSON (${err.message})`);
    errors += 1;
    continue;
  }

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length < 3) {
    console.error(`[FAIL] ${rel}: Missing or too-short "title"`);
    errors += 1;
  }

  const requiredStrings = ['whatIsIt', 'realLifeExample', 'whyDoWeNeedIt', 'technicalExplanation'];
  for (const field of requiredStrings) {
    if (!data[field] || typeof data[field] !== 'string' || data[field].trim().length < 20) {
      console.error(`[FAIL] ${rel}: Missing or too-short "${field}"`);
      errors += 1;
    }
  }

  if (!data.howDoesItWork || (Array.isArray(data.howDoesItWork) && data.howDoesItWork.length < 3)) {
    console.error(`[FAIL] ${rel}: "howDoesItWork" should have at least 3 steps`);
    errors += 1;
  }

  if (!Array.isArray(data.codeExamples) || data.codeExamples.length < 3) {
    console.error(`[FAIL] ${rel}: Expected at least 3 codeExamples`);
    errors += 1;
  }

  if (!data.visualExplanation) {
    console.error(`[FAIL] ${rel}: Missing visualExplanation`);
    errors += 1;
  }

  if (!Array.isArray(data.commonMistakes) || data.commonMistakes.length < 2) {
    console.error(`[FAIL] ${rel}: Expected at least 2 commonMistakes`);
    errors += 1;
  }

  if (!Array.isArray(data.interviewQuestions) || data.interviewQuestions.length < 3) {
    console.error(`[FAIL] ${rel}: Expected at least 3 interviewQuestions`);
    errors += 1;
  }

  const minProblems = rel.includes(`dsa${path.sep}patterns`) || data.majorDsa ? 10 : 5;
  if (!Array.isArray(data.practiceProblems) || data.practiceProblems.length < minProblems) {
    console.error(`[FAIL] ${rel}: Expected at least ${minProblems} practiceProblems, found ${data.practiceProblems?.length || 0}`);
    errors += 1;
  }

  if (!data.quickRevision || !Array.isArray(data.quickRevision.points) || data.quickRevision.points.length < 3) {
    console.error(`[FAIL] ${rel}: Missing quickRevision.points`);
    errors += 1;
  }

  const rawText = JSON.stringify(data).toLowerCase();
  for (const banned of ['lorem ipsum', 'coming soon', 'todo:', 'placeholder']) {
    if (rawText.includes(banned)) {
      console.error(`[FAIL] ${rel}: Contains banned placeholder text "${banned}"`);
      errors += 1;
    }
  }
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s) across ${files.length} lesson files.`);
  process.exit(1);
}

console.log(`Validation passed! ${files.length} lesson file(s) verified cleanly.`);
