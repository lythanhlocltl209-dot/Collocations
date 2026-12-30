import type { Collocation } from "@/data/collocations";

export type MasteryStatus = "unlearned" | "learning" | "mastered";
export type FlashcardRating = "unknown" | "difficult" | "easy";

export interface CollocationProgress {
  collocation_id: string;
  bookmarked: boolean;
  status: MasteryStatus;
  leitner_box: number;
  next_review_at: string | null;
  correct_count: number;
  incorrect_count: number;
  last_reviewed_at: string | null;
}

export interface PracticeSession {
  id: string;
  mode: string;
  topic: string | null;
  total_questions: number;
  correct_answers: number;
  score_percent: number;
  duration_seconds: number;
  completed_at: string;
}

export interface DailyActivity {
  activity_date: string;
  phrases_studied: number;
  quizzes_completed: number;
  correct_count: number;
  total_attempts: number;
}

export interface UserProfile {
  display_name: string;
  daily_goal: number;
  streak_count: number;
  longest_streak: number;
  last_study_date: string | null;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}

export const LEITNER_INTERVAL_DAYS: Record<number, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export function createInitialProgress(collocationId: string): CollocationProgress {
  return {
    collocation_id: collocationId,
    bookmarked: false,
    status: "unlearned",
    leitner_box: 1,
    next_review_at: null,
    correct_count: 0,
    incorrect_count: 0,
    last_reviewed_at: null,
  };
}

