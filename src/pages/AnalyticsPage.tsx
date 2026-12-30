import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  CircleCheck,
  Flame,
  NotebookPen,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { DIFFICULTIES, TOPICS } from "@/data/collocations";
import {
  aggregateFourPartAccuracy,
  loadAllSubmissionsListAsync,
  loadErrorNotebookAsync,
  type ErrorNotebookEntry,
} from "@/lib/exam-storage";
import {
  computeAchievements,
  formatDateKey,
  getAccuracyPercent,
} from "@/lib/srs";
import { EXAM_PART_META, type ExamPartType, type ExamSubmissionRecord } from "@/types/exam";

const SESSION_MODE_LABELS: Record<string, string> = {
  multiple_choice: "Trắc nghiệm",
  fill_blank: "Điền khuyết",
  synonym_matching: "Nối đồng nghĩa",
  vi_to_en: "Việt → Anh",
  contextual_meaning: "Ngữ cảnh",
  error_identification: "Tìm lỗi sai",
  exam_simulation: "Thi thử THPTQG",
  exam_2026: "Đề chuẩn THPT 2026",
  daily_mix: "Daily Mix 15 phút",
  synonym_sprint: "Synonym Sprint 60s",
  flashcards: "Flashcard",
  lesson: "Bài học lộ trình",
};

