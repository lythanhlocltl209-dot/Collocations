import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import {
  BUILTIN_COLLOCATIONS,
  type Collocation,
  type Difficulty,
  type TopicId,
} from "@/data/collocations";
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
import { supabase } from "@/lib/supabase";

const GUEST_STORAGE_KEY = "collocation_master_guest_v1";
const THEME_STORAGE_KEY = "collocation_master_theme";

export const DEFAULT_PROFILE: UserProfile = {
  display_name: "Bạn học",
  daily_goal: 15,
  streak_count: 0,
  longest_streak: 0,
  last_study_date: null,
};

interface GuestStore {
  profile: UserProfile;
  customCollocations: Collocation[];
  progressMap: Record<string, CollocationProgress>;
  sessions: PracticeSession[];
  dailyActivity: Record<string, DailyActivity>;
}

function createEmptyGuestStore(): GuestStore {
  return {
    profile: DEFAULT_PROFILE,
    customCollocations: [],
    progressMap: {},
    sessions: [],
    dailyActivity: {},
  };
}

function loadGuestStore(): GuestStore {
  if (typeof window === "undefined") return createEmptyGuestStore();
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createEmptyGuestStore();
    const parsed = JSON.parse(raw);
    return {
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
      customCollocations: Array.isArray(parsed.customCollocations)
        ? parsed.customCollocations
        : [],
      progressMap: parsed.progressMap ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      dailyActivity: parsed.dailyActivity ?? {},
    };
  } catch {
    return createEmptyGuestStore();
  }
}

