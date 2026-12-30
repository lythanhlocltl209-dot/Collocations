import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  NotebookPen,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { SpeakButton } from "@/components/SpeakButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import type { Collocation } from "@/data/collocations";
import { SAMPLE_EXAM_2026 } from "@/data/sample-exam-2026";
import {
  loadErrorNotebookAsync,
  reviewErrorNotebookItem,
  type ErrorNotebookEntry,
} from "@/lib/exam-storage";
import { shuffleArray } from "@/lib/practice-engine";
import { getWeaknessPriority, isDueForReview } from "@/lib/srs";
import { buildThreePointExplanation, OPTION_LABELS, type ExamPassage } from "@/types/exam";

export function DailyMixPage() {
  const {
    collocations,
    progressMap,
    recordFlashcardRating,
    recordPracticeSession,
  } = useLearning();

  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<"flashcards" | "errors" | "reading" | "done">(
    "flashcards",
  );

  // Stage 1: 10 due flashcards
  const [flashDeck, setFlashDeck] = useState<Collocation[]>([]);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);

  // Stage 2: 5 Error Notebook items (or fallback sample questions)
  const [errorDeck, setErrorDeck] = useState<ErrorNotebookEntry[]>([]);
  const [errorIdx, setErrorIdx] = useState(0);
  const [errorPicked, setErrorPicked] = useState<number | null>(null);
  const [errorCorrectCount, setErrorCorrectCount] = useState(0);

  // Stage 3: 1 short 6-blank passage
  const [readingPassage, setReadingPassage] = useState<ExamPassage | null>(null);
  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});
  const [readingGraded, setReadingGraded] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      const dueFlash = collocations.filter((c) => isDueForReview(progressMap[c.id]));
      const weakFallback = [...collocations].sort(
        (a, b) =>
          getWeaknessPriority(progressMap[b.id]) -
          getWeaknessPriority(progressMap[a.id]),
      );
      const pickedFlash = [...dueFlash, ...shuffleArray(weakFallback)]
        .filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx)
        .slice(0, 10);

      const allErrors = await loadErrorNotebookAsync();
      const dueErrors = allErrors.filter((e) => !e.mastered).slice(0, 5);

      const shortPassages = SAMPLE_EXAM_2026.sections[0]?.passages ?? [];
      const chosenPassage = shortPassages[0] ?? null;

      if (!active) return;
      setFlashDeck(pickedFlash);
      setErrorDeck(dueErrors);
      setReadingPassage(chosenPassage);
      setLoading(false);
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const overallProgress =
    stage === "flashcards"
      ? (flashIdx / Math.max(1, flashDeck.length)) * 34
      : stage === "errors"
        ? 34 + (errorIdx / Math.max(1, errorDeck.length || 1)) * 33
        : stage === "reading"
          ? 67 + (readingGraded ? 33 : 10)
          : 100;

  if (loading) {
    return (
      <div className="academic-card flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Đang pha chế Daily Mix 15 phút...
      </div>
    );
  }

  async function handleFlashRate(rating: "unknown" | "difficult" | "easy") {
    const item = flashDeck[flashIdx];
    if (!item) return;
    await recordFlashcardRating(item.id, rating);
    setFlashFlipped(false);
    if (flashIdx + 1 < flashDeck.length) {
      setFlashIdx((i) => i + 1);
    } else {
      setStage(errorDeck.length > 0 ? "errors" : "reading");
      toast.success("Xong chặng 1/3 (10 Flashcard)!");
    }
  }

  async function handleErrorChoice(optIdx: number) {
    const entry = errorDeck[errorIdx];
    if (!entry || errorPicked !== null) return;
    setErrorPicked(optIdx);
    const isCorrect = optIdx === entry.question.correctIndex;
    if (isCorrect) setErrorCorrectCount((c) => c + 1);
    await reviewErrorNotebookItem(entry, isCorrect);
  }

  function advanceError() {
    setErrorPicked(null);
    if (errorIdx + 1 < errorDeck.length) {
      setErrorIdx((i) => i + 1);
    } else {
      setStage("reading");
      toast.success("Xong chặng 2/3 (Sổ tay lỗi sai)!");
    }
  }

  async function gradeReading() {
    if (!readingPassage) return;
    setReadingGraded(true);
    const correct = readingPassage.questions.filter(
      (q) => readingAnswers[q.id] === q.correctIndex,
    ).length;
    await recordPracticeSession({
      mode: "daily_mix",
      topic: "Daily Mix 15 phút",
      total_questions: readingPassage.questions.length,
      correct_answers: correct,
      duration_seconds: 900,
    });
    toast.success(`Hoàn thành bài đọc 6 câu: đúng ${correct}/${readingPassage.questions.length}!`);
  }

  const currentFlash = flashDeck[flashIdx];
  const currentError = errorDeck[errorIdx];
  const readingScore = readingPassage
    ? readingPassage.questions.filter((q) => readingAnswers[q.id] === q.correctIndex).length
    : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge className="gap-1 bg-primary text-primary-foreground">
            <Clock className="h-3 w-3" /> Daily Mix 15 phút
          </Badge>
          <h1 className="mt-2 font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Phiên học nhanh tổng hợp mỗi ngày
          </h1>
          <p className="text-xs text-muted-foreground">
            10 Flashcard đến hạn → {errorDeck.length} câu Sổ tay lỗi sai → 1 bài đọc điền
            6 chỗ trống.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/">Quay về Dashboard</Link>
        </Button>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs font-medium text-muted-foreground">
          <span className={stage === "flashcards" ? "text-primary font-semibold" : ""}>
            1. Flashcard ({flashIdx + 1}/{flashDeck.length})
          </span>
          <span className={stage === "errors" ? "text-primary font-semibold" : ""}>
            2. Lỗi sai ({errorDeck.length ? `${errorIdx + 1}/${errorDeck.length}` : "Bỏ qua"})
          </span>
          <span className={stage === "reading" ? "text-primary font-semibold" : ""}>
            3. Đọc điền (6 câu)
          </span>
        </div>
        <Progress value={overallProgress} className="h-2" />
      </div>

      {stage === "flashcards" && currentFlash && (
        <section className="academic-card space-y-5 p-6 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Layers className="h-4 w-4 text-primary" />
            <span>
              Chặng 1/3 · Thẻ {flashIdx + 1} / {flashDeck.length}
            </span>
          </div>

          <div
            onClick={() => setFlashFlipped((v) => !v)}
            className="cursor-pointer rounded-2xl border border-border bg-muted/25 px-6 py-10 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-center gap-2">
              <h2 className="font-serif text-3xl font-bold text-foreground">
                {currentFlash.expression}
              </h2>
              <SpeakButton
                id={currentFlash.id}
                kind="expr"
                text={currentFlash.expression}
                ariaLabel="Nghe phát âm"
              />
            </div>
            {flashFlipped ? (
              <div className="mt-4 space-y-2">
                <p className="text-lg font-semibold text-primary">
                  {currentFlash.vietnamese_meaning}
                </p>
                <p className="text-sm italic text-muted-foreground">
                  "{currentFlash.example_sentence}"
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                Nhấn vào thẻ để xem nghĩa và câu ví dụ
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              onClick={() => void handleFlashRate("unknown")}
              className="border-destructive/40 text-destructive hover:bg-blush"
            >
              Quên
            </Button>
            <Button
              variant="outline"
              onClick={() => void handleFlashRate("difficult")}
              className="border-gold-foreground/40 text-gold-foreground hover:bg-gold/50"
            >
              Khó
            </Button>
            <Button
              onClick={() => void handleFlashRate("easy")}
              className="bg-mint text-mint-foreground hover:bg-mint/90"
            >
              Nhớ dễ
            </Button>
          </div>
        </section>
      )}

      {stage === "errors" && currentError && (
        <section className="academic-card space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <NotebookPen className="h-4 w-4 text-primary" />
            <span>
              Chặng 2/3 · Câu lỗi sai {errorIdx + 1} / {errorDeck.length}
            </span>
          </div>
          {currentError.passage.content.trim().length > 0 && (
            <div className="max-h-36 overflow-y-auto rounded-xl border border-border bg-muted/25 p-3 text-xs whitespace-pre-wrap">
              {currentError.passage.content}
            </div>
          )}
          <p className="rounded-xl bg-muted/35 p-3 text-sm font-medium whitespace-pre-wrap">
            {currentError.question.prompt}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {currentError.question.options.map((opt, idx) => {
              const isRight = currentError.question.correctIndex === idx;
              const isPicked = errorPicked === idx;
              let cls = "border-border bg-card hover:bg-lavender/30";
              if (errorPicked !== null && isRight) {
                cls = "border-mint-foreground bg-mint text-mint-foreground font-semibold";
              } else if (errorPicked !== null && isPicked && !isRight) {
                cls = "border-destructive bg-blush text-blush-foreground";
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={errorPicked !== null}
                  onClick={() => void handleErrorChoice(idx)}
                  className={`rounded-xl border p-3 text-left text-xs ${cls}`}
                >
                  <strong>{OPTION_LABELS[idx]}.</strong> {opt}
                </button>
              );
            })}
          </div>
          {errorPicked !== null && (
            <div className="space-y-3 rounded-xl bg-lavender/25 p-3 text-xs">
              <p>{buildThreePointExplanation(currentError.question).rationale}</p>
              <Button size="sm" onClick={advanceError} className="gap-1.5">
                Tiếp theo <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </section>
      )}

      {stage === "reading" && readingPassage && (
        <section className="academic-card space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            <span>Chặng 3/3 · {readingPassage.title} (6 chỗ trống)</span>
          </div>

          <div className="rounded-xl border border-border bg-muted/25 p-4 text-sm leading-relaxed whitespace-pre-wrap">
            {readingPassage.content}
          </div>

          <div className="space-y-3">
            {readingPassage.questions.map((q) => {
              const picked = readingAnswers[q.id];
              return (
                <div key={q.id} className="space-y-2 rounded-xl border border-border p-3">
                  <p className="text-xs font-semibold">
                    Câu {q.number}: {q.prompt}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {q.options.map((opt, idx) => {
                      const isRight = q.correctIndex === idx;
                      const isPicked = picked === idx;
                      let cls = "border-border bg-card hover:bg-muted";
                      if (!readingGraded && isPicked) {
                        cls = "border-primary bg-primary text-primary-foreground";
                      } else if (readingGraded && isRight) {
                        cls = "border-mint-foreground bg-mint text-mint-foreground font-semibold";
                      } else if (readingGraded && isPicked && !isRight) {
                        cls = "border-destructive bg-blush text-blush-foreground";
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={readingGraded}
                          onClick={() =>
                            setReadingAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`rounded-lg border px-2.5 py-2 text-left text-xs ${cls}`}
                        >
                          <strong>{OPTION_LABELS[idx]}.</strong> {opt}
                        </button>
                      );
                    })}
                  </div>
                  {readingGraded && (
                    <p className="text-[11px] text-muted-foreground">
                      {buildThreePointExplanation(q).rationale}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {!readingGraded ? (
            <Button
              onClick={() => void gradeReading()}
              disabled={Object.keys(readingAnswers).length === 0}
              className="w-full"
            >
              Chấm điểm bài đọc (6 câu)
            </Button>
          ) : (
            <Button onClick={() => setStage("done")} className="w-full gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Hoàn tất Daily Mix 15 phút
            </Button>
          )}
        </section>
      )}

      {stage === "done" && (
        <section className="academic-card space-y-4 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-mint-foreground">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-foreground">
            Chúc mừng bạn đã xong Daily Mix 15 phút!
          </h2>
          <p className="text-sm text-muted-foreground">
            Đã ôn <strong>{flashDeck.length}</strong> flashcard · Xử lý{" "}
            <strong>
              {errorCorrectCount}/{errorDeck.length}
            </strong>{" "}
            câu lỗi sai · Bài đọc điền đúng{" "}
            <strong>
              {readingScore}/{readingPassage?.questions.length ?? 6}
            </strong>{" "}
            câu.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Button asChild>
              <Link to="/">Về Dashboard</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/exams">Mở Kho đề 2026</Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
