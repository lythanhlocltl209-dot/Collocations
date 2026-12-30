import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CircleX,
  Headphones,
  Lightbulb,
  Lock,
  Sparkles,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import type { Collocation } from "@/data/collocations";
import { idbGetAllLearnedLogs } from "@/lib/db";
import { checkViToEnAnswer, shuffleArray } from "@/lib/practice-engine";
import { loadSettings, subscribeSettings, updateSettings } from "@/lib/settings";
import { formatDateKey, getWeaknessPriority } from "@/lib/srs";
import { playCollocationAudio } from "@/lib/tts";

type GateChallengeMode = "vi_to_en" | "audio_to_en" | "choice_vi";

interface GateChallengeItem {
  collocation: Collocation;
  mode: GateChallengeMode;
  options: string[];
}

function buildHintText(col: Collocation): string {
  const words = col.expression.trim().split(/\s+/);
  const masked = words
    .map((w) => (w.length <= 2 ? w : `${w[0]}${"_".repeat(Math.min(4, w.length - 1))}`))
    .join(" ");
  return `Gợi ý (${words.length} từ): ${masked} · Câu ví dụ: "${col.example_blank}"`;
}

export function DailyVocabGate() {
  const { authReady, collocations, progressMap, recordPracticeAnswer } = useLearning();
  const [settings, setSettings] = useState(() => loadSettings());
  const [items, setItems] = useState<GateChallengeItem[]>([]);
  const [open, setOpen] = useState(false);

  const [queueIndex, setQueueIndex] = useState(0);
  const [passedIds, setPassedIds] = useState<Set<string>>(() => new Set());
  const [typedAnswer, setTypedAnswer] = useState("");
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">("idle");
  const [hintShown, setHintShown] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => subscribeSettings(() => setSettings(loadSettings())), []);

  useEffect(() => {
    if (!authReady || !settings.gateEnabled) {
      setOpen(false);
      return;
    }

    const today = formatDateKey();
    if (settings.lastGatePassedDate === today) {
      setOpen(false);
      return;
    }

    let active = true;
    async function checkGate() {
      const logs = await idbGetAllLearnedLogs();
      if (!active) return;

      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = formatDateKey(yesterdayDate);

      // Unique collocationIds learned on strictly prior days
      const latestDateById = new Map<string, string>();
      for (const entry of logs) {
        if (entry.learnedDate < today) {
          const prev = latestDateById.get(entry.collocationId);
          if (!prev || entry.learnedDate > prev) {
            latestDateById.set(entry.collocationId, entry.learnedDate);
          }
        }
      }

      if (latestDateById.size === 0) {
        setOpen(false);
        return;
      }

      const byId = new Map(collocations.map((c) => [c.id, c]));
      const candidates: Array<{ col: Collocation; score: number }> = [];
      latestDateById.forEach((learnedDate, colId) => {
        const col = byId.get(colId);
        if (!col) return;
        const yesterdayBonus = learnedDate === yesterday ? 120 : 0;
        const weakness = getWeaknessPriority(progressMap[colId]);
        candidates.push({ col, score: yesterdayBonus + weakness });
      });

      if (candidates.length === 0) {
        setOpen(false);
        return;
      }

      candidates.sort((a, b) => b.score - a.score);
      const targetCount = Math.min(settings.gateMinWords, candidates.length);
      const picked = candidates.slice(0, targetCount).map((c) => c.col);
      const modes: GateChallengeMode[] = ["vi_to_en", "audio_to_en", "choice_vi"];

      const deck: GateChallengeItem[] = shuffleArray(picked).map((col, idx) => {
        const mode = modes[idx % modes.length];
        const distractors = shuffleArray(
          collocations.filter((x) => x.id !== col.id),
        )
          .slice(0, 3)
          .map((d) => d.vietnamese_meaning);
        return {
          collocation: col,
          mode,
          options: shuffleArray([col.vietnamese_meaning, ...distractors]),
        };
      });

      setItems(deck);
      setPassedIds(new Set());
      setQueueIndex(0);
      setTypedAnswer("");
      setFeedback("idle");
      setHintShown(false);
      setAttempts(0);
      setOpen(true);
    }

    void checkGate();
    return () => {
      active = false;
    };
  }, [authReady, settings.gateEnabled, settings.lastGatePassedDate, settings.gateMinWords]);

  const currentItem = items[queueIndex];

  // Auto-play audio on audio_to_en challenge
  useEffect(() => {
    if (!open || !currentItem || currentItem.mode !== "audio_to_en") return;
    const t = window.setTimeout(() => {
      void playCollocationAudio(currentItem.collocation.expression, {
        id: currentItem.collocation.id,
        kind: "expr",
      });
    }, 250);
    return () => window.clearTimeout(t);
  }, [open, currentItem]);

  const progressPct = useMemo(
    () => (items.length ? (passedIds.size / items.length) * 100 : 0),
    [items.length, passedIds.size],
  );

  if (!open || !currentItem) return null;

  async function completeIfAllPassed(nextPassed: Set<string>) {
    if (nextPassed.size >= items.length) {
      updateSettings({ lastGatePassedDate: formatDateKey() });
      setOpen(false);
      toast.success("Xuất sắc! Bạn đã mở khóa thành công mục tiêu học hôm nay.");
      return true;
    }
    return false;
  }

  async function handleCheckAnswer(isCorrect: boolean) {
    setAttempts((a) => a + 1);
    if (isCorrect) {
      setFeedback("correct");
      const nextPassed = new Set(passedIds);
      nextPassed.add(currentItem.collocation.id);
      setPassedIds(nextPassed);
      await recordPracticeAnswer(currentItem.collocation.id, attempts === 0);

      window.setTimeout(async () => {
        const done = await completeIfAllPassed(nextPassed);
        if (!done) {
          setQueueIndex((i) => (i + 1) % items.length);
          setTypedAnswer("");
          setFeedback("idle");
          setHintShown(false);
          setAttempts(0);
        }
      }, 650);
    } else {
      setFeedback("wrong");
      setHintShown(true);
    }
  }

  async function playAudio(rate: 0.8 | 1.0) {
    const res = await playCollocationAudio(currentItem.collocation.expression, {
      id: currentItem.collocation.id,
      kind: "expr",
      rate,
    });
    if (!res.ok) {
      toast.warning(
        "Trình duyệt không phát được âm thanh lúc này — bạn xem gợi ý câu ví dụ nhé.",
      );
      setHintShown(true);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Cổng mở khóa từ vựng cũ đầu ngày"
    >
      <div className="academic-card w-full max-w-lg space-y-5 p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Badge className="gap-1 bg-primary text-primary-foreground">
              <Lock className="h-3 w-3" /> Cổng mở khóa đầu ngày
            </Badge>
            <h2 className="mt-2 font-serif text-2xl font-bold text-foreground">
              Ôn nhanh {items.length} từ đã học
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Hoàn thành đúng toàn bộ để mở khóa ứng dụng hôm nay (ưu tiên từ học hôm qua &
              từ hay sai).
            </p>
          </div>
          <span className="shrink-0 font-mono text-sm font-bold text-primary">
            {passedIds.size}/{items.length}
          </span>
        </div>

        <Progress value={progressPct} className="h-2" />

        <div className="rounded-2xl border border-border bg-muted/35 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="text-[11px]">
              {currentItem.mode === "vi_to_en"
                ? "Dạng 1 · Nhìn nghĩa → gõ tiếng Anh"
                : currentItem.mode === "audio_to_en"
                  ? "Dạng 2 · Nghe phát âm → gõ tiếng Anh"
                  : "Dạng 3 · Chọn nghĩa tiếng Việt đúng"}
            </Badge>
            <Badge variant="outline" className="text-[11px]">
              {currentItem.collocation.difficulty}
            </Badge>
          </div>

          {currentItem.mode === "vi_to_en" && (
            <div className="space-y-3">
              <p className="font-serif text-xl font-bold text-foreground">
                "{currentItem.collocation.vietnamese_meaning}"
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleCheckAnswer(
                    checkViToEnAnswer(typedAnswer, currentItem.collocation.expression),
                  );
                }}
                className="space-y-2.5"
              >
                <Input
                  autoFocus
                  value={typedAnswer}
                  onChange={(e) => {
                    setTypedAnswer(e.target.value);
                    if (feedback === "wrong") setFeedback("idle");
                  }}
                  placeholder="Gõ cụm collocation tiếng Anh..."
                  className="h-11 text-base"
                />
                <Button type="submit" className="w-full" disabled={!typedAnswer.trim()}>
                  Kiểm tra đáp án
                </Button>
              </form>
            </div>
          )}

          {currentItem.mode === "audio_to_en" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void playAudio(1.0)}
                  className="gap-1.5"
                >
                  <Volume2 className="h-4 w-4" /> Nghe (1.0x)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void playAudio(0.8)}
                  className="gap-1.5"
                >
                  <Headphones className="h-4 w-4" /> Nghe chậm (0.8x)
                </Button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleCheckAnswer(
                    checkViToEnAnswer(typedAnswer, currentItem.collocation.expression),
                  );
                }}
                className="space-y-2.5"
              >
                <Input
                  autoFocus
                  value={typedAnswer}
                  onChange={(e) => {
                    setTypedAnswer(e.target.value);
                    if (feedback === "wrong") setFeedback("idle");
                  }}
                  placeholder="Nghe và gõ lại cụm từ tiếng Anh..."
                  className="h-11 text-base"
                />
                <Button type="submit" className="w-full" disabled={!typedAnswer.trim()}>
                  Kiểm tra đáp án
                </Button>
              </form>
            </div>
          )}

          {currentItem.mode === "choice_vi" && (
            <div className="space-y-3">
              <div>
                <p className="font-serif text-xl font-bold text-primary">
                  {currentItem.collocation.expression}
                </p>
                <p className="mt-1 text-xs italic text-muted-foreground">
                  "{currentItem.collocation.example_sentence}"
                </p>
              </div>
              <div className="grid gap-2">
                {currentItem.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      void handleCheckAnswer(
                        opt === currentItem.collocation.vietnamese_meaning,
                      )
                    }
                    className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-sm font-medium transition-colors hover:border-primary hover:bg-lavender/40"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {feedback === "correct" && (
          <div className="flex items-center gap-2 rounded-xl bg-mint px-3.5 py-2.5 text-sm font-semibold text-mint-foreground">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Chính xác! "{currentItem.collocation.expression}" —{" "}
            {currentItem.collocation.vietnamese_meaning}
          </div>
        )}

        {feedback === "wrong" && (
          <div className="flex items-start gap-2 rounded-xl bg-blush px-3.5 py-2.5 text-xs text-blush-foreground">
            <CircleX className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Chưa chính xác! Xem gợi ý bên dưới và thử lại để qua cửa nhé.</span>
          </div>
        )}

        {hintShown && (
          <div className="flex items-start gap-2 rounded-xl border border-gold-foreground/25 bg-gold/45 px-3.5 py-2.5 text-xs text-gold-foreground">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{buildHintText(currentItem.collocation)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Có thể chỉnh 3–10 từ hoặc tắt cổng này trong Cài đặt.
          </span>
        </div>
      </div>
    </div>
  );
}