function addDaysIso(base: Date, days: number): string {
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function applyFlashcardRating(
  existing: CollocationProgress | undefined,
  collocationId: string,
  rating: FlashcardRating,
  now = new Date(),
): CollocationProgress {
  const prev = existing ?? createInitialProgress(collocationId);
  let box = prev.leitner_box;
  let correct = prev.correct_count;
  let incorrect = prev.incorrect_count;
  let intervalDays = 1;

  if (rating === "easy") {
    box = Math.min(5, prev.leitner_box + 1);
    correct += 1;
    intervalDays = LEITNER_INTERVAL_DAYS[box] ?? 30;
  } else if (rating === "difficult") {
    box = Math.max(1, prev.leitner_box - 1);
    incorrect += 1;
    intervalDays = 1;
  } else {
    box = 1;
    incorrect += 1;
    intervalDays = 0;
  }

  const status: MasteryStatus = box >= 4 ? "mastered" : "learning";
  return {
    ...prev,
    status,
    leitner_box: box,
    correct_count: correct,
    incorrect_count: incorrect,
    last_reviewed_at: now.toISOString(),
    next_review_at: intervalDays === 0 ? now.toISOString() : addDaysIso(now, intervalDays),
  };
}

export function applyPracticeAnswer(
  existing: CollocationProgress | undefined,
  collocationId: string,
  isCorrect: boolean,
  now = new Date(),
): CollocationProgress {
  return applyFlashcardRating(existing, collocationId, isCorrect ? "easy" : "difficult", now);
}

export function getAccuracyPercent(progress?: CollocationProgress): number | null {
  if (!progress) return null;
  const total = progress.correct_count + progress.incorrect_count;
  return total === 0 ? null : Math.round((progress.correct_count / total) * 100);
}

export function isDueForReview(progress?: CollocationProgress, now = new Date()): boolean {
  if (!progress || !progress.next_review_at) return false;
  return new Date(progress.next_review_at).getTime() <= now.getTime();
}

export function getWeaknessPriority(progress?: CollocationProgress, now = new Date()): number {
  if (!progress) return 0;
  const total = progress.correct_count + progress.incorrect_count;
  if (total === 0 && progress.status === "unlearned") return 0;
  const ratio = total > 0 ? progress.correct_count / total : 0.5;
  const mistakeWeight = progress.incorrect_count * 18;
  const accuracyPenalty = Math.round((1 - ratio) * 40);
  const boxWeight = (6 - progress.leitner_box) * 6;
  const dueBonus = isDueForReview(progress, now) ? 25 : 0;
  return mistakeWeight + accuracyPenalty + boxWeight + dueBonus;
}

export function getWeakCollocations(
  collocations: Collocation[],
  progressMap: Record<string, CollocationProgress>,
  now = new Date(),
): Collocation[] {
  return collocations
    .filter((item) => {
      const p = progressMap[item.id];
      if (!p) return false;
      const acc = getAccuracyPercent(p);
      return p.incorrect_count > 0 || (acc !== null && acc < 75) || isDueForReview(p, now);
    })
    .sort(
      (a, b) =>
        getWeaknessPriority(progressMap[b.id], now) -
        getWeaknessPriority(progressMap[a.id], now),
    );
}

export function formatDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export function computeNextStreak(
  currentStreak: number,
  longestStreak: number,
  lastStudyDate: string | null,
  todayKey: string,
) {
  if (lastStudyDate === todayKey) {
    const next = Math.max(1, currentStreak);
    return {
      streak_count: next,
      longest_streak: Math.max(longestStreak, next),
      last_study_date: todayKey,
    };
  }
  if (lastStudyDate) {
    const prev = new Date(`${lastStudyDate}T00:00:00`);
    const curr = new Date(`${todayKey}T00:00:00`);
    if (Math.round((curr.getTime() - prev.getTime()) / 86_400_000) === 1) {
      const next = currentStreak + 1;
      return {
        streak_count: next,
        longest_streak: Math.max(longestStreak, next),
        last_study_date: todayKey,
      };
    }
  }
  return {
    streak_count: 1,
    longest_streak: Math.max(longestStreak, 1),
    last_study_date: todayKey,
  };
}

export function scoreOnTenScale(correct: number, total: number): number {
  return total <= 0 ? 0 : Math.round((correct / total) * 100) / 10;
}

export function computeAchievements(
  progressMap: Record<string, CollocationProgress>,
  sessions: PracticeSession[],
  streakCount: number,
): AchievementBadge[] {
  const values = Object.values(progressMap);
  const learned = values.filter((p) => p.status === "learning" || p.status === "mastered").length;
  const mastered = values.filter((p) => p.status === "mastered").length;
  const bookmarked = values.filter((p) => p.bookmarked).length;
  const exams = sessions.filter((s) => s.mode === "exam_simulation");
  const bestExamPercent = exams.reduce((max, s) => Math.max(max, s.score_percent), 0);

  return [
    {
      id: "first-steps",
      title: "Khởi động học thuật",
      description: "Học ít nhất 10 cụm từ đầu tiên",
      unlocked: learned >= 10,
      progressText: `${Math.min(learned, 10)}/10`,
    },
    {
      id: "streak-7",
      title: "Kỷ luật 7 ngày",
      description: "Duy trì chuỗi học liên tiếp 7 ngày",
      unlocked: streakCount >= 7,
      progressText: `${Math.min(streakCount, 7)}/7 ngày`,
    },
    {
      id: "master-50",
      title: "Chuyên gia B2+",
      description: "Thành thạo từ 50 cụm từ trở lên",
      unlocked: mastered >= 50,
      progressText: `${Math.min(mastered, 50)}/50`,
    },
    {
      id: "master-150",
      title: "Bậc thầy C1",
      description: "Thành thạo từ 150 cụm từ trở lên",
      unlocked: mastered >= 150,
      progressText: `${Math.min(mastered, 150)}/150`,
    },
    {
      id: "exam-ace",
      title: "Sĩ tử 8+ THPTQG",
      description: "Đạt từ 80% trở lên trong bài Thi thử 20 câu",
      unlocked: bestExamPercent >= 80,
      progressText: exams.length ? `Cao nhất ${bestExamPercent}%` : "Chưa thi",
    },
    {
      id: "curator",
      title: "Sổ tay vàng",
      description: "Đánh dấu ít nhất 10 cụm từ quan trọng",
      unlocked: bookmarked >= 10,
      progressText: `${Math.min(bookmarked, 10)}/10`,
    },
  ];
}
