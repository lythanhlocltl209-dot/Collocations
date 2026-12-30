import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Play, RotateCcw, Timer, Trophy, Zap } from "lucide-react";
import { toast } from "sonner";
import { SpeakButton } from "@/components/SpeakButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import {
  buildSynonymSprintQuestions,
  type SynonymSprintQuestion,
} from "@/lib/practice-engine";
import { loadSettings, updateSettings } from "@/lib/settings";

const SPRINT_SECONDS = 60;

export function SynonymSprintPage() {
  const { collocations, recordPracticeAnswer, recordPracticeSession } = useLearning();
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [deck, setDeck] = useState<SynonymSprintQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SPRINT_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [bestScore, setBestScore] = useState(() => loadSettings().synonymSprintBest);
  const [lastFlash, setLastFlash] = useState<"none" | "ok" | "bad">("none");

  const finishedRef = useRef(false);
  const statsRef = useRef({ score: 0, correct: 0, wrong: 0 });
  statsRef.current = { score, correct: correctCount, wrong: wrongCount };

  const startGame = () => {
    const built = buildSynonymSprintQuestions(collocations, 60);
    setDeck(built);
    setIndex(0);
    setTimeLeft(SPRINT_SECONDS);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setLastFlash("none");
    finishedRef.current = false;
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!finishedRef.current) {
            finishedRef.current = true;
            setPhase("done");
            const finalScore = statsRef.current.score;
            if (finalScore > bestScore) {
              setBestScore(finalScore);
              updateSettings({ synonymSprintBest: finalScore });
              toast.success(`Kỷ lục mới Synonym Sprint: ${finalScore} điểm!`);
            }
            void recordPracticeSession({
              mode: "synonym_sprint",
              topic: "Synonym Sprint 60s",
              total_questions: statsRef.current.correct + statsRef.current.wrong,
              correct_answers: statsRef.current.correct,
              duration_seconds: SPRINT_SECONDS,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, bestScore, recordPracticeSession]);

  const current = deck[index];
  const multiplier = useMemo(() => (streak >= 8 ? 3 : streak >= 4 ? 2 : 1), [streak]);

  const handlePick = (option: string) => {
    if (!current || phase !== "playing") return;
    const isCorrect = option === current.correctAnswer;
    void recordPracticeAnswer(current.collocation.id, isCorrect);

    if (isCorrect) {
      const nextStreak = streak + 1;
      const nextMult = nextStreak >= 8 ? 3 : nextStreak >= 4 ? 2 : 1;
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setScore((s) => s + 10 * nextMult);
      setCorrectCount((c) => c + 1);
      setLastFlash("ok");
    } else {
      setStreak(0);
      setWrongCount((w) => w + 1);
      setLastFlash("bad");
    }

    if (index + 1 < deck.length) {
      setIndex((i) => i + 1);
    } else {
      setDeck((prev) => [...prev, ...buildSynonymSprintQuestions(collocations, 30)]);
      setIndex((i) => i + 1);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge className="gap-1 bg-gold text-gold-foreground">
            <Zap className="h-3 w-3" /> Synonym Sprint · 60 giây
          </Badge>
          <h1 className="mt-2 font-serif text-3xl font-bold text-foreground">
            Đua tốc độ Đồng nghĩa & Bẫy thi
          </h1>
          <p className="text-sm text-muted-foreground">
            Tránh bẫy cụm dễ nhầm lẫn (<code className="text-xs">commonly_confused</code>) và
            bắt đúng đồng nghĩa thật nhanh để nhân hệ số combo!
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/practice">Tất cả chế độ</Link>
        </Button>
      </div>

      {phase === "ready" && (
        <section className="academic-card space-y-5 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lavender text-primary">
            <Timer className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Kỷ lục hiện tại của bạn</p>
            <p className="font-serif text-4xl font-bold text-primary">{bestScore} điểm</p>
          </div>
          <p className="mx-auto max-w-md text-xs text-muted-foreground">
            Trả lời liên tiếp đúng 4 câu để nhân <strong>x2</strong>, đúng 8 câu để nhân{" "}
            <strong>x3</strong> điểm. Sai sẽ reset combo về x1!
          </p>
          <Button size="lg" onClick={startGame} className="gap-2">
            <Play className="h-4 w-4" /> Bắt đầu 60 giây ngay
          </Button>
        </section>
      )}

      {phase === "playing" && current && (
        <section className="academic-card space-y-5 p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 px-3 py-1.5 font-mono text-base font-bold">
                <Timer className="h-4 w-4 text-primary" />
                {timeLeft}s
              </div>
              <Badge className="gap-1 bg-primary text-primary-foreground">
                <Flame className="h-3 w-3" /> {streak} · x{multiplier}
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Điểm</p>
              <p className="font-serif text-2xl font-bold text-foreground">{score}</p>
            </div>
          </div>

          <Progress value={(timeLeft / SPRINT_SECONDS) * 100} className="h-2" />

          <div
            className={`rounded-2xl border p-5 text-center transition-colors ${
              lastFlash === "ok"
                ? "border-mint-foreground/40 bg-mint/25"
                : lastFlash === "bad"
                  ? "border-destructive/40 bg-blush/25"
                  : "border-border bg-muted/25"
            }`}
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Chọn từ / cụm ĐỒNG NGHĨA gần nhất với:
            </p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <h2 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
                {current.prompt}
              </h2>
              <SpeakButton
                id={current.collocation.id}
                kind="expr"
                text={current.prompt}
                size="xs"
                ariaLabel="Phát âm"
              />
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {current.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handlePick(opt)}
                className="rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-medium transition-all hover:border-primary hover:bg-lavender/50 active:scale-[0.99]"
              >
                {opt}
              </button>
            ))}
          </div>
        </section>
      )}

      {phase === "done" && (
        <section className="academic-card space-y-5 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold text-gold-foreground">
            <Trophy className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Hết 60 giây!
            </p>
            <h2 className="mt-1 font-serif text-4xl font-bold text-primary">
              {score} điểm
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Đúng <strong>{correctCount}</strong> · Sai <strong>{wrongCount}</strong> · Combo
              cao nhất: <strong>x{maxStreak >= 8 ? 3 : maxStreak >= 4 ? 2 : 1}</strong> ({maxStreak} câu) · Kỷ lục: <strong>{bestScore}</strong>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={startGame} className="gap-1.5">
              <RotateCcw className="h-4 w-4" /> Chơi lại ngay
            </Button>
            <Button asChild variant="outline">
              <Link to="/">Về Dashboard</Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