function saveGuestStore(store: GuestStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(store));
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
  isLoadingCloud: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  profile: UserProfile;
  collocations: Collocation[];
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
  updateCollocation: (id: string, input: NewCollocationInput) => Promise<boolean>;
  deleteCollocation: (id: string) => Promise<boolean>;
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

  const loadCloudData = useCallback(async (userId: string) => {
    setIsLoadingCloud(true);
    try {
      const [profileRes, colRes, progRes, sessRes, actRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase
          .from("collocations")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase.from("user_collocation_progress").select("*").eq("user_id", userId),
        supabase
          .from("practice_sessions")
          .select("*")
          .eq("user_id", userId)
          .order("completed_at", { ascending: false })
          .limit(60),
        supabase
          .from("daily_activity")
          .select("*")
          .eq("user_id", userId)
          .order("activity_date", { ascending: false })
          .limit(45),
      ]);

      if (profileRes.data) {
        setProfile({
          display_name: profileRes.data.display_name,
          daily_goal: profileRes.data.daily_goal,
          streak_count: profileRes.data.streak_count,
          longest_streak: profileRes.data.longest_streak,
          last_study_date: profileRes.data.last_study_date,
        });
      } else {
        setProfile(DEFAULT_PROFILE);
      }

      const custom: Collocation[] = (colRes.data ?? []).map((row: any) => ({
        id: row.id,
        user_id: row.user_id,
        expression: row.expression,
        vietnamese_meaning: row.vietnamese_meaning,
        english_definition: row.english_definition,
        example_sentence: row.example_sentence,
        vietnamese_example: row.vietnamese_example,
        example_blank: row.example_blank,
        synonyms: row.synonyms ?? [],
        commonly_confused: row.commonly_confused ?? [],
        difficulty: row.difficulty,
        topic: row.topic,
        word_type: row.word_type,
        level: row.level,
        is_custom: true,
      }));
      setCustomCollocations(custom);

      const pMap: Record<string, CollocationProgress> = {};
      for (const row of progRes.data ?? []) {
        pMap[row.collocation_id] = {
          collocation_id: row.collocation_id,
          bookmarked: row.bookmarked,
          status: row.status,
          leitner_box: row.leitner_box,
          next_review_at: row.next_review_at,
          correct_count: row.correct_count,
          incorrect_count: row.incorrect_count,
          last_reviewed_at: row.last_reviewed_at,
        };
      }
      setProgressMap(pMap);

      setSessions(
        (sessRes.data ?? []).map((row: any) => ({
          id: row.id,
          mode: row.mode,
          topic: row.topic,
          total_questions: row.total_questions,
          correct_answers: row.correct_answers,
          score_percent: row.score_percent,
          duration_seconds: row.duration_seconds,
          completed_at: row.completed_at,
        })),
      );

      const actMap: Record<string, DailyActivity> = {};
      for (const row of actRes.data ?? []) {
        actMap[row.activity_date] = {
          activity_date: row.activity_date,
          phrases_studied: row.phrases_studied,
          quizzes_completed: row.quizzes_completed,
          correct_count: row.correct_count,
          total_attempts: row.total_attempts,
        };
      }
      setDailyActivity(actMap);
    } catch {
      toast.error(
        "Không thể tải dữ liệu đám mây lúc này. Đang hiển thị bộ từ vựng chuẩn.",
      );
    } finally {
      setIsLoadingCloud(false);
    }
  }, []);

  const hydrateGuest = useCallback(() => {
    const store = loadGuestStore();
    setProfile(store.profile);
    setCustomCollocations(store.customCollocations);
    setProgressMap(store.progressMap);
    setSessions(store.sessions);
    setDailyActivity(store.dailyActivity);
  }, []);

  useEffect(() => {
    let active = true;
    // Initialize guest store immediately so first paint has stored data without flash
    hydrateGuest();

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        const nextUser = data?.user ?? null;
        setUser(nextUser);
        setAuthReady(true);
        if (nextUser) void loadCloudData(nextUser.id);
        else hydrateGuest();
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setAuthReady(true);
        hydrateGuest();
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") {
        return;
      }
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) void loadCloudData(nextUser.id);
      else hydrateGuest();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [hydrateGuest, loadCloudData]);

  useEffect(() => {
    if (!authReady || user) return;
    saveGuestStore({
      profile,
      customCollocations,
      progressMap,
      sessions,
      dailyActivity,
    });
  }, [authReady, user, profile, customCollocations, progressMap, sessions, dailyActivity]);

  const collocations = useMemo(
    () => [...customCollocations, ...BUILTIN_COLLOCATIONS],
    [customCollocations],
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
        try {
          await Promise.all([
            supabase
              .from("daily_activity")
              .upsert(
                { user_id: user.id, ...updated },
                { onConflict: "user_id,activity_date" },
              ),
            supabase
              .from("profiles")
              .update({ ...streakPatch, updated_at: new Date().toISOString() })
              .eq("id", user.id),
          ]);
        } catch {}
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
        try {
          await supabase.from("user_collocation_progress").upsert(
            {
              user_id: user.id,
              collocation_id: nextProgress.collocation_id,
              bookmarked: nextProgress.bookmarked,
              status: nextProgress.status,
              leitner_box: nextProgress.leitner_box,
              next_review_at: nextProgress.next_review_at,
              correct_count: nextProgress.correct_count,
              incorrect_count: nextProgress.incorrect_count,
              last_reviewed_at: nextProgress.last_reviewed_at,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,collocation_id" },
          );
        } catch {}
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
      if (status !== "unlearned") await bumpDailyActivity({ phrases: 1 });
      toast.success(
        status === "mastered"
          ? "Tuyệt vời! Đã đánh dấu thành thạo cụm từ."
          : status === "learning"
            ? "Đã chuyển cụm từ sang trạng thái đang học."
            : "Đã đặt lại trạng thái chưa học.",
      );
    },
    [progressMap, bumpDailyActivity, persistProgress],
  );

  const recordFlashcardRating = useCallback(
    async (collocationId: string, rating: FlashcardRating) => {
      const next = applyFlashcardRating(progressMap[collocationId], collocationId, rating);
      await persistProgress(next);
      await bumpDailyActivity({
        phrases: 1,
        correct: rating === "easy" ? 1 : 0,
        attempts: 1,
      });
    },
    [progressMap, bumpDailyActivity, persistProgress],
  );

  const recordPracticeAnswer = useCallback(
    async (collocationId: string, isCorrect: boolean) => {
      const next = applyPracticeAnswer(
        progressMap[collocationId],
        collocationId,
        isCorrect,
      );
      await persistProgress(next);
      await bumpDailyActivity({
        phrases: 1,
        correct: isCorrect ? 1 : 0,
        attempts: 1,
      });
    },
    [progressMap, bumpDailyActivity, persistProgress],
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
        try {
          await supabase.from("practice_sessions").insert({
            user_id: user.id,
            mode: session.mode,
            topic: session.topic,
            total_questions: session.total_questions,
            correct_answers: session.correct_answers,
            score_percent: session.score_percent,
            duration_seconds: session.duration_seconds,
            completed_at: session.completed_at,
          });
        } catch {}
      }
    },
    [bumpDailyActivity, user],
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({ ...patch, updated_at: new Date().toISOString() })
          .eq("id", user.id);
        if (error) {
          toast.error("Không thể cập nhật hồ sơ lên đám mây.");
          return;
        }
      }
      toast.success("Đã lưu thay đổi mục tiêu học tập.");
    },
    [user],
  );

  const addCollocation = useCallback(
    async (input: NewCollocationInput) => {
      const item: Collocation = {
        id: `custom-${crypto.randomUUID().slice(0, 8)}`,
        user_id: user?.id ?? null,
        ...input,
        is_custom: true,
      };
      if (user) {
        const { error } = await supabase.from("collocations").insert({
          id: item.id,
          user_id: user.id,
          expression: item.expression,
          vietnamese_meaning: item.vietnamese_meaning,
          english_definition: item.english_definition,
          example_sentence: item.example_sentence,
          vietnamese_example: item.vietnamese_example,
          example_blank: item.example_blank,
          synonyms: item.synonyms,
          commonly_confused: item.commonly_confused,
          difficulty: item.difficulty,
          topic: item.topic,
          word_type: item.word_type,
          level: item.level,
        });
        if (error) {
          toast.error("Không thể thêm cụm từ vào đám mây.");
          return null;
        }
      }
      setCustomCollocations((prev) => [item, ...prev]);
      toast.success(`Đã thêm cụm từ "${item.expression}"`);
      return item;
    },
    [user],
  );

  const updateCollocation = useCallback(
    async (id: string, input: NewCollocationInput) => {
      if (user) {
        const { error } = await supabase
          .from("collocations")
          .update({ ...input, updated_at: new Date().toISOString() })
          .eq("id", id)
          .eq("user_id", user.id);
        if (error) {
          toast.error("Không thể cập nhật cụm từ.");
          return false;
        }
      }
      setCustomCollocations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...input } : c)),
      );
      toast.success("Đã cập nhật cụm từ thành công.");
      return true;
    },
    [user],
  );

  const deleteCollocation = useCallback(
    async (id: string) => {
      if (user) {
        const { error } = await supabase
          .from("collocations")
          .delete()
          .eq("id", id)
          .eq("user_id", user.id);
        if (error) {
          toast.error("Không thể xóa cụm từ.");
          return false;
        }
      }
      setCustomCollocations((prev) => prev.filter((c) => c.id !== id));
      toast.success("Đã xóa cụm từ khỏi sổ tay cá nhân.");
      return true;
    },
    [user],
  );

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    toast.success("Đã đăng xuất. Bạn đang dùng Chế độ Khách.");
  }, []);

  const value: LearningContextValue = {
    user,
    authReady,
    isLoadingCloud,
    theme,
    toggleTheme,
    profile,
    collocations,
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
    updateCollocation,
    deleteCollocation,
    signOut,
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used inside LearningProvider");
  return ctx;
}
