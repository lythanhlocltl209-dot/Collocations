import type { Difficulty } from "@/data/collocations";
import { SAMPLE_EXAM_2026 } from "@/data/sample-exam-2026";
import {
  ERROR_NOTEBOOK_INTERVALS,
  idbDeleteDraft,
  idbDeleteError,
  idbDeleteExam,
  idbGetAllDrafts,
  idbGetAllErrors,
  idbGetAllExams,
  idbGetAllSubmissions,
  idbPutDraft,
  idbPutError,
  idbPutExam,
  idbPutSubmission,
  type ErrorNotebookEntry,
} from "@/lib/db";
import { auth } from "@/lib/firebase";
import {
  deleteErrorNotebookEntryFromCloud,
  deleteExamFromCloud,
  syncErrorNotebookEntryToCloud,
  syncExamToCloud,
  syncSubmissionToCloud,
} from "@/lib/firestore-sync";
import {
  flattenExamQuestions,
  getExamQuestionCount,
  inferExamCategory,
  type AiRoleId,
  type Exam,
  type ExamCategory,
  type ExamDraftProgress,
  type ExamPartType,
  type ExamPassage,
  type ExamQuestion,
  type ExamSection,
  type ExamSource,
  type ExamSubmissionRecord,
  type ExamVocabItem,
  type PartAccuracyMap,
} from "@/types/exam";

export type { ErrorNotebookEntry } from "@/lib/db";

const VALID_DIFFICULTIES: Difficulty[] = ["B2", "B2+", "C1", "C1+"];
const VALID_PART_TYPES: ExamPartType[] = [
  "cloze_short",
  "arrangement",
  "cloze_long",
  "reading_comprehension",
];

function cleanOptionText(raw: unknown): string {
  const s = String(raw ?? "").trim();
  return s.replace(/^[A-Da-d][.):\-]\s+/, "").trim();
}

function normalizeVocabItem(raw: any): ExamVocabItem | null {
  if (!raw || typeof raw !== "object") return null;
  const expression = String(raw.expression ?? "").trim();
  const vietnamese_meaning = String(raw.vietnamese_meaning ?? "").trim();
  if (!expression || !vietnamese_meaning) return null;
  const diff = VALID_DIFFICULTIES.includes(raw.difficulty) ? raw.difficulty : "B2+";
  return {
    expression,
    vietnamese_meaning,
    english_definition: raw.english_definition
      ? String(raw.english_definition).trim()
      : undefined,
    example_sentence: raw.example_sentence
      ? String(raw.example_sentence).trim()
      : undefined,
    vietnamese_example: raw.vietnamese_example
      ? String(raw.vietnamese_example).trim()
      : undefined,
    difficulty: diff,
    topic: raw.topic ? String(raw.topic).trim() : undefined,
  };
}

function normalizeQuestion(raw: any, fallbackNumber: number): ExamQuestion {
  const rawOptions = Array.isArray(raw?.options) ? raw.options : [];
  const padded: [string, string, string, string] = [
    cleanOptionText(rawOptions[0]) || "Option A",
    cleanOptionText(rawOptions[1]) || "Option B",
    cleanOptionText(rawOptions[2]) || "Option C",
    cleanOptionText(rawOptions[3]) || "Option D",
  ];

  const rawIdx = raw?.correctIndex;
  let correctIndex: 0 | 1 | 2 | 3 | null = null;
  if (typeof rawIdx === "number" && Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx <= 3) {
    correctIndex = rawIdx as 0 | 1 | 2 | 3;
  } else if (typeof rawIdx === "string") {
    const letterMap: Record<string, 0 | 1 | 2 | 3> = { A: 0, B: 1, C: 2, D: 3 };
    const mapped = letterMap[rawIdx.trim().toUpperCase()];
    if (mapped !== undefined) correctIndex = mapped;
  }

  const keyVocab: ExamVocabItem[] = Array.isArray(raw?.keyVocab)
    ? raw.keyVocab
        .map(normalizeVocabItem)
        .filter((v: ExamVocabItem | null): v is ExamVocabItem => v !== null)
    : [];

  const distractorAnalysis = Array.isArray(raw?.distractorAnalysis)
    ? raw.distractorAnalysis.map((s: unknown) => String(s ?? "").trim()).filter(Boolean)
    : [];

  return {
    id:
      typeof raw?.id === "string" && raw.id.trim()
        ? raw.id.trim()
        : `q-${fallbackNumber}-${crypto.randomUUID().slice(0, 6)}`,
    number:
      typeof raw?.number === "number" && Number.isFinite(raw.number) && raw.number > 0
        ? Math.floor(raw.number)
        : fallbackNumber,
    prompt: String(raw?.prompt ?? `Question ${fallbackNumber}`).trim(),
    options: padded,
    correctIndex,
    explanationVi: String(raw?.explanationVi ?? "").trim(),
    evidenceQuote: raw?.evidenceQuote ? String(raw.evidenceQuote).trim() : undefined,
    distractorAnalysis: distractorAnalysis.length > 0 ? distractorAnalysis : undefined,
    keyVocab,
  };
}

