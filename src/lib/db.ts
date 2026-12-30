import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Collocation } from "@/data/collocations";
import { formatDateKey } from "@/lib/srs";
import type {
  Exam,
  ExamDraftProgress,
  ExamPartType,
  ExamPassage,
  ExamQuestion,
  ExamSubmissionRecord,
} from "@/types/exam";

export interface ErrorNotebookEntry {
  /** `${examId}:${questionId}` */
  id: string;
  examId: string;
  examTitle: string;
  questionId: string;
  partType: ExamPartType;
  question: ExamQuestion;
  passage: Pick<ExamPassage, "id" | "title" | "subtitle" | "label" | "content">;
  /** 1 -> 1 day, 2 -> 3 days, 3 -> 7 days (mastered after 3rd correct retry) */
  box: 1 | 2 | 3;
  correctStreak: number;
  wrongCount: number;
  nextReviewAt: string;
  lastAttemptAt: string;
  mastered: boolean;
}

export type LearnedSource =
  | "flashcard"
  | "practice"
  | "vocabulary"
  | "exam_save"
  | "daily_gate";

export interface LearnedVocabEntry {
  /** `${collocationId}:${learnedDate}` */
  id: string;
  collocationId: string;
  learnedDate: string; // YYYY-MM-DD
  source: LearnedSource;
  timestamp: string;
}

interface CollocationMasterDB extends DBSchema {
  exams: {
    key: string;
    value: Exam;
  };
  drafts: {
    key: string;
    value: ExamDraftProgress;
  };
  submissions: {
    key: string;
    value: ExamSubmissionRecord;
    indexes: { "by-examId": string };
  };
  errorNotebook: {
    key: string;
    value: ErrorNotebookEntry;
    indexes: { "by-nextReviewAt": string };
  };
  learnedLog: {
    key: string;
    value: LearnedVocabEntry;
    indexes: { "by-date": string; "by-collocation": string };
  };
  customCollocations: {
    key: string;
    value: Collocation;
  };
}

const DB_NAME = "collocation_master_db";
const DB_VERSION = 1;
const MIGRATION_FLAG = "collocation_master_idb_migrated_v1";

const LEGACY_EXAMS_KEY = "collocation_master_exams_2026_v1";
const LEGACY_DRAFTS_KEY = "collocation_master_exam_drafts_v1";
const LEGACY_SUBMISSIONS_KEY = "collocation_master_exam_submissions_v1";
const LEGACY_GUEST_KEY = "collocation_master_guest_v1";

let dbPromise: Promise<IDBPDatabase<CollocationMasterDB>> | null = null;

function isIndexedDbSupported(): boolean {
  return typeof window !== "undefined" && "indexedDB" in window;
}

