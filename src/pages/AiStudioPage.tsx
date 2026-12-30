import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/overlays";
import { Label, Progress } from "@/components/ui/primitives";
import { DIFFICULTIES, TOPICS, type Difficulty, type TopicId } from "@/data/collocations";
import { generateExamWithAi } from "@/lib/ai-service";
import { loadUserExamsAsync, saveExamToLibrary } from "@/lib/exam-storage";
import {
  AI_ROLES,
  EXAM_PART_META,
  getExamQuestionCount,
  type AiRoleId,
  type Exam,
  type ExamPartType,
} from "@/types/exam";

const QUICK_CONTEXT_IDEAS = [
  "Trại hè công nghệ xanh cho học sinh THPT",
  "Tác động của AI đến kỹ năng tự học",
  "Đô thị thông minh và giao thông bền vững",
  "Khởi nghiệp sáng tạo của Gen Z Việt Nam",
  "Sức khỏe tinh thần học đường trước mùa thi",
];

type StudioMode = ExamPartType | "full_40";

const MODE_OPTIONS: Array<{
  id: StudioMode;
  title: string;
  countLabel: string;
  durationLabel: string;
  description: string;
  highlight?: boolean;
}> = [
  {
    id: "cloze_short",
    title: "Phần 1 · Điền từ ngắn",
    countLabel: "12 câu (2 bài)",
    durationLabel: "~15 phút",
    description: "Quảng cáo, thông báo & tờ rơi ứng dụng — kiểm tra collocation, từ loại, giới từ.",
  },
  {
    id: "arrangement",
    title: "Phần 2 · Sắp xếp logic",
    countLabel: "5 câu",
    durationLabel: "~10 phút",
    description: "Sắp xếp hội thoại ngắn/dài, lá thư trang trọng và đoạn văn học thuật.",
  },
  {
    id: "cloze_long",
    title: "Phần 3 · Điền câu / mệnh đề",
    countLabel: "5 câu",
    durationLabel: "~10 phút",
    description: "Hoàn thiện mạch văn với mệnh đề quan hệ, phân từ và câu chuyển ý.",
  },
  {
    id: "reading_comprehension",
    title: "Phần 4 · Đọc hiểu B2–C1",
    countLabel: "8 câu",
    durationLabel: "~12 phút",
    description: "Bài đọc học thuật kèm câu NOT mentioned, từ đồng/trái nghĩa, paraphrase, quy chiếu.",
  },
  {
    id: "full_40",
    title: "Sinh nguyên đề chuẩn THPT 2026",
    countLabel: "40 câu · 4 phần",
    durationLabel: "50 phút",
    description:
      "Đủ 12 điền từ ngắn + 5 sắp xếp + 5 điền mệnh đề + 18 đọc hiểu (8+10 câu), KHÔNG có phát âm/trọng âm.",
    highlight: true,
  },
];