export function AnalyticsPage() {
  const { collocations, progressMap, sessions, dailyActivity, profile } =
    useLearning();
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const [examSubs, setExamSubs] = useState<ExamSubmissionRecord[]>([]);
  const [errorEntries, setErrorEntries] = useState<ErrorNotebookEntry[]>([]);

  useEffect(() => {
    void Promise.all([loadAllSubmissionsListAsync(), loadErrorNotebookAsync()]).then(
      ([subs, errs]) => {
        setExamSubs(subs);
        setErrorEntries(errs);
      },
    );
  }, []);

  const fourPartStats = useMemo(() => {
    const agg = aggregateFourPartAccuracy(examSubs);
    const parts: ExamPartType[] = [
      "cloze_short",
      "arrangement",
      "cloze_long",
      "reading_comprehension",
    ];
    return parts.map((p) => {
      const { correct, total } = agg[p];
      return {
        partType: p,
        name: EXAM_PART_META[p].compactLabel,
        fullTitle: EXAM_PART_META[p].shortTitle,
        correct,
        total,
        accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      };
    });
  }, [examSubs]);

  const summary = useMemo(() => {
    const entries = Object.values(progressMap);
    const learned = entries.filter(
      (p) => p.status === "learning" || p.status === "mastered",
    ).length;
    const mastered = entries.filter((p) => p.status === "mastered").length;
    const correct = entries.reduce((sum, p) => sum + p.correct_count, 0);
    const attempts =
      correct + entries.reduce((sum, p) => sum + p.incorrect_count, 0);
    return {
      learned,
      mastered,
      accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
      attempts,
    };
  }, [progressMap]);

  const chartData = useMemo(() => {
    const days = range === "7d" ? 7 : 30;
    const now = new Date();
    const rows: Array<{ label: string; phrases: number; quizzes: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = formatDateKey(d);
      const act = dailyActivity[key];
      rows.push({
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        phrases: act?.phrases_studied ?? 0,
        quizzes: act?.quizzes_completed ?? 0,
      });
    }
    return rows;
  }, [dailyActivity, range]);

  const topicStats = useMemo(
    () =>
      TOPICS.map((t) => {
        const items = collocations.filter((c) => c.topic === t.id);
        let correct = 0;
        let attempts = 0;
        let mastered = 0;
        for (const item of items) {
          const p = progressMap[item.id];
          if (p) {
            if (p.status === "mastered") mastered += 1;
            correct += p.correct_count;
            attempts += p.correct_count + p.incorrect_count;
          }
        }
        return {
          name: t.shortVi,
          accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
          attempts,
          mastered,
          totalItems: items.length,
        };
      }),
    [collocations, progressMap],
  );

  const difficultyStats = useMemo(
    () =>
      DIFFICULTIES.map((diff) => {
        const items = collocations.filter((c) => c.difficulty === diff);
        let correct = 0;
        let attempts = 0;
        let mastered = 0;
        for (const item of items) {
          const p = progressMap[item.id];
          if (p) {
            if (p.status === "mastered") mastered += 1;
            correct += p.correct_count;
            attempts += p.correct_count + p.incorrect_count;
          }
        }
        return {
          difficulty: diff,
          accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
          mastered,
          count: items.length,
        };
      }),
    [collocations, progressMap],
  );

  const topMistakes = useMemo(
    () =>
      collocations
        .filter((c) => (progressMap[c.id]?.incorrect_count ?? 0) > 0)
        .sort(
          (a, b) =>
            (progressMap[b.id]?.incorrect_count ?? 0) -
            (progressMap[a.id]?.incorrect_count ?? 0),
        )
        .slice(0, 6),
    [collocations, progressMap],
  );

  const achievements = useMemo(
    () => computeAchievements(progressMap, sessions, profile.streak_count),
    [profile.streak_count, progressMap, sessions],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">
          Phân tích tiến độ học tập
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Toàn cảnh mức độ thành thạo, độ chính xác theo từng chủ đề và các huy hiệu
          bạn đã mở khóa.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Đã học</span>
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold">{summary.learned}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            trên tổng {collocations.length} cụm từ
          </p>
        </div>

        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Đã thành thạo</span>
            <CircleCheck className="h-4 w-4 text-mint-foreground" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold">{summary.mastered}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {Math.round(
              (summary.mastered / Math.max(1, collocations.length)) * 100,
            )}
            % kho từ vựng
          </p>
        </div>

        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Chuỗi ngày học</span>
            <Flame className="h-4 w-4 text-blush-foreground" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold">
            {profile.streak_count} ngày
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Kỷ lục: {profile.longest_streak} ngày
          </p>
        </div>

        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Độ chính xác chung</span>
            <Target className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold">
            {summary.accuracy}%
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Qua {summary.attempts} lượt trả lời
          </p>
        </div>
      </div>

      <section className="academic-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold">
              Biểu đồ hoạt động học tập
            </h2>
            <p className="text-xs text-muted-foreground">
              Số lượt học cụm từ mỗi ngày
            </p>
          </div>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={range === "7d" ? "default" : "outline"}
              onClick={() => setRange("7d")}
            >
              7 ngày qua
            </Button>
            <Button
              size="sm"
              variant={range === "30d" ? "default" : "outline"}
              onClick={() => setRange("30d")}
            >
              30 ngày qua
            </Button>
          </div>
        </div>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-card)",
                }}
              />
              <Bar
                dataKey="phrases"
                name="Lượt học cụm từ"
                fill="var(--color-primary)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="academic-card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold">
                Độ chính xác theo 4 dạng bài THPT 2026
              </h2>
              <p className="text-xs text-muted-foreground">
                Tổng hợp từ {examSubs.length} lượt làm đề chuẩn THPT 2026 trong kho đề
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/exams">Luyện từng phần yếu</Link>
            </Button>
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fourPartStats}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, "Độ chính xác"]}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-card)",
                  }}
                />
                <Bar
                  dataKey="accuracy"
                  name="Độ chính xác"
                  fill="var(--color-primary)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {fourPartStats.map((part, idx) => (
              <Link
                key={part.partType}
                to="/exams"
                className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-xs transition-colors hover:border-primary/40 hover:bg-lavender/30"
              >
                <div>
                  <p className="font-semibold text-foreground">
                    Phần {idx + 1}: {part.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {part.total > 0
                      ? `Đúng ${part.correct}/${part.total} câu`
                      : "Chưa có dữ liệu làm đề"}
                  </p>
                </div>
                <Badge
                  variant={
                    part.total === 0
                      ? "outline"
                      : part.accuracy >= 80
                        ? "default"
                        : "secondary"
                  }
                >
                  {part.total > 0 ? `${part.accuracy}%` : "—"}
                </Badge>
              </Link>
            ))}
          </div>
        </section>

        <section className="academic-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center gap-2">
              <NotebookPen className="h-5 w-5 text-primary" />
              <h2 className="font-serif text-lg font-bold">Sổ tay lỗi sai</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Theo dõi chu kỳ ôn SRS 1 – 3 – 7 ngày cho các câu thi thử làm sai.
            </p>
            {(() => {
              const now = Date.now();
              const dueCount = errorEntries.filter(
                (e) => !e.mastered && new Date(e.nextReviewAt).getTime() <= now,
              ).length;
              const masteredCount = errorEntries.filter((e) => e.mastered).length;
              const pendingCount = errorEntries.length - masteredCount;
              return (
                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl bg-blush/50 px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-blush-foreground">
                      Đến hạn ôn lại
                    </span>
                    <span className="font-serif text-lg font-bold text-blush-foreground">
                      {dueCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-foreground">Đang theo dõi</span>
                    <span className="font-serif text-lg font-bold text-foreground">
                      {pendingCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-mint/50 px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-mint-foreground">Đã khắc phục</span>
                    <span className="font-serif text-lg font-bold text-mint-foreground">
                      {masteredCount}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>

          <Button asChild className="mt-4 w-full" variant="secondary">
            <Link to="/error-notebook">Mở Sổ tay lỗi sai</Link>
          </Button>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="academic-card p-5">
          <h2 className="font-serif text-lg font-bold">
            Độ chính xác & Thành thạo theo độ khó
          </h2>
          <div className="mt-4 space-y-4">
            {difficultyStats.map((d) => (
              <div key={d.difficulty} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    Mức {d.difficulty} ({d.mastered}/{d.count} thành thạo)
                  </span>
                  <span className="font-semibold text-primary">
                    Chính xác {d.accuracy}%
                  </span>
                </div>
                <Progress value={d.accuracy} className="h-2" />
              </div>
            ))}
          </div>
        </section>

        <section className="academic-card p-5">
          <h2 className="font-serif text-lg font-bold">Cụm từ hay nhầm nhất</h2>
          {topMistakes.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Chưa có lỗi sai nào được ghi nhận. Hãy làm bài luyện tập để hệ thống phát
              hiện điểm yếu giúp bạn nhé!
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {topMistakes.map((item) => {
                const prog = progressMap[item.id];
                const acc = getAccuracyPercent(prog);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-blush/40 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-serif text-sm font-bold text-foreground">
                        {item.expression}
                      </p>
                      <p className="text-muted-foreground">
                        {item.vietnamese_meaning}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-blush text-blush-foreground">
                        Sai {prog?.incorrect_count ?? 0} lần
                      </Badge>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Đúng {acc ?? 0}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="academic-card p-5">
        <h2 className="font-serif text-lg font-bold">
          Tiến độ theo 16 chủ đề THPTQG
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topicStats.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-border/70 bg-muted/30 p-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">{t.name}</span>
                <span className="font-semibold text-primary">
                  {t.attempts > 0 ? `${t.accuracy}%` : "—"}
                </span>
              </div>
              <Progress value={t.accuracy} className="mt-2 h-1.5" />
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Thành thạo {t.mastered}/{t.totalItems} cụm · {t.attempts} lượt luyện
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="academic-card p-5">
          <h2 className="font-serif text-lg font-bold">
            Lịch sử điểm bài luyện tập & Thi thử
          </h2>
          {sessions.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Chưa có bài luyện tập nào hoàn thành. Hãy thử ngay chế độ Thi thử THPTQG
              20 câu!
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {sessions.slice(0, 8).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-border/60 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {SESSION_MODE_LABELS[s.mode] ?? s.mode}
                    </p>
                    <p className="text-muted-foreground">
                      {new Date(s.completed_at).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      className={
                        s.score_percent >= 80
                          ? "bg-mint text-mint-foreground"
                          : "bg-lavender text-lavender-foreground"
                      }
                    >
                      {s.correct_answers}/{s.total_questions} ({s.score_percent}%)
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="academic-card p-5">
          <h2 className="font-serif text-lg font-bold">Huy hiệu thành tích</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {achievements.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-2xl border p-3.5 transition-all ${
                  badge.unlocked
                    ? "border-primary/40 bg-lavender/60"
                    : "border-border bg-muted/30 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`h-5 w-5 ${
                      badge.unlocked ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <Badge
                    variant={badge.unlocked ? "default" : "outline"}
                    className="text-[11px]"
                  >
                    {badge.unlocked ? "Đã mở khóa" : badge.progressText}
                  </Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground">
                  {badge.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {badge.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