export function getDb(): Promise<IDBPDatabase<CollocationMasterDB>> | null {
  if (!isIndexedDbSupported()) return null;
  if (!dbPromise) {
    dbPromise = openDB<CollocationMasterDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("exams")) {
          db.createObjectStore("exams", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("drafts")) {
          db.createObjectStore("drafts", { keyPath: "examId" });
        }
        if (!db.objectStoreNames.contains("submissions")) {
          const store = db.createObjectStore("submissions", { keyPath: "id" });
          store.createIndex("by-examId", "examId");
        }
        if (!db.objectStoreNames.contains("errorNotebook")) {
          const store = db.createObjectStore("errorNotebook", { keyPath: "id" });
          store.createIndex("by-nextReviewAt", "nextReviewAt");
        }
        if (!db.objectStoreNames.contains("learnedLog")) {
          const store = db.createObjectStore("learnedLog", { keyPath: "id" });
          store.createIndex("by-date", "learnedDate");
          store.createIndex("by-collocation", "collocationId");
        }
        if (!db.objectStoreNames.contains("customCollocations")) {
          db.createObjectStore("customCollocations", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise;
}

let migrationDone = false;

export async function migrateLegacyLocalStorage(): Promise<void> {
  if (migrationDone || typeof window === "undefined") return;
  migrationDone = true;
  if (window.localStorage.getItem(MIGRATION_FLAG) === "1") return;

  const db = await getDb();
  if (!db) return;

  try {
    // Exams
    const rawExams = window.localStorage.getItem(LEGACY_EXAMS_KEY);
    if (rawExams) {
      const parsed = JSON.parse(rawExams);
      if (Array.isArray(parsed)) {
        const tx = db.transaction("exams", "readwrite");
        for (const ex of parsed) {
          if (ex && typeof ex.id === "string") {
            await tx.store.put(ex as Exam);
          }
        }
        await tx.done;
      }
    }

    // Drafts
    const rawDrafts = window.localStorage.getItem(LEGACY_DRAFTS_KEY);
    if (rawDrafts) {
      const parsed = JSON.parse(rawDrafts);
      if (parsed && typeof parsed === "object") {
        const tx = db.transaction("drafts", "readwrite");
        for (const draft of Object.values(parsed)) {
          const d = draft as ExamDraftProgress;
          if (d && typeof d.examId === "string") {
            await tx.store.put(d);
          }
        }
        await tx.done;
      }
    }

    // Submissions
    const rawSubs = window.localStorage.getItem(LEGACY_SUBMISSIONS_KEY);
    if (rawSubs) {
      const parsed = JSON.parse(rawSubs);
      if (parsed && typeof parsed === "object") {
        const tx = db.transaction("submissions", "readwrite");
        for (const list of Object.values(parsed)) {
          if (Array.isArray(list)) {
            for (const sub of list) {
              const s = sub as ExamSubmissionRecord;
              if (s && typeof s.id === "string" && typeof s.examId === "string") {
                await tx.store.put(s);
              }
            }
          }
        }
        await tx.done;
      }
    }

    // Custom collocations from guest store
    const rawGuest = window.localStorage.getItem(LEGACY_GUEST_KEY);
    if (rawGuest) {
      const parsed = JSON.parse(rawGuest);
      if (Array.isArray(parsed?.customCollocations)) {
        const tx = db.transaction("customCollocations", "readwrite");
        for (const col of parsed.customCollocations) {
          if (col && typeof col.id === "string") {
            await tx.store.put(col as Collocation);
          }
        }
        await tx.done;
      }
      // Also seed learnedLog for any previously studied vocab so DailyVocabGate works immediately
      if (parsed?.progressMap && typeof parsed.progressMap === "object") {
        const tx = db.transaction("learnedLog", "readwrite");
        for (const prog of Object.values(parsed.progressMap) as any[]) {
          if (prog?.collocation_id && prog?.last_reviewed_at && prog.status !== "unlearned") {
            const d = new Date(prog.last_reviewed_at);
            if (!Number.isNaN(d.getTime())) {
              const learnedDate = formatDateKey(d);
              await tx.store.put({
                id: `${prog.collocation_id}:${learnedDate}`,
                collocationId: prog.collocation_id,
                learnedDate,
                source: "practice",
                timestamp: prog.last_reviewed_at,
              });
            }
          }
        }
        await tx.done;
      }
    }

    window.localStorage.setItem(MIGRATION_FLAG, "1");
  } catch (err) {
    console.warn("Legacy localStorage migration warning:", err);
  }
}

/* ── Exams ─────────────────────────────────────────────────── */
export async function idbGetAllExams(): Promise<Exam[]> {
  await migrateLegacyLocalStorage();
  const db = await getDb();
  if (!db) return [];
  const all = await db.getAll("exams");
  return all.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
}

export async function idbPutExam(exam: Exam): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("exams", exam);
}

export async function idbDeleteExam(examId: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete("exams", examId);
}

/* ── Drafts ────────────────────────────────────────────────── */
export async function idbGetAllDrafts(): Promise<Record<string, ExamDraftProgress>> {
  await migrateLegacyLocalStorage();
  const db = await getDb();
  if (!db) return {};
  const list = await db.getAll("drafts");
  const map: Record<string, ExamDraftProgress> = {};
  for (const item of list) map[item.examId] = item;
  return map;
}

export async function idbPutDraft(draft: ExamDraftProgress): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("drafts", draft);
}

export async function idbDeleteDraft(examId: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete("drafts", examId);
}

/* ── Submissions ───────────────────────────────────────────── */
export async function idbGetAllSubmissions(): Promise<ExamSubmissionRecord[]> {
  await migrateLegacyLocalStorage();
  const db = await getDb();
  if (!db) return [];
  const all = await db.getAll("submissions");
  return all.sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
}

export async function idbPutSubmission(record: ExamSubmissionRecord): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("submissions", record);
}

/* ── Error Notebook (SRS 1–3–7 days) ───────────────────────── */
export const ERROR_NOTEBOOK_INTERVALS = [1, 3, 7] as const;

export async function idbGetAllErrors(): Promise<ErrorNotebookEntry[]> {
  await migrateLegacyLocalStorage();
  const db = await getDb();
  if (!db) return [];
  const all = await db.getAll("errorNotebook");
  return all.sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt));
}

export async function idbPutError(entry: ErrorNotebookEntry): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("errorNotebook", entry);
}

export async function idbDeleteError(id: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete("errorNotebook", id);
}

/* ── Daily Learned Vocab Log ───────────────────────────────── */
export async function idbGetAllLearnedLogs(): Promise<LearnedVocabEntry[]> {
  await migrateLegacyLocalStorage();
  const db = await getDb();
  if (!db) return [];
  return db.getAll("learnedLog");
}

export async function idbPutLearnedLog(entry: LearnedVocabEntry): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("learnedLog", entry);
}

export async function idbPutLearnedLogsBulk(entries: LearnedVocabEntry[]): Promise<void> {
  const db = await getDb();
  if (!db || entries.length === 0) return;
  const tx = db.transaction("learnedLog", "readwrite");
  for (const e of entries) await tx.store.put(e);
  await tx.done;
}

/* ── Custom Collocations ───────────────────────────────────── */
export async function idbGetAllCustomCollocations(): Promise<Collocation[]> {
  await migrateLegacyLocalStorage();
  const db = await getDb();
  if (!db) return [];
  return db.getAll("customCollocations");
}

export async function idbPutCustomCollocation(col: Collocation): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("customCollocations", col);
}

export async function idbPutCustomCollocationsBulk(cols: Collocation[]): Promise<void> {
  const db = await getDb();
  if (!db || cols.length === 0) return;
  const tx = db.transaction("customCollocations", "readwrite");
  for (const c of cols) await tx.store.put(c);
  await tx.done;
}

export async function idbDeleteCustomCollocation(id: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete("customCollocations", id);
}