export function normalizeExamSection(
  rawSection: any,
  startNumber = 1,
): { section: ExamSection; nextNumber: number } {
  const partType: ExamPartType = VALID_PART_TYPES.includes(rawSection?.partType)
    ? rawSection.partType
    : "reading_comprehension";
  const partNumber =
    rawSection?.partNumber === 1 ||
    rawSection?.partNumber === 2 ||
    rawSection?.partNumber === 3 ||
    rawSection?.partNumber === 4
      ? rawSection.partNumber
      : partType === "cloze_short"
        ? 1
        : partType === "arrangement"
          ? 2
          : partType === "cloze_long"
            ? 3
            : 4;

  const rawPassages = Array.isArray(rawSection?.passages) ? rawSection.passages : [];
  let cursor = startNumber;
  const passages: ExamPassage[] = rawPassages
    .map((rp: any, pIdx: number) => {
      const rawQs = Array.isArray(rp?.questions) ? rp.questions : [];
      const questions: ExamQuestion[] = rawQs.map((rq: any) => {
        const normalized = normalizeQuestion(rq, cursor);
        normalized.number = cursor;
        cursor += 1;
        return normalized;
      });
      return {
        id:
          typeof rp?.id === "string" && rp.id.trim()
            ? rp.id.trim()
            : `p-${partNumber}-${pIdx + 1}-${crypto.randomUUID().slice(0, 5)}`,
        title: rp?.title ? String(rp.title).trim() : undefined,
        subtitle: rp?.subtitle ? String(rp.subtitle).trim() : undefined,
        label: rp?.label ? String(rp.label).trim() : undefined,
        content: String(rp?.content ?? "").trim(),
        questions,
      };
    })
    .filter((p: ExamPassage) => p.questions.length > 0);

  return {
    section: {
      id:
        typeof rawSection?.id === "string" && rawSection.id.trim()
          ? rawSection.id.trim()
          : `sec-${partNumber}-${crypto.randomUUID().slice(0, 5)}`,
      partNumber,
      partType,
      title: String(rawSection?.title ?? `Phần ${partNumber}`).trim(),
      instructions: String(rawSection?.instructions ?? "").trim(),
      passages,
    },
    nextNumber: cursor,
  };
}

export function validateAndNormalizeExam(
  raw: any,
  overrides: {
    id?: string;
    source?: ExamSource;
    category?: ExamCategory;
    aiRole?: AiRoleId;
    title?: string;
    topic?: string;
    difficulty?: Difficulty;
  } = {},
): Exam {
  if (!raw || typeof raw !== "object") {
    throw new Error("Dữ liệu đề thi không hợp lệ (không phải đối tượng JSON).");
  }

  const rawSections = Array.isArray(raw.sections) ? raw.sections : [];
  let cursor = 1;
  const sections: ExamSection[] = [];
  for (const rs of rawSections) {
    const { section, nextNumber } = normalizeExamSection(rs, cursor);
    if (section.passages.length > 0) {
      sections.push(section);
      cursor = nextNumber;
    }
  }

  if (sections.length === 0) {
    throw new Error(
      "Đề thi chưa có câu hỏi nào hợp lệ. Vui lòng kiểm tra lại cấu trúc JSON.",
    );
  }

  const totalQs = cursor - 1;
  const durationMinutes =
    typeof raw.durationMinutes === "number" &&
    raw.durationMinutes >= 5 &&
    raw.durationMinutes <= 180
      ? Math.round(raw.durationMinutes)
      : totalQs === 40
        ? 50
        : Math.max(10, Math.round(totalQs * 1.25));

  const difficulty: Difficulty =
    overrides.difficulty ??
    (VALID_DIFFICULTIES.includes(raw.difficulty) ? raw.difficulty : "B2+");

  const source: ExamSource =
    overrides.source ??
    (raw.source === "ai-studio" || raw.source === "uploaded"
      ? raw.source
      : "uploaded");
  const category = overrides.category ?? inferExamCategory(source, raw.category);
  const nowIso = new Date().toISOString();

  return {
    id:
      overrides.id ??
      (typeof raw.id === "string" &&
      raw.id.trim() &&
      raw.id !== SAMPLE_EXAM_2026.id
        ? raw.id.trim()
        : `exam-${crypto.randomUUID().slice(0, 8)}`),
    title:
      overrides.title?.trim() ||
      String(raw.title ?? "Đề thi thử Tiếng Anh THPT 2026").trim(),
    description: String(
      raw.description ??
        `Đề luyện tập chuẩn cấu trúc THPT 2026 gồm ${totalQs} câu hỏi.`,
    ).trim(),
    year: typeof raw.year === "number" ? raw.year : 2026,
    durationMinutes,
    pointsPerQuestion:
      totalQs === 40
        ? 0.25
        : Math.round((10 / Math.max(1, totalQs)) * 100) / 100,
    difficulty,
    topic:
      overrides.topic?.trim() || String(raw.topic ?? "Tổng hợp THPT 2026").trim(),
    source,
    category,
    aiRole: overrides.aiRole ?? raw.aiRole,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : nowIso,
    updatedAt: nowIso,
    sections,
  };
}

