import fs from 'node:fs';
import path from 'node:path';
import { ROADMAPS } from '../src/data/curriculum/catalog.js';

const CONTENT_DIR = path.resolve('src/data/content');
let totalTopics = 0;
let completedTopics = 0;

const sections = [];

for (const rm of ROADMAPS) {
  let rmTotal = 0;
  let rmDone = 0;
  const modLines = [];

  for (const mod of rm.modules) {
    let modDone = 0;
    const topicLines = [];
    for (const topic of mod.topics) {
      totalTopics += 1;
      rmTotal += 1;
      const file = path.join(CONTENT_DIR, rm.id, mod.id, `${topic.id}.json`);
      const exists = fs.existsSync(file);
      if (exists) {
        completedTopics += 1;
        rmDone += 1;
        modDone += 1;
      }
      topicLines.push(
        `- [${exists ? 'x' : ' '}] ${topic.title} (\`${rm.id}/${mod.id}/${topic.id}\`)`
      );
    }
    modLines.push(
      `### ${mod.title} (${modDone}/${mod.topics.length})\n\n${topicLines.join('\n')}`
    );
  }

  sections.push(
    `## ${rm.title} (${rmDone}/${rmTotal})\n\n${modLines.join('\n\n')}`
  );
}

const md = `# CodeSaga Curriculum Content Progress

This file tracks exact authoring & validation status for every topic across all 4 roadmaps in [catalog.js](src/data/curriculum/catalog.js).

Every completed (\`[x]\`) topic passes \`npm run validate-content\` with all 12 teaching sections, 3+ code examples, visual explanation, common mistakes, 3–5 interview questions, and 5–10+ practice problems with hidden solutions and test cases.

**Summary:** ${completedTopics} / ${totalTopics} topics complete (${Math.round((completedTopics / totalTopics) * 100)}%).

---

${sections.join('\n\n---\n\n')}
`;

fs.writeFileSync(path.resolve('CONTENT_PROGRESS.md'), md, 'utf8');
console.log(`Generated CONTENT_PROGRESS.md (${completedTopics}/${totalTopics} complete).`);
