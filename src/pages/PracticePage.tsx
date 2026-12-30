import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  CircleCheck,
  CircleX,
  Clock,
  FileCheck2,
  FileQuestion,
  Flag,
  Languages,
  Link2,
  PenLine,
  RefreshCw,
  Sparkles,
  TriangleAlert,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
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
import { Label, Progress, Switch } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { TOPICS, type Collocation } from "@/data/collocations";
import {
  buildContextualQuestions,
  buildErrorIdentificationQuestions,
  buildExamSimulationQuestions,
  buildFillBlankQuestions,
  buildMultipleChoiceQuestions,
  buildSynonymPairs,
  buildViToEnQuestions,
  checkViToEnAnswer,
  shuffleArray,
  type PracticeModeId,
  type PracticeQuestion,
  type SynonymPair,
} from "@/lib/practice-engine";
import { getWeakCollocations, scoreOnTenScale } from "@/lib/srs";

const EXAM_DURATION_SECONDS = 900;
const OPTION_LETTERS = ["A", "B", "C", "D"];

function ExamSimulationView({
  pool,
  onAnswer,
  onComplete,
}: {
  pool: Collocation[];
  onAnswer: (collocationId: string, isCorrect: boolean) => Promise<void>;
  onComplete: (
    correct: number,
    total: number,
    durationSeconds: number,
  ) => Promise<void>;
}) {
  const [started, setStarted] = useState(false);
  const [instantFeedback, setInstantFeedback] = useState(false);
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [submitted, setSubmitted] = useState(false);
  const [showWrongOnly, setShowWrongOnly] = useState(false);
  const submittedRef = useRef(false);

  function startExam() {
    const generated = buildExamSimulationQuestions(pool, 20);
    setQuestions(generated);
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(EXAM_DURATION_SECONDS);
    setSubmitted(false);
    setShowWrongOnly(false);
    submittedRef.current = false;
    setStarted(true);
  }

  async function submitExam(
    currentAnswers: Record<string, string>,
    currentQuestions: PracticeQuestion[],
    remainingSecs: number,
  ) {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    let correctCount = 0;
    for (const q of currentQuestions) {
      const picked = currentAnswers[q.id];
      const ok = picked === q.correctAnswer;
      if (ok) correctCount += 1;
      if (picked !== undefined) {
        await onAnswer(q.collocation.id, ok);
      }
    }
    await onComplete(
      correctCount,
      currentQuestions.length,
      Math.max(1, EXAM_DURATION_SECONDS - remainingSecs),
    );
  }

  useEffect(() => {
    if (!started || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void submitExam(answers, questions, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [answers, questions, started, submitted]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  if (!started) {
    return (
      <div className="academic-card mx-auto max-w-2xl p-6 text-center sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender text-primary">
          <Trophy className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-bold text-foreground">
          Đề thi thử Collocation chuẩn THPTQG (20 câu)
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Bộ đề ngẫu nhiên 20 câu hỏi gồm điền từ ngữ cảnh, tìm từ đồng nghĩa và nhận
          diện bẫy kết hợp từ B2–C1. Thời gian làm bài 15 phút, chấm điểm theo thang
          điểm 10 THPTQG kèm giải thích chi tiết từng câu.
        </p>
        <div className="mx-auto mt-5 flex max-w-sm items-center justify-between rounded-xl border border-border bg-muted/50 px-4 py-3 text-left">
          <div>
            <Label htmlFor="imm-fb" className="text-sm font-medium">
              Chấm điểm tức thì từng câu
            </Label>
            <p className="text-xs text-muted-foreground">
              Tắt để thi giống phòng thi thật (xem đáp án khi nộp bài)
            </p>
          </div>
          <Switch
            id="imm-fb"
            checked={instantFeedback}
            onCheckedChange={setInstantFeedback}
          />
        </div>
        <Button
          size="lg"
          className="mt-6 h-14 w-full gap-2 text-base sm:h-11 sm:w-auto"
          onClick={startExam}
        >
          Bắt đầu làm đề 20 câu
        </Button>
      </div>
    );
  }

  if (submitted) {
    const correctCount = questions.filter(
      (q) => answers[q.id] === q.correctAnswer,
    ).length;
    const tenScore = scoreOnTenScale(correctCount, questions.length);
    const percent = Math.round(
      (correctCount / Math.max(1, questions.length)) * 100,
    );
    const reviewList = showWrongOnly
      ? questions.filter((q) => answers[q.id] !== q.correctAnswer)
      : questions;

    return (
      <div className="space-y-6">
        <div className="hero-gradient rounded-2xl border border-border p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <Badge className="bg-primary text-primary-foreground">
                Kết quả Thi thử THPTQG
              </Badge>
              <h2 className="mt-2 font-serif text-3xl font-bold text-foreground">
                {tenScore.toFixed(1)} / 10 điểm ({percent}%)
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Bạn trả lời đúng{" "}
                <strong>
                  {correctCount}/{questions.length}
                </strong>{" "}
                câu hỏi.
              </p>
            </div>
            <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap [&>button]:h-12 sm:[&>button]:h-9">
              <Button
                variant={showWrongOnly ? "default" : "secondary"}
                onClick={() => setShowWrongOnly((v) => !v)}
              >
                {showWrongOnly
                  ? "Xem toàn bộ 20 câu"
                  : `Chỉ xem câu sai (${questions.length - correctCount})`}
              </Button>
              <Button className="gap-1.5" onClick={startExam}>
                <RefreshCw className="h-4 w-4" /> Thi đề mới
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {reviewList.length === 0 ? (
            <div className="academic-card p-8 text-center">
              <CircleCheck className="mx-auto h-10 w-10 text-mint-foreground" />
              <p className="mt-2 font-serif text-xl font-bold">
                Xuất sắc! Không có câu nào sai.
              </p>
            </div>
          ) : (
            reviewList.map((q) => {
              const origIdx = questions.findIndex((item) => item.id === q.id);
              const picked = answers[q.id];
              const isCorrect = picked === q.correctAnswer;
              return (
                <div key={q.id} className="academic-card p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="whitespace-pre-line text-sm font-semibold text-foreground">
                      Câu {origIdx + 1}. {q.prompt}
                    </p>
                    {isCorrect ? (
                      <CircleCheck className="h-5 w-5 shrink-0 text-mint-foreground" />
                    ) : (
                      <CircleX className="h-5 w-5 shrink-0 text-destructive" />
                    )}
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {(q.options ?? []).map((opt, idx) => {
                      const right = opt === q.correctAnswer;
                      return (
                        <div
                          key={opt}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            right
                              ? "border-mint-foreground/40 bg-mint/70 font-semibold text-mint-foreground"
                              : opt === picked
                                ? "border-destructive/40 bg-blush/70 text-blush-foreground"
                                : "border-border bg-muted/30 text-muted-foreground"
                          }`}
                        >
                          <span className="mr-1.5 font-bold">
                            {OPTION_LETTERS[idx]}.
                          </span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 rounded-xl bg-lavender/45 px-3 py-2 text-xs text-foreground">
                    <strong>Giải thích: </strong>
                    {q.explanationVi}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  return (
    <div className="space-y-5">
      <div className="academic-card sticky top-[4.5rem] z-10 flex flex-wrap items-center justify-between gap-2 p-3 sm:gap-3 sm:p-4 lg:static">
        <div className="flex items-center gap-3">
          <Badge className="bg-lavender text-lavender-foreground">
            Câu {currentIdx + 1} / {questions.length}
          </Badge>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Đã trả lời: {answeredCount}/{questions.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
              secondsLeft < 120
                ? "bg-blush text-blush-foreground"
                : "bg-lavender text-lavender-foreground"
            }`}
          >
            <Clock className="h-4 w-4" /> {mm}:{ss}
          </div>
          <Button
            size="sm"
            className="h-10 gap-1.5 sm:h-8"
            onClick={() => void submitExam(answers, questions, secondsLeft)}
          >
            <Flag className="h-3.5 w-3.5" /> Nộp bài
          </Button>
        </div>
      </div>

      <Progress
        value={(answeredCount / Math.max(1, questions.length)) * 100}
        className="h-2"
      />

      {currentQuestion && (
        <div className="academic-card p-4 sm:p-6">
          <p className="whitespace-pre-line font-serif text-lg font-semibold leading-relaxed text-foreground">
            {currentQuestion.prompt}
          </p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {(currentQuestion.options ?? []).map((opt, idx) => {
              const selected = currentAnswer === opt;
              const revealed = instantFeedback && currentAnswer !== undefined;
              const isCorrect = opt === currentQuestion.correctAnswer;
              let stateClass =
                "border-border bg-card hover:border-primary/50 hover:bg-lavender/30";
              if (revealed && isCorrect) {
                stateClass =
                  "border-mint-foreground/50 bg-mint/80 text-mint-foreground font-semibold";
              } else if (revealed && selected && !isCorrect) {
                stateClass =
                  "border-destructive bg-blush/80 text-blush-foreground";
              } else if (selected) {
                stateClass =
                  "border-primary bg-lavender text-lavender-foreground font-semibold";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={instantFeedback && currentAnswer !== undefined}
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: opt,
                    }))
                  }
                  className={`flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left text-base transition-all sm:text-sm ${stateClass}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background/80 text-xs font-bold">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {instantFeedback && currentAnswer !== undefined && (
            <div className="mt-4 rounded-xl bg-lavender/45 p-3.5 text-xs text-foreground">
              <strong>Giải thích: </strong>
              {currentQuestion.explanationVi}
            </div>
          )}
        </div>
      )}

      {currentQuestion && (
        <div className="thumb-bar grid grid-cols-[auto_minmax(0,1fr)] gap-2 lg:flex lg:justify-between">
          <Button
            variant="outline"
            className="h-14 px-4 lg:h-9"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            Câu trước
          </Button>
          {currentIdx < questions.length - 1 ? (
            <Button
              className="h-14 text-base lg:h-9 lg:text-sm"
              onClick={() =>
                setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
              }
            >
              Câu tiếp theo
            </Button>
          ) : (
            <Button
              className="h-14 text-base lg:h-9 lg:text-sm"
              onClick={() => void submitExam(answers, questions, secondsLeft)}
            >
              Nộp bài & chấm điểm
            </Button>
          )}
        </div>
      )}

      <div className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap">
        {questions.map((q, idx) => {
          const done = answers[q.id] !== undefined;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`h-11 rounded-lg text-sm font-semibold transition-all sm:h-8 sm:w-8 sm:text-xs ${
                idx === currentIdx
                  ? "bg-primary text-primary-foreground"
                  : done
                    ? "bg-mint text-mint-foreground"
                    : "border border-border bg-card text-muted-foreground hover:border-primary"
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SynonymMatchingView({
  pool,
  onAnswer,
  onComplete,
}: {
  pool: Collocation[];
  onAnswer: (collocationId: string, isCorrect: boolean) => Promise<void>;
  onComplete: (correct: number, total: number) => Promise<void>;
}) {
  const [round, setRound] = useState(0);
  const poolRef = useRef(pool);
  poolRef.current = pool;
  const poolSize = pool.length;

  const [leftPairs, setLeftPairs] = useState<SynonymPair[]>([]);
  const [rightPairs, setRightPairs] = useState<SynonymPair[]>([]);

  useEffect(() => {
    const pairs = buildSynonymPairs(poolRef.current, 6);
    setLeftPairs(pairs);
    setRightPairs(shuffleArray(pairs));
  }, [poolSize, round]);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [wrongRightId, setWrongRightId] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const matchedCount = Object.keys(matchedIds).length;

  function resetRound() {
    setRound((r) => r + 1);
    setSelectedLeftId(null);
    setMatchedIds({});
    setWrongRightId(null);
    setWrongAttempts(0);
    setCompleted(false);
  }

  async function handleRightPick(right: SynonymPair) {
    if (!selectedLeftId || matchedIds[right.id]) return;
    const left = leftPairs.find((p) => p.id === selectedLeftId);
    if (!left) return;

    if (left.id === right.id) {
      const nextMatched = { ...matchedIds, [left.id]: true };
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      await onAnswer(left.collocationId, true);
      if (Object.keys(nextMatched).length === leftPairs.length) {
        setCompleted(true);
        await onComplete(
          Math.max(0, leftPairs.length - wrongAttempts),
          leftPairs.length,
        );
      }
    } else {
      setWrongAttempts((w) => w + 1);
      setWrongRightId(right.id);
      await onAnswer(left.collocationId, false);
      window.setTimeout(() => setWrongRightId(null), 550);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Chọn một <strong>collocation bên trái</strong>, sau đó chọn{" "}
          <strong>từ đồng nghĩa học thuật tương ứng bên phải</strong>.
        </p>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="rounded-full bg-mint px-3 py-1 text-mint-foreground">
            Đã nối: {matchedCount}/{leftPairs.length}
          </span>
          <span className="rounded-full bg-blush px-3 py-1 text-blush-foreground">
            Sai: {wrongAttempts}
          </span>
        </div>
      </div>

      {completed ? (
        <div className="academic-card p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-primary" />
          <h3 className="mt-3 font-serif text-2xl font-bold">
            Hoàn thành vòng nối từ đồng nghĩa!
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Bạn nối đúng cả {leftPairs.length} cặp với {wrongAttempts} lần nhầm.
          </p>
          <div className="mx-auto mt-5 grid max-w-2xl gap-2 text-left sm:grid-cols-2">
            {leftPairs.map((p) => (
              <div
                key={p.id}
                className="rounded-xl bg-muted/60 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-foreground">
                  {p.expression}
                </span>
                <span className="mx-1.5 text-primary">→</span>
                <span className="font-medium text-primary">{p.synonym}</span>
                <div className="text-muted-foreground">{p.vietnamese}</div>
              </div>
            ))}
          </div>
          <Button className="mt-6 gap-1.5" onClick={resetRound}>
            <RefreshCw className="h-4 w-4" /> Chơi vòng mới
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Collocation
            </p>
            {leftPairs.map((p) => {
              const matched = !!matchedIds[p.id];
              const selected = selectedLeftId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => setSelectedLeftId(p.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                    matched
                      ? "border-mint-foreground/30 bg-mint/60 text-mint-foreground opacity-80"
                      : selected
                        ? "border-primary bg-lavender text-lavender-foreground shadow-sm"
                        : "border-border bg-card text-foreground hover:border-primary/50"
                  }`}
                >
                  <span className="font-serif text-base">{p.expression}</span>
                  {matched && <CircleCheck className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Từ đồng nghĩa học thuật
            </p>
            {rightPairs.map((p) => {
              const matched = !!matchedIds[p.id];
              const wrong = wrongRightId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched || !selectedLeftId}
                  onClick={() => void handleRightPick(p)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                    matched
                      ? "border-mint-foreground/30 bg-mint/60 text-mint-foreground opacity-80"
                      : wrong
                        ? "border-destructive bg-blush text-blush-foreground"
                        : selectedLeftId
                          ? "border-border bg-card text-foreground hover:border-primary hover:bg-lavender/40"
                          : "border-border bg-card/70 text-muted-foreground"
                  }`}
                >
                  <span>{p.synonym}</span>
                  {matched && <span className="text-xs">{p.vietnamese}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const PRACTICE_MODES: Array<{
  id: PracticeModeId;
  label: string;
  shortDesc: string;
  icon: LucideIcon;
}> = [
  {
    id: "exam_simulation",
    label: "Thi thử THPTQG",
    shortDesc: "20 câu · 15 phút · thang điểm 10",
    icon: Trophy,
  },
  {
    id: "multiple_choice",
    label: "Trắc nghiệm",
    shortDesc: "Chọn cụm từ theo nghĩa & ngữ cảnh",
    icon: FileQuestion,
  },
  {
    id: "fill_blank",
    label: "Điền khuyết",
    shortDesc: "Hoàn thành câu học thuật",
    icon: PenLine,
  },
  {
    id: "synonym_matching",
    label: "Nối đồng nghĩa",
    shortDesc: "Ghép cụm từ với từ học thuật",
    icon: Link2,
  },
  {
    id: "vi_to_en",
    label: "Việt → Anh",
    shortDesc: "Dịch nghĩa tiếng Việt sang collocation",
    icon: Languages,
  },
  {
    id: "contextual_meaning",
    label: "Ngữ cảnh đoạn văn",
    shortDesc: "Đoán nghĩa cụm từ tô sáng",
    icon: BookOpenCheck,
  },
  {
    id: "error_identification",
    label: "Tìm lỗi sai",
    shortDesc: "Nhận diện bẫy kết hợp từ THPTQG",
    icon: TriangleAlert,
  },
];

export function PracticePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    collocations,
    progressMap,
    recordPracticeAnswer,
    recordPracticeSession,
  } = useLearning();

  const rawMode = searchParams.get("mode") as PracticeModeId | null;
  const mode: PracticeModeId =
    rawMode && PRACTICE_MODES.some((m) => m.id === rawMode)
      ? rawMode
      : "multiple_choice";

  const [topic, setTopic] = useState("all");
  const [focusWeak, setFocusWeak] = useState(
    searchParams.get("focus") === "weak",
  );
  const [seed, setSeed] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [finished, setFinished] = useState(false);

  const pool = useMemo(() => {
    let base = focusWeak
      ? getWeakCollocations(collocations, progressMap)
      : collocations;
    if (base.length < 6) base = collocations;
    if (topic !== "all") {
      const byTopic = base.filter((c) => c.topic === topic);
      if (byTopic.length >= 4) return byTopic;
    }
    return base;
  }, [collocations, progressMap, topic, focusWeak]);

  const poolRef = useRef(pool);
  poolRef.current = pool;
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const totalCols = collocations.length;

  useEffect(() => {
    const currentPool = poolRef.current;
    setQuestions(
      mode === "multiple_choice"
        ? buildMultipleChoiceQuestions(currentPool, 10)
        : mode === "fill_blank"
          ? buildFillBlankQuestions(currentPool, 10)
          : mode === "vi_to_en"
            ? buildViToEnQuestions(currentPool, 10)
            : mode === "contextual_meaning"
              ? buildContextualQuestions(currentPool, 8)
              : mode === "error_identification"
                ? buildErrorIdentificationQuestions(currentPool, 10)
                : [],
    );
    setQIdx(0);
    setSelectedOption(null);
    setTypedInput("");
    setShowHint(false);
    setAnswered(false);
    setWasCorrect(false);
    setCorrectTotal(0);
    setFinished(false);
  }, [mode, topic, focusWeak, seed, totalCols]);

  function selectMode(nextMode?: PracticeModeId) {
    if (nextMode && nextMode !== mode) {
      const next = new URLSearchParams(searchParams);
      next.set("mode", nextMode);
      setSearchParams(next, { replace: true });
    } else {
      setSeed((s) => s + 1);
    }
  }

  const currentQ = questions[qIdx];

  async function handleOptionAnswer(opt: string) {
    if (!currentQ || answered) return;
    const ok = opt === currentQ.correctAnswer;
    setSelectedOption(opt);
    setAnswered(true);
    setWasCorrect(ok);
    if (ok) setCorrectTotal((c) => c + 1);
    await recordPracticeAnswer(currentQ.collocation.id, ok);
  }

  async function handleTypedSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentQ || answered) return;
    const ok = checkViToEnAnswer(typedInput, currentQ.correctAnswer);
    setAnswered(true);
    setWasCorrect(ok);
    if (ok) setCorrectTotal((c) => c + 1);
    await recordPracticeAnswer(currentQ.collocation.id, ok);
  }

  async function handleNextQuestion() {
    if (qIdx + 1 >= questions.length) {
      setFinished(true);
      await recordPracticeSession({
        mode,
        topic: topic === "all" ? null : topic,
        total_questions: questions.length,
        correct_answers: correctTotal,
      });
    } else {
      setQIdx((i) => i + 1);
      setSelectedOption(null);
      setTypedInput("");
      setShowHint(false);
      setAnswered(false);
      setWasCorrect(false);
    }
  }

  function renderHighlightedPassage(passage: string, highlight?: string) {
    if (!highlight) return passage;
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return passage.split(new RegExp(`(${escaped})`, "i")).map((chunk, i) =>
      chunk.toLowerCase() === highlight.toLowerCase() ? (
        <mark
          key={i}
          className="rounded bg-lavender px-1.5 py-0.5 font-semibold text-primary"
        >
          {chunk}
        </mark>
      ) : (
        <span key={i}>{chunk}</span>
      ),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Luyện tập & Thi thử THPTQG
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Làm đề thi thử THPTQG 20 câu bấm giờ, hoặc luyện riêng từng dạng bài hay
            gặp trong đề.
          </p>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:flex-wrap">
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="h-11 w-full sm:h-9 sm:w-[210px]">
              <SelectValue placeholder="Chủ đề" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả 16 chủ đề</SelectItem>
              {TOPICS.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.labelVi}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            size="sm"
            className="h-11 sm:h-8"
            variant={focusWeak ? "default" : "outline"}
            onClick={() => setFocusWeak((v) => !v)}
          >
            {focusWeak ? "Đang ưu tiên Từ yếu" : "Ưu tiên Từ yếu"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/synonym-sprint"
          className="academic-card flex items-center justify-between gap-3 p-3.5 transition-colors hover:border-primary/50 hover:bg-lavender/25"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/60 text-gold-foreground">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Synonym Sprint 60 giây
              </p>
              <p className="text-xs text-muted-foreground">
                Phản xạ nhanh từ đồng nghĩa & né bẫy nhầm lẫn · Streak x3
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/exams"
          className="academic-card flex items-center justify-between gap-3 p-3.5 transition-colors hover:border-primary/50 hover:bg-lavender/25"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lavender text-primary">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Luyện chuyên biệt 4 dạng bài THPT 2026
              </p>
              <p className="text-xs text-muted-foreground">
                Điền ngắn 12 câu · Sắp xếp 5 câu · Điền mệnh đề 5 câu · Đọc hiểu 8/10 câu
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>
      </div>

      <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 xl:grid-cols-7">
        {PRACTICE_MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => selectMode(m.id)}
              aria-pressed={active}
              className={`flex w-[9.5rem] shrink-0 snap-start flex-col items-start rounded-2xl border p-3.5 text-left transition-all sm:w-auto ${
                active
                  ? "border-primary bg-lavender/80 text-lavender-foreground shadow-sm"
                  : m.id === "exam_simulation"
                    ? "border-primary/50 bg-card text-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/40"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  active || m.id === "exam_simulation"
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              />
              <span className="mt-2 text-sm font-semibold">{m.label}</span>
              <span className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                {m.shortDesc}
              </span>
            </button>
          );
        })}
      </div>

      {mode === "synonym_matching" ? (
        <div className="academic-card p-5 sm:p-6">
          <SynonymMatchingView
            pool={pool}
            onAnswer={recordPracticeAnswer}
            onComplete={async (correct, total) => {
              await recordPracticeSession({
                mode: "synonym_matching",
                topic: topic === "all" ? null : topic,
                total_questions: total,
                correct_answers: correct,
              });
            }}
          />
        </div>
      ) : mode === "exam_simulation" ? (
        <ExamSimulationView
          pool={pool}
          onAnswer={recordPracticeAnswer}
          onComplete={async (correct, total, duration) => {
            await recordPracticeSession({
              mode: "exam_simulation",
              topic: topic === "all" ? null : topic,
              total_questions: total,
              correct_answers: correct,
              duration_seconds: duration,
            });
          }}
        />
      ) : finished ? (
        <div className="academic-card mx-auto max-w-xl p-8 text-center">
          <Sparkles className="mx-auto h-11 w-11 text-primary" />
          <h2 className="mt-3 font-serif text-2xl font-bold">
            Hoàn thành bài luyện tập!
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Bạn trả lời đúng{" "}
            <strong>
              {correctTotal}/{questions.length}
            </strong>{" "}
            câu ({Math.round((correctTotal / Math.max(1, questions.length)) * 100)}
            %). Tiến độ từng cụm từ đã được cập nhật tự động vào lịch ôn Spaced
            Repetition.
          </p>
          <Button
            className="mt-6 h-12 w-full gap-1.5 sm:h-9 sm:w-auto"
            onClick={() => selectMode()}
          >
            <RefreshCw className="h-4 w-4" /> Luyện bộ câu hỏi mới
          </Button>
        </div>
      ) : currentQ ? (
        <div className="academic-card mx-auto max-w-3xl space-y-4 p-4 sm:space-y-5 sm:p-8">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <Badge variant="secondary">
              Câu {qIdx + 1} / {questions.length}
            </Badge>
            <span>
              Đúng hiện tại: <strong>{correctTotal}</strong>
            </span>
          </div>

          <Progress
            value={
              ((qIdx + (answered ? 1 : 0)) / Math.max(1, questions.length)) * 100
            }
            className="h-2"
          />

          {currentQ.passage && (
            <div className="rounded-2xl bg-muted/60 p-4 text-sm leading-relaxed text-foreground">
              {renderHighlightedPassage(
                currentQ.passage,
                currentQ.highlightPhrase,
              )}
            </div>
          )}

          {mode === "error_identification" ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blush-foreground">
                Phần gạch chân nào (A, B, C hay D) cần sửa lại cho đúng?
              </p>
              <p className="rounded-2xl bg-blush/35 p-4 font-serif text-lg font-semibold leading-loose text-foreground">
                {(currentQ.segments ?? [{ text: currentQ.prompt }]).map(
                  (seg, idx) =>
                    seg.label ? (
                      <span key={idx}>
                        <span className="underline decoration-2 underline-offset-4">
                          {seg.text}
                        </span>
                        <sup className="ml-0.5 font-sans text-xs font-bold text-primary">
                          ({seg.label})
                        </sup>
                      </span>
                    ) : (
                      <span key={idx}>{seg.text}</span>
                    ),
                )}
              </p>
            </div>
          ) : mode === "vi_to_en" ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Dịch nghĩa tiếng Việt sau sang collocation tiếng Anh phù hợp:
              </p>
              <h2 className="font-serif text-2xl font-bold text-foreground">
                "{currentQ.prompt}"
              </h2>
              <p className="text-xs text-muted-foreground">
                Gợi ý loại từ: {currentQ.collocation.word_type} · Độ khó:{" "}
                {currentQ.collocation.difficulty}
              </p>
            </div>
          ) : (
            <h2 className="font-serif text-lg font-semibold leading-relaxed text-foreground sm:text-xl">
              {currentQ.prompt}
            </h2>
          )}

          {mode === "vi_to_en" ? (
            <form onSubmit={handleTypedSubmit} className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={typedInput}
                  disabled={answered}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder="Nhập cụm collocation tiếng Anh..."
                  className="h-12 text-base"
                  autoCapitalize="none"
                  autoCorrect="off"
                  enterKeyHint="done"
                />
                <Button
                  type="submit"
                  disabled={answered || !typedInput.trim()}
                  className="h-12 shrink-0 text-base sm:text-sm"
                >
                  Kiểm tra
                </Button>
              </div>
              {!answered && (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="min-h-11 text-left text-sm font-medium text-primary hover:underline"
                >
                  {showHint
                    ? `Gợi ý chữ cái đầu: ${currentQ.correctAnswer
                        .split(" ")
                        .map((w) => `${w[0] ?? ""}...`)
                        .join(" ")}`
                    : "Hiện gợi ý chữ cái đầu"}
                </button>
              )}
            </form>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(currentQ.options ?? []).map((opt, idx) => {
                const selected = selectedOption === opt;
                const right = opt === currentQ.correctAnswer;
                let cls =
                  "border-border bg-card hover:border-primary/50 hover:bg-lavender/35";
                if (answered && right) {
                  cls =
                    "border-mint-foreground/50 bg-mint/80 font-semibold text-mint-foreground";
                } else if (answered && selected && !right) {
                  cls = "border-destructive bg-blush/80 text-blush-foreground";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => void handleOptionAnswer(opt)}
                    className={`flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left text-base transition-all sm:text-sm ${cls}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background/80 text-xs font-bold">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {answered && (
            <div
              className={`rounded-2xl p-4 text-sm ${
                wasCorrect
                  ? "bg-mint/70 text-mint-foreground"
                  : "bg-blush/70 text-blush-foreground"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {wasCorrect ? (
                  <CircleCheck className="h-4 w-4" />
                ) : (
                  <CircleX className="h-4 w-4" />
                )}
                {wasCorrect
                  ? "Chính xác!"
                  : `Chưa đúng. Đáp án chuẩn: ${currentQ.correctAnswer}`}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90 sm:text-xs">
                {currentQ.explanationVi}
              </p>
            </div>
          )}

          {answered && (
            <div className="thumb-bar lg:flex lg:justify-end">
              <Button
                className="h-14 w-full gap-1.5 text-base lg:h-9 lg:w-auto lg:text-sm"
                onClick={() => void handleNextQuestion()}
              >
                {qIdx + 1 >= questions.length ? "Xem tổng kết" : "Câu tiếp theo"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