function getCurrentUid(): string | null {
  return auth?.currentUser?.uid ?? null;
}

/* ── Exams (IndexedDB + Firestore sync) ────────────────────── */
export async function loadUserExamsAsync(): Promise<Exam[]> {
  const stored = await idbGetAllExams();
  return stored.map((e) => ({
    ...e,
    category: inferExamCategory(e.source, e.category),
  }));
}

export async function loadAllExamsAsync(): Promise<Exam[]> {
  const custom = (await loadUserExamsAsync()).filter(
    (e) => e.id !== SAMPLE_EXAM_2026.id,
  );
  return [SAMPLE_EXAM_2026, ...custom];
}

export async function getExamByIdAsync(id: string): Promise<Exam | undefined> {
  if (id === SAMPLE_EXAM_2026.id) return SAMPLE_EXAM_2026;
  const all = await loadAllExamsAsync();
  return all.find((e) => e.id === id);
}

export async function saveExamToLibrary(exam: Exam): Promise<Exam> {
  const updated: Exam = {
    ...exam,
    category: inferExamCategory(exam.source, exam.category),
    updatedAt: new Date().toISOString(),
  };
  await idbPutExam(updated);
  const uid = getCurrentUid();
  if (uid && updated.id !== SAMPLE_EXAM_2026.id) {
    void syncExamToCloud(uid, updated);
  }
  return updated;
}

export async function deleteExamFromLibrary(examId: string): Promise<void> {
  if (examId === SAMPLE_EXAM_2026.id) return;
  await idbDeleteExam(examId);
  await idbDeleteDraft(examId);
  const uid = getCurrentUid();
  if (uid) void deleteExamFromCloud(uid, examId);
}

/* ── Drafts (IndexedDB only — fast local autosave) ─────────── */
export async function loadAllDraftsAsync(): Promise<
  Record<string, ExamDraftProgress>
> {
  return idbGetAllDrafts();
}

export async function getExamDraftAsync(
  examId: string,
): Promise<ExamDraftProgress | null> {
  const all = await idbGetAllDrafts();
  return all[examId] ?? null;
}

export async function saveExamDraft(draft: ExamDraftProgress): Promise<void> {
  await idbPutDraft({ ...draft, updatedAt: new Date().toISOString() });
}

export async function clearExamDraft(examId: string): Promise<void> {
  await idbDeleteDraft(examId);
}

/* ── Submissions & 4-Part Accuracy (IndexedDB + Firestore) ─── */
export async function loadAllSubmissionsListAsync(): Promise<
  ExamSubmissionRecord[]
> {
  return idbGetAllSubmissions();
}

export async function loadSubmissionsByExamAsync(): Promise<
  Record<string, ExamSubmissionRecord[]>
> {
  const list = await idbGetAllSubmissions();
  const map: Record<string, ExamSubmissionRecord[]> = {};
  for (const rec of list) {
    if (!map[rec.examId]) map[rec.examId] = [];
    map[rec.examId].push(rec);
  }
  return map;
}

export async function getExamSubmissionsAsync(
  examId: string,
): Promise<ExamSubmissionRecord[]> {
  const list = await idbGetAllSubmissions();
  return list.filter((s) => s.examId === examId);
}

export async function saveExamSubmission(
  record: ExamSubmissionRecord,
): Promise<void> {
  await idbPutSubmission(record);
  const uid = getCurrentUid();
  if (uid) void syncSubmissionToCloud(uid, record);
}