export function AiStudioPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<AiRoleId>("tutor");
  const [topic, setTopic] = useState<TopicId>("Environment");
  const [customContext, setCustomContext] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("B2+");
  const [mode, setMode] = useState<StudioMode>("cloze_short");

  const [generating, setGenerating] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [generatedExam, setGeneratedExam] = useState<Exam | null>(null);
  const [recentAiExams, setRecentAiExams] = useState<Exam[]>([]);

  useEffect(() => {
    void loadUserExamsAsync().then((list) =>
      setRecentAiExams(list.filter((e) => e.source === "ai-studio")),
    );
  }, []);

  const selectedTopicInfo = useMemo(
    () => TOPICS.find((t) => t.id === topic),
    [topic],
  );

  async function handleGenerate() {
    setGenerating(true);
    setProgressPct(8);
    setProgressLabel("Đang lắp ghép System Prompt chuẩn cấu trúc THPT 2026...");
    setGeneratedExam(null);

    try {
      const exam = await generateExamWithAi(
        {
          role,
          topic,
          customContext,
          difficulty,
          mode,
        },
        (pct, label) => {
          setProgressPct(pct);
          setProgressLabel(label);
        },
      );

      const saved = await saveExamToLibrary(exam);
      setGeneratedExam(saved);
      const latest = await loadUserExamsAsync();
      setRecentAiExams(latest.filter((e) => e.source === "ai-studio"));
      toast.success(
        `Đã tạo xong "${saved.title}" (${getExamQuestionCount(saved)} câu) và lưu vào Kho đề!`,
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Không thể sinh đề lúc này. Vui lòng thử lại sau.",
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <section className="hero-gradient rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge className="bg-primary text-primary-foreground">
              AI Mini Studio · Chuẩn Bộ GD&ĐT 2026
            </Badge>
            <h1 className="mt-2 font-serif text-2xl font-bold text-foreground sm:text-3xl">
              Tự tạo câu hỏi & đề thi thử theo bối cảnh
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Không cần viết prompt phức tạp. Chỉ cần chọn 4 thiết lập bên dưới — hệ thống tự
              ghép System Prompt chuẩn 2026 (không có phát âm/trọng âm), kiểm chuẩn JSON và
              tặng kèm giải thích dẫn chứng + collocation lưu thẳng vào Flashcard.
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0 bg-card/85">
            <Link to="/exams">Mở Kho đề 2026</Link>
          </Button>
        </div>
      </section>

      {/* 4 Simple Selectors */}
      <div className="space-y-5">
        {/* Step 1: AI Role */}
        <section className="academic-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              1
            </span>
            <h2 className="font-serif text-lg font-bold text-foreground">
              Chọn vai trò AI & phong cách giải thích
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {AI_ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    active
                      ? "border-primary bg-lavender/55 ring-1 ring-primary"
                      : "border-border bg-background/60 hover:border-primary/40 hover:bg-muted/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{r.title}</span>
                      <Badge variant={active ? "default" : "secondary"} className="text-[11px]">
                        {r.badge}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {r.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2 & Step 3: Topic/Context + Difficulty */}
        <section className="academic-card grid gap-5 p-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                2
              </span>
              <h2 className="font-serif text-lg font-bold text-foreground">
                Bối cảnh & chủ đề
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Chọn từ 16 chủ đề THPTQG</Label>
                <Select value={topic} onValueChange={(v) => setTopic(v as TopicId)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TOPICS.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.labelVi} ({t.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="custom-context">Hoặc nhập bối cảnh tự do (tùy chọn)</Label>
                <Input
                  id="custom-context"
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  placeholder="vd: Hội thảo nghề nghiệp số cho học sinh lớp 12..."
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-muted-foreground">Gợi ý nhanh:</span>
              {QUICK_CONTEXT_IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setCustomContext(idea)}
                  className="rounded-lg border border-border bg-muted/45 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-lavender/50 hover:text-foreground"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-border/70 pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                3
              </span>
              <h2 className="font-serif text-lg font-bold text-foreground">Trình độ</h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTIES.map((d) => {
                const active = difficulty === d;
                const desc =
                  d === "B2"
                    ? "Nền tảng 7–8đ"
                    : d === "B2+"
                      ? "Chuẩn thi 8–8.5đ"
                      : d === "C1"
                        ? "Phân hóa 9đ"
                        : "Vận dụng 9.5–10đ";
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    <div className="font-serif text-base font-bold">{d}</div>
                    <div
                      className={`text-[11px] ${
                        active ? "text-primary-foreground/85" : "text-muted-foreground"
                      }`}
                    >
                      {desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Step 4: Exam Format */}
        <section className="academic-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              4
            </span>
            <h2 className="font-serif text-lg font-bold text-foreground">
              Chọn dạng bài chuẩn THPT 2026
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    opt.highlight ? "md:col-span-2 lg:col-span-2" : ""
                  } ${
                    active
                      ? "border-primary bg-lavender/60 ring-1 ring-primary"
                      : "border-border bg-background/60 hover:border-primary/40"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{opt.title}</span>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="secondary" className="text-[11px]">
                          {opt.countLabel}
                        </Badge>
                        <Badge variant="outline" className="text-[11px]">
                          {opt.durationLabel}
                        </Badge>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action bar */}
          <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Đang chọn: <strong>{selectedTopicInfo?.labelVi}</strong>
              {customContext.trim() ? ` · "${customContext.trim()}"` : ""} ·{" "}
              <strong>{difficulty}</strong> ·{" "}
              <strong>{MODE_OPTIONS.find((m) => m.id === mode)?.title}</strong>
            </p>
            <Button
              type="button"
              size="lg"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="gap-2"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Đang biên soạn...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  {mode === "full_40" ? "Sinh nguyên đề 40 câu" : "Tạo bộ câu hỏi ngay"}
                </>
              )}
            </Button>
          </div>

          {generating && (
            <div className="mt-4 space-y-2 rounded-xl border border-primary/25 bg-lavender/35 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-foreground">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-pulse text-primary" />
                  {progressLabel}
                </span>
                <span>{progressPct}%</span>
              </div>
              <Progress value={progressPct} className="h-2" />
            </div>
          )}
        </section>

        {/* Generated Result Card */}
        {generatedExam && (
          <section className="academic-card border-mint-foreground/30 bg-mint/35 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-mint-foreground" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-mint-foreground">
                    Đã kiểm chuẩn JSON & lưu vào Kho đề 2026
                  </p>
                  <h3 className="mt-0.5 font-serif text-xl font-bold text-foreground">
                    {generatedExam.title}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {getExamQuestionCount(generatedExam)} câu hỏi
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {generatedExam.durationMinutes} phút
                    </span>
                    <Badge variant="secondary">{generatedExam.difficulty}</Badge>
                    {generatedExam.sections.map((s) => (
                      <Badge key={s.id} variant="outline" className="text-[11px]">
                        {EXAM_PART_META[s.partType]?.shortTitle}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link to="/exams">Xem trong Kho đề</Link>
                </Button>
                <Button
                  className="gap-1.5"
                  onClick={() => navigate(`/exams/${generatedExam.id}`)}
                >
                  Làm bài ngay <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Recent AI-generated Exams */}
        {recentAiExams.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-foreground">
                Đề bạn đã tạo bằng AI Studio ({recentAiExams.length})
              </h2>
              <Link to="/exams" className="text-xs font-medium text-primary hover:underline">
                Quản lý tất cả trong Kho đề →
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {recentAiExams.slice(0, 4).map((ex) => (
                <div
                  key={ex.id}
                  className="academic-card flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className="bg-lavender text-lavender-foreground text-[11px]">
                        {ex.difficulty}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {getExamQuestionCount(ex)} câu · {ex.durationMinutes} phút
                      </span>
                    </div>
                    <h3 className="mt-1 truncate font-serif text-base font-bold text-foreground">
                      {ex.title}
                    </h3>
                  </div>
                  <Button asChild size="sm" className="shrink-0 gap-1">
                    <Link to={`/exams/${ex.id}`}>
                      <BookOpenCheck className="h-3.5 w-3.5" /> Làm bài
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
