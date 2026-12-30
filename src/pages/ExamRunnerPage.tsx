import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  Flag,
  HelpCircle,
  Layers,
  Loader2,
  NotebookPen,
  Pause,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { SpeakButton } from "@/components/SpeakButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/overlays";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { solveMissingExamQuestions } from "@/lib/ai-service";
import {
  clearExamDraft,
  getExamByIdAsync,
  getExamDraftAsync,
  getExamSubmissionsAsync,
  recordWrongExamQuestions,
  saveExamDraft,
  saveExamSubmission,
  saveExamToLibrary,
} from "@/lib/exam-storage";
import {
  buildThreePointExplanation,
  computeExamScore,
  EXAM_PART_META,
  flattenExamQuestions,
  OPTION_LABELS,
  sliceExamByTarget,
  type Exam,
  type ExamSubmissionRecord,
  type ExamVocabItem,
} from "@/types/exam";

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function PassageRenderer({
  content,
  activeQuestionNumber,
  evidenceQuote,
  isReview,
  onJumpToNumber,
}: {
  content: string;
  activeQuestionNumber: number;
  evidenceQuote?: string;
  isReview: boolean;
  onJumpToNumber: (num: number) => void;
}) {
  const paragraphs = content.split(/\n+/).filter((p) => p.trim().length > 0);

  function renderTextWithHighlights(paragraph: string) {
    const tokenRegex = /(\(\d+\)\s*_{2,}|\(\d+\)|\[(?:I|II|III|IV)\])/g;
    const parts = paragraph.split(tokenRegex);

    return parts.map((segment, idx) => {
      const blankMatch = segment.match(/^\((\d+)\)/);
      if (blankMatch) {
        const num = Number(blankMatch[1]);
        const isCurrent = num === activeQuestionNumber;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onJumpToNumber(num)}
            className={`mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold transition-colors ${
              isCurrent
                ? "bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/30"
                : "bg-lavender text-lavender-foreground hover:bg-primary/20"
            }`}
          >
            {segment}
          </button>
        );
      }

      if (/^\[(?:I|II|III|IV)\]$/.test(segment)) {
        return (
          <span
            key={idx}
            className="mx-0.5 inline-block rounded bg-gold px-1.5 py-0.5 font-mono text-xs font-bold text-gold-foreground"
          >
            {segment}
          </span>
        );
      }

      if (isReview && evidenceQuote && evidenceQuote.length >= 12) {
        const cleanQuote = evidenceQuote.replace(/\(\d+\)\s*/g, "").trim();
        const lowerSeg = segment.toLowerCase();
        const lowerQuote = cleanQuote.toLowerCase();
        const foundAt = lowerQuote.length >= 10 ? lowerSeg.indexOf(lowerQuote) : -1;
        if (foundAt >= 0) {
          return (
            <span key={idx}>
              {segment.slice(0, foundAt)}
              <mark className="rounded bg-mint px-1 py-0.5 font-medium text-mint-foreground">
                {segment.slice(foundAt, foundAt + cleanQuote.length)}
              </mark>
              {segment.slice(foundAt + cleanQuote.length)}
            </span>
          );
        }
      }

      return <span key={idx}>{segment}</span>;
    });
  }

  return (
    <div className="space-y-3.5 text-[15px] leading-relaxed text-foreground/95">
      {paragraphs.map((para, idx) => (
        <p key={idx} className="whitespace-pre-wrap">
          {renderTextWithHighlights(para)}
        </p>
      ))}
    </div>
  );
}