export function aggregateFourPartAccuracy(
  submissions: ExamSubmissionRecord[],
): PartAccuracyMap {
  const totals: PartAccuracyMap = {
    cloze_short: { correct: 0, total: 0 },
    arrangement: { correct: 0, total: 0 },
    cloze_long: { correct: 0, total: 0 },
    reading_comprehension: { correct: 0, total: 0 },
  };
  for (const sub of submissions) {
    if (!sub.partAccuracy) continue;
    (Object.keys(totals) as ExamPartType[]).forEach((part) => {
      const p = sub.partAccuracy?.[part];
      if (p) {
        totals[part].correct += p.correct || 0;
        totals[part].total += p.total || 0;
      }
    });
  }
  return totals;
}

/* ── Error Notebook (1–3–7 day SRS) ────────────────────────── */
export async function loadErrorNotebookAsync(): Promise<ErrorNotebookEntry[]> {
  return idbGetAllErrors();
}

export async function recordWrongExamQuestions(
  exam: Exam,
  answers: Record<string, number>,
): Promise<number> {
  const flat = flattenExamQuestions(exam);
  const existingAll = await idbGetAllErrors();
  const existingMap = new Map(existingAll.map((e) => [e.id, e]));
  const uid = getCurrentUid();
  const now = new Date();
  const nextDue = new Date(now.getTime() + 86_400_000).toISOString(); // 1 day
  let addedOrUpdated = 0;

  for (const item of flat) {
    const q = item.question;
    if (q.correctIndex === null) continue;
    const picked = answers[q.id];
    if (picked === q.correctIndex) continue;

    const entryId = `${exam.id}:${q.id}`;
    const prev = existingMap.get(entryId);
    const entry: ErrorNotebookEntry = {
      id: entryId,
      examId: exam.id,
      examTitle: exam.title,
      questionId: q.id,
      partType: item.section.partType,
      question: q,
      passage: {
        id: item.passage.id,
        title: item.passage.title,
        subtitle: item.passage.subtitle,
        label: item.passage.label,
        content: item.passage.content,
      },
      box: 1,
      correctStreak: 0,
      wrongCount: (prev?.wrongCount ?? 0) + 1,
      nextReviewAt: nextDue,
      lastAttemptAt: now.toISOString(),
      mastered: false,
    };
    await idbPutError(entry);
    if (uid) void syncErrorNotebookEntryToCloud(uid, entry);
    addedOrUpdated += 1;
  }

  return addedOrUpdated;
}

export async function reviewErrorNotebookItem(
  entry: ErrorNotebookEntry,
  isCorrect: boolean,
): Promise<ErrorNotebookEntry> {
  const now = new Date();
  let nextBox: 1 | 2 | 3 = entry.box;
  let nextStreak = entry.correctStreak;
  let wrongCount = entry.wrongCount;
  let mastered = false;
  let intervalDays = 1;

  if (isCorrect) {
    nextStreak += 1;
    if (nextStreak >= 3) {
      nextBox = 3;
      mastered = true;
      intervalDays = 7;
    } else if (nextStreak === 2) {
      nextBox = 3;
      intervalDays = ERROR_NOTEBOOK_INTERVALS[2]; // 7 days
    } else {
      nextBox = 2;
      intervalDays = ERROR_NOTEBOOK_INTERVALS[1]; // 3 days
    }
  } else {
    nextBox = 1;
    nextStreak = 0;
    wrongCount += 1;
    intervalDays = ERROR_NOTEBOOK_INTERVALS[0]; // 1 day
  }

  const updated: ErrorNotebookEntry = {
    ...entry,
    box: nextBox,
    correctStreak: nextStreak,
    wrongCount,
    mastered,
    nextReviewAt: new Date(
      now.getTime() + intervalDays * 86_400_000,
    ).toISOString(),
    lastAttemptAt: now.toISOString(),
  };

  await idbPutError(updated);
  const uid = getCurrentUid();
  if (uid) void syncErrorNotebookEntryToCloud(uid, updated);
  return updated;
}

export async function deleteErrorNotebookItem(entryId: string): Promise<void> {
  await idbDeleteError(entryId);
  const uid = getCurrentUid();
  if (uid) void deleteErrorNotebookEntryFromCloud(uid, entryId);
}

/* ── Helpers ───────────────────────────────────────────────── */
export function countUnansweredOrUnexplained(exam: Exam): {
  missingAnswer: number;
  missingExplanation: number;
  total: number;
} {
  let missingAnswer = 0;
  let missingExplanation = 0;
  const total = getExamQuestionCount(exam);
  for (const sec of exam.sections) {
    for (const p of sec.passages) {
      for (const q of p.questions) {
        if (q.correctIndex === null) missingAnswer += 1;
        if (!q.explanationVi || q.explanationVi.trim().length < 20) {
          missingExplanation += 1;
        }
      }
    }
  }
  return { missingAnswer, missingExplanation, total };
}
