import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from "firebase/auth";
import { toast } from "sonner";
import {
  BUILTIN_COLLOCATIONS,
  TOPICS,
  type Collocation,
  type Difficulty,
  type TopicId,
} from "@/data/collocations";
import {
  idbDeleteCustomCollocation,
  idbGetAllCustomCollocations,
  idbPutCustomCollocation,
  idbPutCustomCollocationsBulk,
  idbPutError,
  idbPutExam,
  idbPutLearnedLog,
  idbPutLearnedLogsBulk,
  idbPutSubmission,
  type LearnedSource,
} from "@/lib/db";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import {
  deleteCustomCollocationFromCloud,
  fetchUserCloudBundle,
  syncCustomCollocationsBulkToCloud,
  syncCustomCollocationToCloud,
  syncDailyActivityToCloud,
  syncLearnedLogToCloud,
  syncProfileToCloud,
  syncProgressToCloud,
  syncSessionToCloud,
} from "@/lib/firestore-sync";
import {
  applyFlashcardRating,
  applyPracticeAnswer,
  computeNextStreak,
  createInitialProgress,
  formatDateKey,
  type CollocationProgress,
  type DailyActivity,
  type FlashcardRating,
  type MasteryStatus,
  type PracticeSession,
  type UserProfile,
} from "@/lib/srs";
import type { ExamVocabItem } from "@/types/exam";

const GUEST_META_KEY = "collocation_master_guest_v1";
const THEME_STORAGE_KEY = "collocation_master_theme";

export const DEFAULT_PROFILE: UserProfile = {
  display_name: "Bạn học",
  daily_goal: 15,
  streak_count: 0,
  longest_streak: 0,
  last_study_date: null,
};

interface GuestMetaStore {
  profile: UserProfile;
  progressMap: Record<string, CollocationProgress>;
  sessions: PracticeSession[];
  dailyActivity: Record<string, DailyActivity>;
}

function createEmptyGuestMeta(): GuestMetaStore {
  return {
    profile: DEFAULT_PROFILE,
    progressMap: {},
    sessions: [],
    dailyActivity: {},
  };
}

function loadGuestMeta(): GuestMetaStore {
  if (typeof window === "undefined") return createEmptyGuestMeta();
  try {
    const raw = window.localStorage.getItem(GUEST_META_KEY);
    if (!raw) return createEmptyGuestMeta();
    const parsed = JSON.parse(raw);
    return {
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
      progressMap: parsed.progressMap ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      dailyActivity: parsed.dailyActivity ?? {},
    };
  } catch {
    return createEmptyGuestMeta();
  }
}

function saveGuestMeta(store: GuestMetaStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_META_KEY, JSON.stringify(store));
  } catch {}
}

export interface NewCollocationInput {
  expression: string;
  vietnamese_meaning: string;
  english_definition: string;
  example_sentence: string;
  vietnamese_example: string;
  example_blank: string;
  synonyms: string[];
  commonly_confused: string[];
  difficulty: Difficulty;
  topic: TopicId;
  word_type: string;
  level: number;
}

export interface RecordSessionInput {
  mode: string;
  topic?: string | null;
  total_questions: number;
  correct_answers: number;
  duration_seconds?: number;
}

