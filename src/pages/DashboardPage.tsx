import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Clock,
  FileCheck2,
  Flame,
  NotebookPen,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { TOPIC_LABELS } from "@/data/collocations";
import { loadErrorNotebookAsync } from "@/lib/exam-storage";
import { loadSettings } from "@/lib/settings";
import { formatDateKey, getWeakCollocations, isDueForReview, scoreOnTenScale } from "@/lib/srs";

const WEEKDAY_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export function DashboardPage() {
  const {
    profile,
    collocations,
    progressMap,
    dailyActivity,
    toggleBookmark,
    user,
    sessions,
  } = useLearning();

  const [dueErrorCount, setDueErrorCount] = useState(0);
  const sprintBest = useMemo(() => loadSettings().synonymSprintBest, []);

  useEffect(() => {
    void loadErrorNotebookAsync().then((list) => {
      const now = Date.now();
      setDueErrorCount(
        list.filter((e) => !e.mastered && new Date(e.nextReviewAt).getTime() <= now)
          .length,
      );
    });
  }, []);

  const dueFlashCount = useMemo(
    () => collocations.filter((c) => isDueForReview(progressMap[c.id])).length,
    [collocations, progressMap],
  );

  const examScores = sessions
    .filter((s) => s.mode === "exam_simulation" || s.mode === "exam_2026")
    .map((s) => scoreOnTenScale(s.correct_answers, s.total_questions));
  const bestExamScore = examScores.length > 0 ? Math.max(...examScores) : null;

  const todayKey = formatDateKey();
  const studiedToday = dailyActivity[todayKey]?.phrases_studied ?? 0;
  const dailyGoal = Math.max(1, profile.daily_goal);
  const masteredCount = collocations.filter(
    (c) => progressMap[c.id]?.status === "mastered",
  ).length;

  const last7Days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          label: WEEKDAY_LABELS[d.getDay()] ?? "",
          value: dailyActivity[formatDateKey(d)]?.phrases_studied ?? 0,
        };
      }),
    [dailyActivity],
  );

  const maxChartValue = Math.max(dailyGoal, ...last7Days.map((d) => d.value));

  const featuredCollocation = useMemo(() => {
    if (collocations.length === 0) return undefined;
    const numericDate = Number(todayKey.replaceAll("-", ""));
    return collocations[numericDate % collocations.length];
  }, [collocations, todayKey]);

  const weakItems = useMemo(
    () => getWeakCollocations(collocations, progressMap).slice(0, 5),
    [collocations, progressMap],
  );

  return (
    <div className="space-y-6">
      <section
        className="rounded-2xl p-5 sm:p-8"
        style={{ background: "var(--gradient-lavender)" }}
      >
        <p className="text-sm font-medium text-lavender-foreground">
          Chào mừng trở lại 👋
        </p>
        <h1 className="mt-1 text-3xl font-bold text-foreground sm:text-4xl">
          Xin chào, {profile.display_name || (user ? "bạn" : "Khách")}!
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Ôn thi Tiếng Anh Tốt nghiệp THPT 2026 thuần chuẩn 40 câu / 50 phút cùng 305+
          collocation B2–C1 mỗi ngày.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Button asChild className="h-11 sm:h-9">
            <Link to="/daily-mix">Bắt đầu Daily Mix 15p</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 sm:h-9">
            <Link to="/exams">Kho đề THPT 2026</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 sm:h-9">
            <Link to="/flashcards">Học Flashcard</Link>
          </Button>
        </div>
      </section>

      {/* Daily Mix 15m + Error Notebook + Synonym Sprint Quick Strip */}
      <section className="grid gap-3 md:grid-cols-3">
        <Link
          to="/daily-mix"
          className="academic-card flex items-center justify-between gap-3 border-primary/40 p-4 transition-all hover:border-primary"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-foreground">
                Daily Mix 15 phút
              </p>
              <p className="text-xs text-muted-foreground">
                10 thẻ ({dueFlashCount} đến hạn) + 5 lỗi sai + 1 bài đọc
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
        </Link>

        <Link
          to="/error-notebook"
          className="academic-card flex items-center justify-between gap-3 p-4 transition-all hover:border-primary/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blush text-blush-foreground">
              <NotebookPen className="h-5 w-5" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-foreground">
                Sổ tay lỗi sai
              </p>
              <p className="text-xs text-muted-foreground">
                {dueErrorCount > 0
                  ? `${dueErrorCount} câu đến hạn ôn (1–3–7 ngày)`
                  : "Chưa có câu đến hạn hôm nay"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/synonym-sprint"
          className="academic-card flex items-center justify-between gap-3 p-4 transition-all hover:border-primary/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-gold-foreground">
              <Zap className="h-5 w-5" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-foreground">
                Synonym Sprint 60s
              </p>
              <p className="text-xs text-muted-foreground">
                Kỷ lục: {sprintBest} điểm · Tránh bẫy đồng nghĩa
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>
      </section>

      <Link
        to="/exams"
        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-primary/40 bg-card p-4 shadow-sm transition-colors hover:border-primary sm:p-5"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lavender text-primary">
          <FileCheck2 className="h-6 w-6" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold uppercase tracking-wide text-primary">
            Trọng tâm: Tốt nghiệp THPT 2026+
          </span>
          <span className="block font-serif text-lg font-bold text-foreground">
            Làm đề thi thử 40 câu / 50 phút
          </span>
          <span className="block text-sm text-muted-foreground">
            4 phần chuẩn Bộ GD&ĐT (không có phát âm/trọng âm)
            {bestExamScore === null
              ? " · Chưa làm đề nào"
              : ` · Điểm cao nhất: ${bestExamScore.toFixed(1)}/10`}
          </span>
        </span>
        <Trophy className="h-5 w-5 shrink-0 text-primary" />
      </Link>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Target className="h-4 w-4" /> Mục tiêu hôm nay
          </div>
          <p className="mt-2 text-2xl font-bold">
            {studiedToday} / {dailyGoal} cụm từ
          </p>
          <Progress
            className="mt-3"
            value={Math.min(100, (studiedToday / dailyGoal) * 100)}
          />
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Flame className="h-4 w-4" /> Chuỗi ngày học
          </div>
          <p className="mt-2 text-2xl font-bold">{profile.streak_count} ngày</p>
          <p className="text-xs text-muted-foreground">
            Kỷ lục: {profile.longest_streak} ngày
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4" /> Đã thuộc
          </div>
          <p className="mt-2 text-2xl font-bold">
            {masteredCount} / {collocations.length}
          </p>
          <Progress
            className="mt-3"
            value={collocations.length ? (masteredCount / collocations.length) * 100 : 0}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Hoạt động 7 ngày qua</h2>
          <div className="mt-4 flex h-40 items-end gap-2">
            {last7Days.map((day, idx) => (
              <div key={idx} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs text-muted-foreground">{day.value}</span>
                <div
                  className="w-full rounded-t-md bg-primary/80"
                  style={{
                    height: `${(day.value / maxChartValue) * 100}%`,
                    minHeight: 4,
                  }}
                />
                <span className="text-xs text-muted-foreground">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {featuredCollocation && (
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-primary">
                  Cụm từ nổi bật hôm nay
                </p>
                <h2 className="mt-1 text-2xl font-bold">
                  {featuredCollocation.expression}
                </h2>
              </div>
              <div className="flex shrink-0 gap-1">
                <SpeakButton
                  id={featuredCollocation.id}
                  kind="expr"
                  text={featuredCollocation.expression}
                  ariaLabel={`Phát âm ${featuredCollocation.expression}`}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Đánh dấu"
                  onClick={() => void toggleBookmark(featuredCollocation.id)}
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      progressMap[featuredCollocation.id]?.bookmarked
                        ? "fill-primary text-primary"
                        : ""
                    }`}
                  />
                </Button>
              </div>
            </div>
            <p className="mt-2 font-medium">{featuredCollocation.vietnamese_meaning}</p>
            <p className="text-sm text-muted-foreground">
              {featuredCollocation.english_definition}
            </p>
            <p className="mt-3 italic">"{featuredCollocation.example_sentence}"</p>
            <p className="text-sm text-muted-foreground">
              {featuredCollocation.vietnamese_example}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="secondary">{featuredCollocation.difficulty}</Badge>
              <Badge variant="outline">{TOPIC_LABELS[featuredCollocation.topic]}</Badge>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Từ cần ôn lại</h2>
          <Link to="/review" className="text-sm font-medium text-primary">
            Xem tất cả
          </Link>
        </div>
        {weakItems.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Chưa có từ yếu nào — hãy luyện tập để hệ thống gợi ý nhé!
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {weakItems.map((item) => (
              <li key={item.id} className="py-2">
                <span className="font-medium">{item.expression}</span>
                <span className="ml-2 text-sm text-muted-foreground">
                  {item.vietnamese_meaning}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