export function ExamRunnerPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { recordPracticeSession, saveVocabToFlashcard, collocations, progressMap } =
    useLearning();

  const partParam = searchParams.get("part");
  const passageParam = searchParams.get("passage");
  const partNumber = partParam ? Number(partParam) : null;
  const isTargetedDrill = Boolean(partNumber || passageParam);
  const draftKey = id
    ? isTargetedDrill
      ? `${id}::p${partNumber ?? "x"}::${passageParam ?? "all"}`
      : id
    : "";

  const [baseExam, setBaseExam] = useState<Exam | undefined>(undefined);
  const [exam, setExam] = useState<Exam | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(50 * 60);
  const [submitted, setSubmitted] = useState(false);
  const [lastRecord, setLastRecord] = useState<ExamSubmissionRecord | null>(null);
  const [paused, setPaused] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"passage" | "question">("question");
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "correct" | "flagged">(
    "all",
  );
  const [savedVocabKeys, setSavedVocabKeys] = useState<Record<string, boolean>>({});
  const [solvingMissing, setSolvingMissing] = useState(false);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const submittedRef = useRef(false);
  const answersRef = useRef(answers);
  const remainingRef = useRef(remainingSeconds);
  answersRef.current = answers;
  remainingRef.current = remainingSeconds;

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const found = await getExamByIdAsync(id);
      if (!active) return;
      if (!found) {
        setBaseExam(undefined);
        setExam(undefined);
        setLoading(false);
        return;
      }
      setBaseExam(found);
      const sliced = sliceExamByTarget(found, partNumber, passageParam);
      setExam(sliced);

      const [draft, subs] = await Promise.all([
        getExamDraftAsync(draftKey),
        getExamSubmissionsAsync(id),
      ]);
      if (!active) return;

      const latest = subs[0] ?? null;
      const startInReview = searchParams.get("review") === "1" && !!latest;
      const flat = flattenExamQuestions(sliced);

      if (startInReview && latest) {
        setAnswers(latest.answers);
        setSubmitted(true);
        submittedRef.current = true;
        setLastRecord(latest);
      } else if (draft) {
        setAnswers(draft.answers ?? {});
        setFlaggedIds(draft.flaggedIds ?? []);
        setRemainingSeconds(
          draft.remainingSeconds > 0
            ? draft.remainingSeconds
            : sliced.durationMinutes * 60,
        );
        const foundIdx = flat.findIndex(
          (f) => f.question.number === draft.currentQuestionNumber,
        );
        setCurrentIndex(foundIdx >= 0 ? foundIdx : 0);
        startedAtRef.current = draft.startedAt;
      } else {
        setAnswers({});
        setFlaggedIds([]);
        setCurrentIndex(0);
        setRemainingSeconds(sliced.durationMinutes * 60);
        setSubmitted(false);
        submittedRef.current = false;
        setLastRecord(null);
      }
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, partNumber, passageParam, draftKey]);

  const flatQuestions = useMemo(
    () => (exam ? flattenExamQuestions(exam) : []),
    [exam],
  );

  // Autosave draft to IndexedDB
  useEffect(() => {
    if (!exam || submitted || loading || !draftKey) return;
    const currentNum = flatQuestions[currentIndex]?.question.number ?? 1;
    void saveExamDraft({
      examId: draftKey,
      answers,
      flaggedIds,
      remainingSeconds: remainingRef.current,
      currentQuestionNumber: currentNum,
      startedAt: startedAtRef.current,
      updatedAt: new Date().toISOString(),
    });
  }, [exam, submitted, loading, draftKey, answers, flaggedIds, currentIndex, flatQuestions]);

  // Countdown timer
  useEffect(() => {
    if (!exam || submitted || paused || loading) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void finalizeSubmission(answersRef.current, 0);
          return 0;
        }
        if (prev % 15 === 0 && draftKey) {
          const currentNum = flatQuestions[currentIndex]?.question.number ?? 1;
          void saveExamDraft({
            examId: draftKey,
            answers: answersRef.current,
            flaggedIds,
            remainingSeconds: prev - 1,
            currentQuestionNumber: currentNum,
            startedAt: startedAtRef.current,
            updatedAt: new Date().toISOString(),
          });
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [exam, submitted, paused, loading, draftKey, flaggedIds, currentIndex, flatQuestions]);

  async function finalizeSubmission(
    finalAnswers: Record<string, number>,
    secsLeft: number,
  ) {
    if (!exam || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    setConfirmSubmitOpen(false);

    const scoreSummary = computeExamScore(exam, finalAnswers);
    const totalSeconds = exam.durationMinutes * 60;
    const durationSeconds = Math.max(1, totalSeconds - secsLeft);

    const record: ExamSubmissionRecord = {
      id: crypto.randomUUID(),
      examId: baseExam?.id ?? exam.id,
      examTitle: exam.title,
      submittedAt: new Date().toISOString(),
      scoreOnTen: scoreSummary.scoreOnTen,
      correctCount: scoreSummary.correctCount,
      gradedCount: scoreSummary.gradedCount,
      totalQuestions: scoreSummary.totalQuestions,
      durationSeconds,
      answers: finalAnswers,
      partAccuracy: scoreSummary.partAccuracy,
    };

    await saveExamSubmission(record);
    if (draftKey) await clearExamDraft(draftKey);
    const loggedWrong = await recordWrongExamQuestions(exam, finalAnswers);
    setLastRecord(record);

    await recordPracticeSession({
      mode: "exam_2026",
      topic: exam.title,
      total_questions: scoreSummary.gradedCount || scoreSummary.totalQuestions,
      correct_answers: scoreSummary.correctCount,
      duration_seconds: durationSeconds,
    });

    toast.success(
      scoreSummary.gradedCount > 0
        ? `Nộp bài xong: ${scoreSummary.scoreOnTen.toFixed(2)}/10${
            loggedWrong > 0
              ? ` · Đã lưu ${loggedWrong} câu sai vào Sổ tay lỗi sai!`
              : " · Tuyệt đối không sai câu nào!"
          }`
        : "Đã nộp bài! Bạn có thể dùng 'AI điền bù' để chấm và giải chi tiết.",
    );
  }

  async function handleRestart() {
    if (!exam) return;
    submittedRef.current = false;
    if (draftKey) await clearExamDraft(draftKey);
    setAnswers({});
    setFlaggedIds([]);
    setCurrentIndex(0);
    setRemainingSeconds(exam.durationMinutes * 60);
    setSubmitted(false);
    setLastRecord(null);
    setPaused(false);
    setReviewFilter("all");
    startedAtRef.current = new Date().toISOString();
    toast.info("Đã bắt đầu lượt làm mới!");
  }

  async function handleSaveDraftAndExit() {
    if (exam && !submitted && draftKey) {
      const currentNum = flatQuestions[currentIndex]?.question.number ?? 1;
      await saveExamDraft({
        examId: draftKey,
        answers,
        flaggedIds,
        remainingSeconds,
        currentQuestionNumber: currentNum,
        startedAt: startedAtRef.current,
        updatedAt: new Date().toISOString(),
      });
      toast.success("Đã lưu tiến độ làm dở vào trình duyệt.");
    }
    navigate("/exams");
  }

  function toggleFlag(questionId: string) {
    setFlaggedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((item) => item !== questionId)
        : [...prev, questionId],
    );
  }

  function jumpToQuestionNumber(num: number) {
    const idx = flatQuestions.findIndex((f) => f.question.number === num);
    if (idx >= 0) {
      setCurrentIndex(idx);
      setMobileTab("question");
    }
  }

  async function handleSaveVocab(vocab: ExamVocabItem) {
    const key = vocab.expression.trim().toLowerCase();
    const res = await saveVocabToFlashcard(vocab);
    if (res.ok) {
      setSavedVocabKeys((prev) => ({ ...prev, [key]: true }));
    }
  }

  async function handleSolveMissingInReview() {
    if (!exam || !baseExam) return;
    setSolvingMissing(true);
    try {
      const { exam: updated, updatedCount } = await solveMissingExamQuestions(
        baseExam,
        baseExam.aiRole ?? "tutor",
      );
      if (updatedCount > 0) {
        await saveExamToLibrary(updated);
        setBaseExam(updated);
        setExam(sliceExamByTarget(updated, partNumber, passageParam));
        toast.success(`AI đã điền bù giải thích chuẩn 3 ý cho ${updatedCount} câu!`);
      } else {
        toast.info("Tất cả các câu hỏi đều đã có đáp án và giải thích chuẩn 3 ý.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không gọi được AI lúc này.");
    } finally {
      setSolvingMissing(false);
    }
  }

  if (loading) {
    return (
      <div className="academic-card flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Đang mở phòng thi...
      </div>
    );
  }

  if (!exam || flatQuestions.length === 0) {
    return (
      <div className="academic-card mx-auto max-w-lg py-14 text-center">
        <HelpCircle className="mx-auto h-10 w-10 text-muted-foreground" />
        <h1 className="mt-3 font-serif text-2xl font-bold">Không tìm thấy đề thi</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Đề thi này không tồn tại hoặc đã bị xóa khỏi kho đề của bạn.
        </p>
        <Button asChild className="mt-5">
          <Link to="/exams">Quay về Kho đề 2026</Link>
        </Button>
      </div>
    );
  }

  const currentItem = flatQuestions[Math.min(currentIndex, flatQuestions.length - 1)];
  const currentQ = currentItem.question;
  const hasPassage = currentItem.passage.content.trim().length > 0;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = flatQuestions.length - answeredCount;
  const isLowTime = !submitted && remainingSeconds <= 300;
  const scoreSummary = computeExamScore(exam, answers);
  const threePoint = buildThreePointExplanation(currentQ);

  const hasMissingExplanations = flatQuestions.some(
    (f) =>
      f.question.correctIndex === null ||
      f.question.explanationVi.trim().length < 20 ||
      !f.question.evidenceQuote?.trim() ||
      !f.question.distractorAnalysis ||
      f.question.distractorAnalysis.length < 3,
  );

  const filteredIndices = flatQuestions
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (!submitted || reviewFilter === "all") return true;
      const picked = answers[item.question.id];
      const isCorrect =
        item.question.correctIndex !== null && picked === item.question.correctIndex;
      if (reviewFilter === "correct") return isCorrect;
      if (reviewFilter === "wrong") return !isCorrect;
      if (reviewFilter === "flagged") return flaggedIds.includes(item.question.id);
      return true;
    });

  return (
    <div className="space-y-4">
      {/* Top Control Bar */}
      <div className="academic-card sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 bg-card/95 p-3 backdrop-blur-md sm:px-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 px-2 text-xs"
              onClick={() => void handleSaveDraftAndExit()}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kho đề
            </Button>
            <Badge className="bg-lavender text-lavender-foreground text-xs">
              {EXAM_PART_META[currentItem.section.partType]?.shortTitle ??
                currentItem.section.title}
            </Badge>
            <span className="truncate text-sm font-semibold text-foreground">
              {exam.title}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              Đã làm: <strong>{answeredCount}/{flatQuestions.length}</strong> câu
            </span>
            <span>·</span>
            <span>Đánh dấu: {flaggedIds.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!submitted ? (
            <>
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold ${
                  isLowTime
                    ? "animate-pulse border-destructive bg-blush text-blush-foreground"
                    : "border-border bg-muted/60 text-foreground"
                }`}
              >
                <Clock className="h-4 w-4" />
                {formatClock(remainingSeconds)}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5"
                onClick={() => setPaused((p) => !p)}
              >
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{paused ? "Tiếp tục" : "Tạm dừng"}</span>
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-9 gap-1.5"
                onClick={() => setConfirmSubmitOpen(true)}
              >
                <Send className="h-3.5 w-3.5" /> Nộp bài
              </Button>
            </>
          ) : (
            <>
              <Badge className="bg-mint px-3 py-1.5 text-sm font-bold text-mint-foreground">
                Điểm: {scoreSummary.scoreOnTen.toFixed(2)} / 10
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5"
                onClick={() => void handleRestart()}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Làm lại
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Score Summary */}
      {submitted && (
        <section className="academic-card overflow-hidden p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                <Trophy className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Kết quả bài thi chuẩn THPT 2026
                </p>
                <h2 className="mt-0.5 font-serif text-3xl font-bold text-foreground">
                  {scoreSummary.scoreOnTen.toFixed(2)}{" "}
                  <span className="text-base font-normal text-muted-foreground">/ 10 điểm</span>
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Đúng <strong>{scoreSummary.correctCount}</strong> / {scoreSummary.gradedCount}{" "}
                  câu ({exam.pointsPerQuestion} điểm/câu)
                  {lastRecord ? ` · Thời gian: ${formatClock(lastRecord.durationSeconds)}` : ""}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {scoreSummary.byPart.map((part) => (
                <div
                  key={part.partNumber}
                  className="rounded-xl border border-border bg-muted/40 px-3 py-2"
                >
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Phần {part.partNumber}
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-bold text-foreground">
                    {part.correct}/{part.total}
                  </p>
                  <Progress
                    value={part.total ? (part.correct / part.total) * 100 : 0}
                    className="mt-1.5 h-1.5"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: `Tất cả (${flatQuestions.length})` },
                  {
                    id: "wrong",
                    label: `Sai / bỏ trống (${scoreSummary.totalQuestions - scoreSummary.correctCount})`,
                  },
                  { id: "correct", label: `Đúng (${scoreSummary.correctCount})` },
                  { id: "flagged", label: `Đánh dấu (${flaggedIds.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReviewFilter(f.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    reviewFilter === f.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasMissingExplanations && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={solvingMissing}
                  onClick={() => void handleSolveMissingInReview()}
                  className="gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {solvingMissing ? "AI đang điền bù..." : "AI điền bù lời giải"}
                </Button>
              )}
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link to="/error-notebook">
                  <NotebookPen className="h-3.5 w-3.5" /> Sổ tay lỗi sai
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link to="/flashcards?deck=due">
                  <Layers className="h-3.5 w-3.5" /> Flashcard SRS
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Paused notice */}
      {paused && !submitted && (
        <div className="academic-card flex flex-col items-center justify-center gap-3 py-12 text-center">
          <Pause className="h-10 w-10 text-primary" />
          <h2 className="font-serif text-xl font-bold">Đồng hồ đang tạm dừng</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Tiến độ đã được lưu tự động ({answeredCount}/{flatQuestions.length} câu).
          </p>
          <div className="flex gap-2">
            <Button onClick={() => setPaused(false)}>Tiếp tục làm bài</Button>
            <Button variant="outline" onClick={() => void handleSaveDraftAndExit()}>
              Lưu & về Kho đề
            </Button>
          </div>
        </div>
      )}

      {/* Main Split-Screen Workspace */}
      {(!paused || submitted) && (
        <>
          {hasPassage && (
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card p-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileTab("passage")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${
                  mobileTab === "passage"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground"
                }`}
              >
                <BookOpen className="h-4 w-4" /> Bài đọc
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("question")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${
                  mobileTab === "question"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Câu hỏi #{currentQ.number}
              </button>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-12">
            {hasPassage && (
              <section
                className={`academic-card flex flex-col p-5 lg:col-span-6 lg:sticky lg:top-36 lg:max-h-[calc(100vh-10rem)] ${
                  mobileTab === "passage" ? "block" : "hidden lg:flex"
                }`}
              >
                <div className="mb-3 border-b border-border/70 pb-3">
                  {currentItem.passage.label && (
                    <Badge variant="secondary" className="text-xs">
                      {currentItem.passage.label}
                    </Badge>
                  )}
                  {currentItem.passage.title && (
                    <h2 className="mt-2 font-serif text-lg font-bold text-foreground">
                      {currentItem.passage.title}
                    </h2>
                  )}
                  {currentItem.passage.subtitle && (
                    <p className="text-xs font-medium text-muted-foreground">
                      {currentItem.passage.subtitle}
                    </p>
                  )}
                  {currentItem.section.instructions && (
                    <p className="mt-2 text-xs italic text-muted-foreground">
                      {currentItem.section.instructions}
                    </p>
                  )}
                </div>

                <div className="overflow-y-auto pr-1">
                  <PassageRenderer
                    content={currentItem.passage.content}
                    activeQuestionNumber={currentQ.number}
                    evidenceQuote={currentQ.evidenceQuote}
                    isReview={submitted}
                    onJumpToNumber={jumpToQuestionNumber}
                  />
                </div>
              </section>
            )}

            <section
              className={`space-y-4 ${
                hasPassage
                  ? mobileTab === "question"
                    ? "lg:col-span-6"
                    : "hidden lg:block lg:col-span-6"
                  : "lg:col-span-8"
              }`}
            >
              <div className="academic-card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                      Câu {currentQ.number} / {flatQuestions.length} ·{" "}
                      {exam.pointsPerQuestion} điểm
                    </span>
                    {!hasPassage && currentItem.section.instructions && (
                      <p className="mt-1 text-xs italic text-muted-foreground">
                        {currentItem.section.instructions}
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={flaggedIds.includes(currentQ.id) ? "secondary" : "ghost"}
                    onClick={() => toggleFlag(currentQ.id)}
                    className={`h-8 gap-1 text-xs ${
                      flaggedIds.includes(currentQ.id)
                        ? "bg-gold text-gold-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    <Flag
                      className={`h-3.5 w-3.5 ${
                        flaggedIds.includes(currentQ.id) ? "fill-current" : ""
                      }`}
                    />
                    {flaggedIds.includes(currentQ.id) ? "Đã đánh dấu" : "Xem lại"}
                  </Button>
                </div>

                <div className="mt-3 whitespace-pre-wrap rounded-xl bg-muted/35 p-4 text-[15px] font-medium leading-relaxed text-foreground">
                  {currentQ.prompt}
                </div>

                <div className="mt-4 space-y-2.5">
                  {currentQ.options.map((opt, optIdx) => {
                    const picked = answers[currentQ.id];
                    const isPicked = picked === optIdx;
                    const isCorrectOption = currentQ.correctIndex === optIdx;

                    let styleClass =
                      "border-border bg-card hover:border-primary/50 hover:bg-lavender/30";
                    if (!submitted && isPicked) {
                      styleClass =
                        "border-primary bg-lavender/60 ring-1 ring-primary text-foreground font-medium";
                    } else if (submitted && isCorrectOption) {
                      styleClass =
                        "border-mint-foreground/50 bg-mint/85 text-mint-foreground font-semibold";
                    } else if (submitted && isPicked && !isCorrectOption) {
                      styleClass =
                        "border-destructive bg-blush/85 text-blush-foreground";
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }))
                        }
                        className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${styleClass}`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            !submitted && isPicked
                              ? "border-primary bg-primary text-primary-foreground"
                              : submitted && isCorrectOption
                                ? "border-mint-foreground bg-mint-foreground text-white"
                                : submitted && isPicked && !isCorrectOption
                                  ? "border-destructive bg-destructive text-white"
                                  : "border-border bg-background text-muted-foreground"
                          }`}
                        >
                          {OPTION_LABELS[optIdx]}
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                        {submitted && isCorrectOption && (
                          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint-foreground" />
                        )}
                        {submitted && isPicked && !isCorrectOption && (
                          <CircleX className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Standardized 3-Point Explanation */}
                {submitted && (
                  <div className="mt-5 space-y-3 rounded-2xl border border-primary/25 bg-lavender/25 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-serif text-base font-bold text-foreground">
                        Giải thích chi tiết (chuẩn 3 ý)
                      </span>
                      {currentQ.correctIndex !== null ? (
                        <Badge className="bg-mint text-mint-foreground">
                          Đáp án đúng: {OPTION_LABELS[currentQ.correctIndex]}
                        </Badge>
                      ) : (
                        <Badge variant="outline">Chưa có đáp án</Badge>
                      )}
                    </div>

                    <div className="rounded-xl border border-mint-foreground/20 bg-mint/45 p-3 text-xs">
                      <p className="font-semibold text-mint-foreground">
                        (1) Từ khóa / Dẫn chứng trong bài:
                      </p>
                      <p className="mt-1 italic text-foreground">"{threePoint.evidence}"</p>
                    </div>

                    <div className="rounded-xl border border-border bg-card/85 p-3 text-xs">
                      <p className="font-semibold text-primary">
                        (2) Vì sao đáp án đúng khớp:
                      </p>
                      <p className="mt-1 leading-relaxed text-foreground/90">
                        {threePoint.rationale}
                      </p>
                    </div>

                    {threePoint.distractors.length > 0 && (
                      <div className="rounded-xl border border-border bg-card/85 p-3 text-xs">
                        <p className="font-semibold text-blush-foreground">
                          (3) 3 phương án nhiễu sai ở điểm nào:
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted-foreground">
                          {threePoint.distractors.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Collocation Bridge */}
                    {currentQ.keyVocab.length > 0 && (
                      <div className="space-y-2 border-t border-border/60 pt-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                          Collocation trọng tâm (Lưu vào Flashcard SRS)
                        </p>
                        <div className="space-y-2">
                          {currentQ.keyVocab.map((v, vIdx) => {
                            const normKey = v.expression.trim().toLowerCase();
                            const existingCol = collocations.find(
                              (c) => c.expression.trim().toLowerCase() === normKey,
                            );
                            const alreadyQueued =
                              savedVocabKeys[normKey] ||
                              Boolean(existingCol && progressMap[existingCol.id]?.next_review_at);

                            return (
                              <div
                                key={`${v.expression}-${vIdx}`}
                                className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-serif font-bold text-foreground">
                                      {v.expression}
                                    </span>
                                    {v.difficulty && (
                                      <Badge variant="secondary" className="text-[11px]">
                                        {v.difficulty}
                                      </Badge>
                                    )}
                                    <SpeakButton
                                      id={existingCol?.id}
                                      kind="expr"
                                      text={v.expression}
                                      size="xs"
                                      ariaLabel={`Phát âm ${v.expression}`}
                                    />
                                  </div>
                                  <p className="text-xs font-medium text-primary">
                                    {v.vietnamese_meaning}
                                  </p>
                                  {v.example_sentence && (
                                    <p className="mt-0.5 text-[11px] italic text-muted-foreground">
                                      "{v.example_sentence}"
                                    </p>
                                  )}
                                </div>

                                <Button
                                  type="button"
                                  size="sm"
                                  variant={alreadyQueued ? "secondary" : "default"}
                                  className="h-8 shrink-0 gap-1.5 text-xs"
                                  onClick={() => void handleSaveVocab(v)}
                                >
                                  {alreadyQueued ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-mint-foreground" /> Đã lưu
                                    </>
                                  ) : (
                                    <>
                                      <BookmarkPlus className="h-3.5 w-3.5" /> Lưu Flashcard
                                    </>
                                  )}
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/60 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="gap-1.5"
                  >
                    <ArrowLeft className="h-4 w-4" /> Câu trước
                  </Button>
                  <span className="text-xs font-medium text-muted-foreground">
                    {currentQ.number} / {flatQuestions.length}
                  </span>
                  <Button
                    type="button"
                    disabled={currentIndex >= flatQuestions.length - 1}
                    onClick={() =>
                      setCurrentIndex((i) => Math.min(flatQuestions.length - 1, i + 1))
                    }
                    className="gap-1.5"
                  >
                    Câu tiếp <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {hasPassage && (
                <div className="academic-card p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Bảng chọn nhanh câu hỏi
                    </h3>
                  </div>
                  <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
                    {filteredIndices.map(({ item, idx }) => {
                      const q = item.question;
                      const picked = answers[q.id];
                      const isCurrent = idx === currentIndex;
                      const isFlagged = flaggedIds.includes(q.id);
                      const isCorrect =
                        submitted && q.correctIndex !== null && picked === q.correctIndex;
                      const isWrong =
                        submitted && q.correctIndex !== null && picked !== q.correctIndex;

                      let btnCls =
                        "border-border bg-background text-muted-foreground hover:bg-muted";
                      if (submitted) {
                        if (isCorrect) btnCls = "border-mint-foreground/40 bg-mint text-mint-foreground";
                        else if (isWrong) btnCls = "border-destructive/50 bg-blush text-blush-foreground";
                      } else if (picked !== undefined) {
                        btnCls = "border-primary bg-primary text-primary-foreground";
                      }

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-all ${btnCls} ${
                            isCurrent ? "ring-2 ring-primary ring-offset-1" : ""
                          }`}
                        >
                          {q.number}
                          {isFlagged && (
                            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-card" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {!hasPassage && (
              <aside className="academic-card h-fit p-4 lg:col-span-4 lg:sticky lg:top-36">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Bảng chọn nhanh câu hỏi ({answeredCount}/{flatQuestions.length})
                </h3>
                <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-8 lg:grid-cols-5">
                  {filteredIndices.map(({ item, idx }) => {
                    const q = item.question;
                    const picked = answers[q.id];
                    const isCurrent = idx === currentIndex;
                    const isFlagged = flaggedIds.includes(q.id);
                    const isCorrect =
                      submitted && q.correctIndex !== null && picked === q.correctIndex;
                    const isWrong =
                      submitted && q.correctIndex !== null && picked !== q.correctIndex;

                    let btnCls =
                      "border-border bg-background text-muted-foreground hover:bg-muted";
                    if (submitted) {
                      if (isCorrect) btnCls = "border-mint-foreground/40 bg-mint text-mint-foreground";
                      else if (isWrong) btnCls = "border-destructive/50 bg-blush text-blush-foreground";
                    } else if (picked !== undefined) {
                      btnCls = "border-primary bg-primary text-primary-foreground";
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-all ${btnCls} ${
                          isCurrent ? "ring-2 ring-primary ring-offset-1" : ""
                        }`}
                      >
                        {q.number}
                        {isFlagged && (
                          <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-card" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}
          </div>
        </>
      )}

      <AlertDialog open={confirmSubmitOpen} onOpenChange={setConfirmSubmitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận nộp bài?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn đã trả lời <strong>{answeredCount}/{flatQuestions.length}</strong> câu
              {unansweredCount > 0
                ? ` (còn ${unansweredCount} câu chưa chọn đáp án).`
                : "."}{" "}
              Các câu sai sẽ tự động được lưu vào Sổ tay lỗi sai để ôn lại theo chu kỳ
              1–3–7 ngày.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kiểm tra lại</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void finalizeSubmission(answers, remainingSeconds)}
            >
              Nộp bài ngay
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
