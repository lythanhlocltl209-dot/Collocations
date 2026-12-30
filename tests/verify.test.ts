import assert from "node:assert/strict";
import {
  BUILTIN_COLLOCATIONS,
  TOPICS,
} from "../src/data/collocations.ts";
import {
  applyFlashcardRating,
  computeAchievements,
  computeNextStreak,
  scoreOnTenScale,
} from "../src/lib/srs.ts";
import {
  buildContextualQuestions,
  buildErrorIdentificationQuestions,
  buildExamSimulationQuestions,
  buildFillBlankQuestions,
  buildMultipleChoiceQuestions,
  buildSynonymPairs,
  buildViToEnQuestions,
  checkViToEnAnswer,
} from "../src/lib/practice-engine.ts";

// 1. Dataset integrity: exact 305 items, 16 topics, exact difficulty & level distributions
assert.equal(BUILTIN_COLLOCATIONS.length, 305);
assert.equal(TOPICS.length, 16);

const diffCounts = { B2: 0, "B2+": 0, C1: 0, "C1+": 0 };
const levelCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
for (const c of BUILTIN_COLLOCATIONS) {
  assert.ok(c.expression.length > 0);
  assert.ok(c.vietnamese_meaning.length > 0);
  diffCounts[c.difficulty] += 1;
  levelCounts[c.level] += 1;
}
assert.deepEqual(diffCounts, { B2: 93, "B2+": 79, C1: 106, "C1+": 27 });
assert.deepEqual(levelCounts, { 1: 89, 2: 81, 3: 83, 4: 30, 5: 22 });

// 2. Leitner SRS & scoring checks
let p = applyFlashcardRating(undefined, "col-001", "easy");
assert.equal(p.leitner_box, 2);
assert.equal(p.status, "learning");
p = applyFlashcardRating(p, "col-001", "easy");
p = applyFlashcardRating(p, "col-001", "easy");
assert.equal(p.leitner_box, 4);
assert.equal(p.status, "mastered");
p = applyFlashcardRating(p, "col-001", "unknown");
assert.equal(p.leitner_box, 1);
assert.equal(p.status, "learning");

assert.deepEqual(computeNextStreak(2, 5, "2026-12-23", "2026-12-24"), {
  streak_count: 3,
  longest_streak: 5,
  last_study_date: "2026-12-24",
});
assert.equal(scoreOnTenScale(17, 20), 8.5);
assert.equal(computeAchievements({ "col-001": p }, [], 0).length, 6);

// 3. Practice & Exam question engines
assert.equal(buildMultipleChoiceQuestions(BUILTIN_COLLOCATIONS, 10).length, 10);
assert.equal(buildFillBlankQuestions(BUILTIN_COLLOCATIONS, 10).length, 10);
assert.equal(buildSynonymPairs(BUILTIN_COLLOCATIONS, 6).length, 6);
assert.equal(buildViToEnQuestions(BUILTIN_COLLOCATIONS, 10).length, 10);
assert.equal(buildContextualQuestions(BUILTIN_COLLOCATIONS, 8).length, 8);
const errQs = buildErrorIdentificationQuestions(BUILTIN_COLLOCATIONS, 10);
assert.equal(errQs.length, 10);
assert.equal(errQs[0].options?.length, 4);
assert.equal(buildExamSimulationQuestions(BUILTIN_COLLOCATIONS, 20).length, 20);
assert.equal(checkViToEnAnswer("Conduct Research!", "conduct research"), true);

console.log("All 305 collocations, SRS rules, and 7 practice generators verified.");