interface LearningContextValue {
  user: User | null;
  authReady: boolean;
  isCloudEnabled: boolean;
  isLoadingCloud: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  profile: UserProfile;
  collocations: Collocation[];
  customCollocations: Collocation[];
  progressMap: Record<string, CollocationProgress>;
  sessions: PracticeSession[];
  dailyActivity: Record<string, DailyActivity>;
  toggleBookmark: (collocationId: string) => Promise<void>;
  setMasteryStatus: (collocationId: string, status: MasteryStatus) => Promise<void>;
  recordFlashcardRating: (collocationId: string, rating: FlashcardRating) => Promise<void>;
  recordPracticeAnswer: (collocationId: string, isCorrect: boolean) => Promise<void>;
  recordPracticeSession: (session: RecordSessionInput) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  addCollocation: (input: NewCollocationInput) => Promise<Collocation | null>;
  bulkImportCollocations: (
    items: NewCollocationInput[],
    mode: "skip" | "overwrite",
  ) => Promise<{ added: number; overwritten: number; skipped: number }>;
  updateCollocation: (id: string, input: NewCollocationInput) => Promise<boolean>;
  deleteCollocation: (id: string) => Promise<boolean>;
  saveVocabToFlashcard: (
    vocab: ExamVocabItem,
  ) => Promise<{ ok: boolean; collocationId?: string }>;
  signOut: () => Promise<void>;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [customCollocations, setCustomCollocations] = useState<Collocation[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, CollocationProgress>>({});
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [dailyActivity, setDailyActivity] = useState<Record<string, DailyActivity>>({});

  useEffect(() => {
    const saved =
      window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    setTheme(saved);
    document.documentElement.classList.toggle("dark", saved === "dark");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const hydrateGuest = useCallback(async () => {
    const meta = loadGuestMeta();
    setProfile(meta.profile);
    setProgressMap(meta.progressMap);
    setSessions(meta.sessions);
    setDailyActivity(meta.dailyActivity);
    const idbCustom = await idbGetAllCustomCollocations();
    setCustomCollocations(idbCustom);
  }, []);

  const loadCloudData = useCallback(async (firebaseUser: User) => {
    setIsLoadingCloud(true);
    try {
      const bundle = await fetchUserCloudBundle(firebaseUser.uid);
      if (!bundle) {
        await hydrateGuest();
        return;
      }

      if (bundle.profile) {
        setProfile({ ...DEFAULT_PROFILE, ...bundle.profile });
      } else {
        const localMeta = loadGuestMeta();
        const seededProfile: UserProfile = {
          ...DEFAULT_PROFILE,
          ...localMeta.profile,
          display_name:
            firebaseUser.displayName ||
            firebaseUser.email?.split("@")[0] ||
            localMeta.profile.display_name ||
            "Bạn học",
        };
        setProfile(seededProfile);
        void syncProfileToCloud(firebaseUser.uid, seededProfile);
      }

      if (Object.keys(bundle.progressMap).length > 0) {
        setProgressMap(bundle.progressMap);
      }
      if (bundle.sessions.length > 0) {
        setSessions(bundle.sessions);
      }
      if (Object.keys(bundle.dailyActivity).length > 0) {
        setDailyActivity(bundle.dailyActivity);
      }

      // Merge cloud custom collocations into IndexedDB so offline mode works seamlessly
      if (bundle.customCollocations.length > 0) {
        await idbPutCustomCollocationsBulk(bundle.customCollocations);
        const merged = await idbGetAllCustomCollocations();
        setCustomCollocations(merged);
      } else {
        const localCustom = await idbGetAllCustomCollocations();
        setCustomCollocations(localCustom);
      }

      // Hydrate exams, submissions, errorNotebook, and learnedLog into IndexedDB
      for (const ex of bundle.exams) {
        await idbPutExam(ex);
      }
      for (const sub of bundle.submissions) {
        await idbPutSubmission(sub);
      }
      for (const errEntry of bundle.errorNotebook) {
        await idbPutError(errEntry);
      }
      if (bundle.learnedLog.length > 0) {
        await idbPutLearnedLogsBulk(bundle.learnedLog);
      }
    } catch {
      toast.error(
        "Không thể tải dữ liệu đám mây lúc này. Đang dùng dữ liệu lưu cục bộ trên máy.",
      );
      await hydrateGuest();
    } finally {
      setIsLoadingCloud(false);
    }
  }, [hydrateGuest]);

  useEffect(() => {
    let active = true;
    void hydrateGuest();

    if (!auth) {
      setUser(null);
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void loadCloudData(nextUser);
      } else {
        void hydrateGuest();
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateGuest, loadCloudData]);

  // Keep lightweight guest metadata synced locally even as cache
  useEffect(() => {
    if (!authReady || user) return;
    saveGuestMeta({
      profile,
      progressMap,
      sessions,
      dailyActivity,
    });
  }, [authReady, user, profile, progressMap, sessions, dailyActivity]);

  const collocations = useMemo(
    () => [...customCollocations, ...BUILTIN_COLLOCATIONS],
    [customCollocations],
  );

  const recordLearnedVocab = useCallback(
    async (collocationId: string, source: LearnedSource) => {
      const learnedDate = formatDateKey();
      const entry = {
        id: `${collocationId}:${learnedDate}`,
        collocationId,
        learnedDate,
        source,
        timestamp: new Date().toISOString(),
      };
      await idbPutLearnedLog(entry);
      if (user) {
        void syncLearnedLogToCloud(user.uid, entry);
      }
    },
    [user],
  );

  const bumpDailyActivity = useCallback(
    async (delta: {
      phrases?: number;
      quizzes?: number;
      correct?: number;
      attempts?: number;
    }) => {
      const todayKey = formatDateKey();
      const existing = dailyActivity[todayKey] ?? {
        activity_date: todayKey,
        phrases_studied: 0,
        quizzes_completed: 0,
        correct_count: 0,
        total_attempts: 0,
      };
      const updated: DailyActivity = {
        activity_date: todayKey,
        phrases_studied: existing.phrases_studied + (delta.phrases ?? 0),
        quizzes_completed: existing.quizzes_completed + (delta.quizzes ?? 0),
        correct_count: existing.correct_count + (delta.correct ?? 0),
        total_attempts: existing.total_attempts + (delta.attempts ?? 0),
      };
      setDailyActivity((prev) => ({ ...prev, [todayKey]: updated }));

      const streakPatch = computeNextStreak(
        profile.streak_count,
        profile.longest_streak,
        profile.last_study_date,
        todayKey,
      );
      setProfile((prev) => ({ ...prev, ...streakPatch }));

      if (user) {
        void syncDailyActivityToCloud(user.uid, updated);
        void syncProfileToCloud(user.uid, streakPatch);
      }
    },
    [
      dailyActivity,
      profile.last_study_date,
      profile.longest_streak,
      profile.streak_count,
      user,
    ],
  );

  const persistProgress = useCallback(
    async (nextProgress: CollocationProgress) => {
      setProgressMap((prev) => ({
        ...prev,
        [nextProgress.collocation_id]: nextProgress,
      }));
      if (user) {
        void syncProgressToCloud(user.uid, nextProgress);
      }
    },
    [user],
  );

  const toggleBookmark = useCallback(
    async (collocationId: string) => {
      const prev = progressMap[collocationId] ?? createInitialProgress(collocationId);
      const next = { ...prev, bookmarked: !prev.bookmarked };
      await persistProgress(next);
      toast.success(
        next.bookmarked ? "Đã lưu vào sổ tay đánh dấu" : "Đã bỏ đánh dấu cụm từ",
      );
    },
    [progressMap, persistProgress],
  );

  const setMasteryStatus = useCallback(
    async (collocationId: string, status: MasteryStatus) => {
      const prev = progressMap[collocationId] ?? createInitialProgress(collocationId);
      const nowIso = new Date().toISOString();
      const next: CollocationProgress = {
        ...prev,
        status,
        leitner_box:
          status === "mastered"
            ? Math.max(4, prev.leitner_box)
            : status === "learning"
              ? Math.max(1, prev.leitner_box)
              : 1,
        last_reviewed_at: nowIso,
      };
      await persistProgress(next);
      if (status !== "unlearned") {
        await bumpDailyActivity({ phrases: 1 });
        void recordLearnedVocab(collocationId, "vocabulary");
      }
      toast.success(
        status === "mastered"
          ? "Tuyệt vời! Đã đánh dấu thành thạo cụm từ."
          : status === "learning"
            ? "Đã chuyển cụm từ sang trạng thái đang học."
            : "Đã đặt lại trạng thái chưa học.",
      );
    },
    [progressMap, bumpDailyActivity, persistProgress, recordLearnedVocab],
  );

  const recordFlashcardRating = useCallback(
    async (collocationId: string, rating: FlashcardRating) => {
      const next = applyFlashcardRating(progressMap[collocationId], collocationId, rating);
      await persistProgress(next);
      void recordLearnedVocab(collocationId, "flashcard");
      await bumpDailyActivity({
        phrases: 1,
        correct: rating === "easy" ? 1 : 0,
        attempts: 1,
      });
    },
    [progressMap, bumpDailyActivity, persistProgress, recordLearnedVocab],
  );

  const recordPracticeAnswer = useCallback(
    async (collocationId: string, isCorrect: boolean) => {
      const next = applyPracticeAnswer(
        progressMap[collocationId],
        collocationId,
        isCorrect,
      );
      await persistProgress(next);
      void recordLearnedVocab(collocationId, "practice");
      await bumpDailyActivity({
        phrases: 1,
        correct: isCorrect ? 1 : 0,
        attempts: 1,
      });
    },
    [progressMap, bumpDailyActivity, persistProgress, recordLearnedVocab],
  );

  const recordPracticeSession = useCallback(
    async (input: RecordSessionInput) => {
      const scorePercent =
        input.total_questions > 0
          ? Math.round((input.correct_answers / input.total_questions) * 100)
          : 0;
      const session: PracticeSession = {
        id: crypto.randomUUID(),
        mode: input.mode,
        topic: input.topic ?? null,
        total_questions: input.total_questions,
        correct_answers: input.correct_answers,
        score_percent: scorePercent,
        duration_seconds: input.duration_seconds ?? 0,
        completed_at: new Date().toISOString(),
      };
      setSessions((prev) => [session, ...prev].slice(0, 60));
      await bumpDailyActivity({ quizzes: 1 });
      if (user) {
        void syncSessionToCloud(user.uid, session);
      }
    },
    [bumpDailyActivity, user],
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      if (user) {
        void syncProfileToCloud(user.uid, patch);
      }
      toast.success("Đã lưu thay đổi mục tiêu học tập.");
    },
    [user],
  );

  const addCollocation = useCallback(
    async (input: NewCollocationInput) => {
      const item: Collocation = {
        id: `custom-${crypto.randomUUID().slice(0, 8)}`,
        user_id: user?.uid ?? null,
        ...input,
        is_custom: true,
      };
      await idbPutCustomCollocation(item);
      setCustomCollocations((prev) => [item, ...prev]);
      void recordLearnedVocab(item.id, "vocabulary");
      if (user) {
        void syncCustomCollocationToCloud(user.uid, item);
      }
      toast.success(`Đã thêm cụm từ "${item.expression}"`);
      return item;
    },
    [user, recordLearnedVocab],
  );

  const bulkImportCollocations = useCallback(
    async (items: NewCollocationInput[], mode: "skip" | "overwrite") => {
      const builtinSet = new Set(
        BUILTIN_COLLOCATIONS.map((c) => c.expression.trim().toLowerCase()),
      );
      const customByExpr = new Map(
        customCollocations.map((c) => [c.expression.trim().toLowerCase(), c]),
      );

      let added = 0;
      let overwritten = 0;
      let skipped = 0;
      const toPersist: Collocation[] = [];
      const nextMap = new Map(customCollocations.map((c) => [c.id, c]));

      for (const raw of items) {
        const key = raw.expression.trim().toLowerCase();
        if (!key) continue;

        if (builtinSet.has(key)) {
          skipped += 1;
          continue;
        }

        const existing = customByExpr.get(key);
        if (existing) {
          if (mode === "skip") {
            skipped += 1;
            continue;
          }
          const updated: Collocation = {
            ...existing,
            ...raw,
            id: existing.id,
            user_id: user?.uid ?? existing.user_id ?? null,
            is_custom: true,
          };
          nextMap.set(updated.id, updated);
          toPersist.push(updated);
          overwritten += 1;
        } else {
          const created: Collocation = {
            id: `custom-${crypto.randomUUID().slice(0, 8)}`,
            user_id: user?.uid ?? null,
            ...raw,
            is_custom: true,
          };
          nextMap.set(created.id, created);
          customByExpr.set(key, created);
          toPersist.push(created);
          added += 1;
        }
      }

      if (toPersist.length > 0) {
        await idbPutCustomCollocationsBulk(toPersist);
        setCustomCollocations(Array.from(nextMap.values()));
        for (const item of toPersist) {
          void recordLearnedVocab(item.id, "vocabulary");
        }
        if (user) {
          void syncCustomCollocationsBulkToCloud(user.uid, toPersist);
        }
      }

      return { added, overwritten, skipped };
    },
    [customCollocations, recordLearnedVocab, user],
  );

  const updateCollocation = useCallback(
    async (id: string, input: NewCollocationInput) => {
      const existing = customCollocations.find((c) => c.id === id);
      if (!existing) return false;
      const updated: Collocation = { ...existing, ...input };
      await idbPutCustomCollocation(updated);
      setCustomCollocations((prev) => prev.map((c) => (c.id === id ? updated : c)));
      if (user) {
        void syncCustomCollocationToCloud(user.uid, updated);
      }
      toast.success("Đã cập nhật cụm từ thành công.");
      return true;
    },
    [customCollocations, user],
  );

  const deleteCollocation = useCallback(
    async (id: string) => {
      await idbDeleteCustomCollocation(id);
      setCustomCollocations((prev) => prev.filter((c) => c.id !== id));
      if (user) {
        void deleteCustomCollocationFromCloud(user.uid, id);
      }
      toast.success("Đã xóa cụm từ khỏi sổ tay cá nhân.");
      return true;
    },
    [user],
  );

  const saveVocabToFlashcard = useCallback(
    async (vocab: ExamVocabItem) => {
      const expr = vocab.expression.trim();
      if (!expr) return { ok: false };

      const existing = collocations.find(
        (c) => c.expression.trim().toLowerCase() === expr.toLowerCase(),
      );

      let targetId = existing?.id;
      if (!targetId) {
        const matchedTopic =
          TOPICS.find((t) => t.id.toLowerCase() === (vocab.topic ?? "").toLowerCase())
            ?.id ?? "Advanced vocabulary";
        const example =
          vocab.example_sentence?.trim() ||
          `Students frequently encounter "${expr}" in THPT 2026 reading passages.`;
        const escaped = expr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const blank = new RegExp(escaped, "i").test(example)
          ? example.replace(new RegExp(escaped, "i"), "_____")
          : `${example} (_____)`;

        const created = await addCollocation({
          expression: expr,
          vietnamese_meaning:
            vocab.vietnamese_meaning.trim() || "Cụm từ học thuật THPT 2026",
          english_definition:
            vocab.english_definition?.trim() || "Academic expression from THPT 2026 exam",
          example_sentence: example,
          vietnamese_example:
            vocab.vietnamese_example?.trim() || vocab.vietnamese_meaning.trim(),
          example_blank: blank,
          synonyms: [],
          commonly_confused: [],
          difficulty: vocab.difficulty ?? "B2+",
          topic: matchedTopic,
          word_type: "Exam Collocation",
          level: vocab.difficulty === "C1+" ? 5 : vocab.difficulty === "C1" ? 3 : 2,
        });
        if (!created) return { ok: false };
        targetId = created.id;
      }

      const prev = progressMap[targetId] ?? createInitialProgress(targetId);
      const nowIso = new Date().toISOString();
      await persistProgress({
        ...prev,
        bookmarked: true,
        status: "learning",
        leitner_box: 1,
        next_review_at: nowIso,
        last_reviewed_at: nowIso,
      });
      void recordLearnedVocab(targetId, "exam_save");

      if (existing) {
        toast.success(`Đã đẩy "${expr}" vào hàng đợi ôn tập Flashcard (SRS)!`);
      }
      return { ok: true, collocationId: targetId };
    },
    [addCollocation, collocations, persistProgress, progressMap, recordLearnedVocab],
  );

  const signOut = useCallback(async () => {
    try {
      if (auth) await firebaseSignOut(auth);
    } catch {}
    toast.success("Đã đăng xuất. Bạn đang dùng Chế độ Khách (lưu cục bộ).");
  }, []);

  const value: LearningContextValue = {
    user,
    authReady,
    isCloudEnabled: isFirebaseConfigured,
    isLoadingCloud,
    theme,
    toggleTheme,
    profile,
    collocations,
    customCollocations,
    progressMap,
    sessions,
    dailyActivity,
    toggleBookmark,
    setMasteryStatus,
    recordFlashcardRating,
    recordPracticeAnswer,
    recordPracticeSession,
    updateProfile,
    addCollocation,
    bulkImportCollocations,
    updateCollocation,
    deleteCollocation,
    saveVocabToFlashcard,
    signOut,
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used inside LearningProvider");
  return ctx;
}
