import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import type { Collocation } from "@/data/collocations";
import type { ErrorNotebookEntry, LearnedVocabEntry } from "@/lib/db";
import { db, logFirestoreError, OperationType } from "@/lib/firebase";
import type {
  CollocationProgress,
  DailyActivity,
  PracticeSession,
  UserProfile,
} from "@/lib/srs";
import type { Exam, ExamSubmissionRecord } from "@/types/exam";

/**
 * Firestore schema under `users/{uid}/...`:
 * - users/{uid} (profile doc)
 * - users/{uid}/progress/{collocationId}
 * - users/{uid}/sessions/{sessionId}
 * - users/{uid}/dailyActivity/{activityDate}
 * - users/{uid}/collocations/{collocationId}
 * - users/{uid}/exams/{examId}
 * - users/{uid}/submissions/{submissionId}
 * - users/{uid}/errorNotebook/{entryId}
 * - users/{uid}/learnedLog/{entryId}
 */

export interface CloudUserBundle {
  profile: UserProfile | null;
  progressMap: Record<string, CollocationProgress>;
  sessions: PracticeSession[];
  dailyActivity: Record<string, DailyActivity>;
  customCollocations: Collocation[];
  exams: Exam[];
  submissions: ExamSubmissionRecord[];
  errorNotebook: ErrorNotebookEntry[];
  learnedLog: LearnedVocabEntry[];
}

function safeDocId(raw: string): string {
  return raw.replace(/[\/#?[\]]/g, "_").slice(0, 140);
}

export async function fetchUserCloudBundle(uid: string): Promise<CloudUserBundle | null> {
  if (!db) return null;
  const basePath = `users/${uid}`;
  try {
    const [
      profileSnap,
      progSnap,
      sessSnap,
      actSnap,
      colSnap,
      examSnap,
      subSnap,
      errSnap,
      logSnap,
    ] = await Promise.all([
      getDoc(doc(db, basePath)),
      getDocs(query(collection(db, `${basePath}/progress`), limit(500))),
      getDocs(
        query(
          collection(db, `${basePath}/sessions`),
          orderBy("completed_at", "desc"),
          limit(60),
        ),
      ),
      getDocs(
        query(
          collection(db, `${basePath}/dailyActivity`),
          orderBy("activity_date", "desc"),
          limit(60),
        ),
      ),
      getDocs(query(collection(db, `${basePath}/collocations`), limit(500))),
      getDocs(query(collection(db, `${basePath}/exams`), limit(100))),
      getDocs(
        query(
          collection(db, `${basePath}/submissions`),
          orderBy("submittedAt", "desc"),
          limit(100),
        ),
      ),
      getDocs(query(collection(db, `${basePath}/errorNotebook`), limit(300))),
      getDocs(query(collection(db, `${basePath}/learnedLog`), limit(1000))),
    ]);

    const profile = profileSnap.exists() ? (profileSnap.data() as UserProfile) : null;

    const progressMap: Record<string, CollocationProgress> = {};
    progSnap.forEach((d) => {
      const data = d.data() as CollocationProgress;
      if (data?.collocation_id) progressMap[data.collocation_id] = data;
    });

    const sessions: PracticeSession[] = [];
    sessSnap.forEach((d) => sessions.push(d.data() as PracticeSession));

    const dailyActivity: Record<string, DailyActivity> = {};
    actSnap.forEach((d) => {
      const data = d.data() as DailyActivity;
      if (data?.activity_date) dailyActivity[data.activity_date] = data;
    });

    const customCollocations: Collocation[] = [];
    colSnap.forEach((d) => customCollocations.push(d.data() as Collocation));

    const exams: Exam[] = [];
    examSnap.forEach((d) => exams.push(d.data() as Exam));

    const submissions: ExamSubmissionRecord[] = [];
    subSnap.forEach((d) => submissions.push(d.data() as ExamSubmissionRecord));

    const errorNotebook: ErrorNotebookEntry[] = [];
    errSnap.forEach((d) => errorNotebook.push(d.data() as ErrorNotebookEntry));

    const learnedLog: LearnedVocabEntry[] = [];
    logSnap.forEach((d) => learnedLog.push(d.data() as LearnedVocabEntry));

    return {
      profile,
      progressMap,
      sessions,
      dailyActivity,
      customCollocations,
      exams,
      submissions,
      errorNotebook,
      learnedLog,
    };
  } catch (err) {
    logFirestoreError(err, OperationType.GET, basePath);
    return null;
  }
}

export async function syncProfileToCloud(
  uid: string,
  patch: Partial<UserProfile>,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}`;
  try {
    await setDoc(
      doc(db, path),
      { ...patch, updated_at: new Date().toISOString() },
      { merge: true },
    );
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncProgressToCloud(
  uid: string,
  progress: CollocationProgress,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/progress/${safeDocId(progress.collocation_id)}`;
  try {
    await setDoc(doc(db, path), {
      ...progress,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncDailyActivityToCloud(
  uid: string,
  activity: DailyActivity,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/dailyActivity/${safeDocId(activity.activity_date)}`;
  try {
    await setDoc(doc(db, path), activity, { merge: true });
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncSessionToCloud(
  uid: string,
  session: PracticeSession,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/sessions/${safeDocId(session.id)}`;
  try {
    await setDoc(doc(db, path), session);
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function syncCustomCollocationToCloud(
  uid: string,
  item: Collocation,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/collocations/${safeDocId(item.id)}`;
  try {
    await setDoc(doc(db, path), {
      ...item,
      user_id: uid,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncCustomCollocationsBulkToCloud(
  uid: string,
  items: Collocation[],
): Promise<void> {
  if (!db || items.length === 0) return;
  const path = `users/${uid}/collocations`;
  try {
    const chunkSize = 200;
    for (let i = 0; i < items.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = items.slice(i, i + chunkSize);
      const now = new Date().toISOString();
      for (const item of chunk) {
        const ref = doc(db, `${path}/${safeDocId(item.id)}`);
        batch.set(ref, { ...item, user_id: uid, updated_at: now });
      }
      await batch.commit();
    }
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCustomCollocationFromCloud(
  uid: string,
  collocationId: string,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/collocations/${safeDocId(collocationId)}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    logFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncExamToCloud(uid: string, exam: Exam): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/exams/${safeDocId(exam.id)}`;
  try {
    await setDoc(doc(db, path), exam);
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteExamFromCloud(uid: string, examId: string): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/exams/${safeDocId(examId)}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    logFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncSubmissionToCloud(
  uid: string,
  record: ExamSubmissionRecord,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/submissions/${safeDocId(record.id)}`;
  try {
    await setDoc(doc(db, path), record);
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function syncErrorNotebookEntryToCloud(
  uid: string,
  entry: ErrorNotebookEntry,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/errorNotebook/${safeDocId(entry.id)}`;
  try {
    await setDoc(doc(db, path), entry);
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteErrorNotebookEntryFromCloud(
  uid: string,
  entryId: string,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/errorNotebook/${safeDocId(entryId)}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    logFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncLearnedLogToCloud(
  uid: string,
  entry: LearnedVocabEntry,
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/learnedLog/${safeDocId(entry.id)}`;
  try {
    await setDoc(doc(db, path), entry);
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
  }
}
