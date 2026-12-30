import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CircleHelp,
  RotateCw,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/overlays";
import { Label, Progress, Switch } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { TOPICS, TOPIC_LABELS } from "@/data/collocations";
import { shuffleArray } from "@/lib/practice-engine";
import {
  LEITNER_INTERVAL_DAYS,
  getWeakCollocations,
  isDueForReview,
  type FlashcardRating,
} from "@/lib/srs";
import { SpeakButton } from "@/components/SpeakButton";
import {
  playCollocationAudio,
  setAutoPlayFlashcard,
  setSpeechRate,
  stopSpeaking,
  useSpeechState,
} from "@/lib/tts";

export function FlashcardsPage() {
  const [searchParams] = useSearchParams();
  const { collocations, progressMap, recordFlashcardRating, toggleBookmark } =
    useLearning();

  const [deck, setDeck] = useState<string>(searchParams.get("deck") ?? "all");
  const [topic, setTopic] = useState<string>(searchParams.get("topic") ?? "all");
  const [showCloze, setShowCloze] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [index, setIndex] = useState(0);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);
  const speech = useSpeechState();

  const filteredCards = useMemo(() => {
    let list = collocations;
    if (deck === "due") {
      list = collocations.filter((c) => isDueForReview(progressMap[c.id]));
    } else if (deck === "weak") {
      list = getWeakCollocations(collocations, progressMap);
    } else if (deck === "bookmarked") {
      list = collocations.filter((c) => progressMap[c.id]?.bookmarked);
    }
    if (topic !== "all") {
      list = list.filter((c) => c.topic === topic);
    }
    return list;
  }, [collocations, deck, progressMap, topic]);

  const activeDeck = useMemo(() => {
    if (!shuffledIds) return filteredCards;
    const byId = new Map(filteredCards.map((c) => [c.id, c]));
    const ordered = shuffledIds.map((id) => byId.get(id)).filter((c) => !!c);
    return ordered.length > 0 ? ordered : filteredCards;
  }, [filteredCards, shuffledIds]);

  const safeIndex = activeDeck.length > 0 ? Math.min(index, activeDeck.length - 1) : 0;
  const currentCard = activeDeck[safeIndex];
  const currentProgress = currentCard ? progressMap[currentCard.id] : undefined;

  const goNext = useCallback(() => {
    if (activeDeck.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % activeDeck.length);
  }, [activeDeck.length]);

  const goPrev = useCallback(() => {
    if (activeDeck.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + activeDeck.length) % activeDeck.length);
  }, [activeDeck.length]);

  const handleShuffle = useCallback(() => {
    const ids = shuffleArray(filteredCards.map((c) => c.id));
    setShuffledIds(ids);
    setIndex(0);
    setFlipped(false);
    toast.success("Đã xáo trộn bộ thẻ!");
  }, [filteredCards]);

  const handleRate = useCallback(
    async (rating: FlashcardRating) => {
      if (!currentCard) return;
      await recordFlashcardRating(currentCard.id, rating);
      setReviewedInSession((n) => n + 1);
      const msg =
        rating === "easy"
          ? "Đã đẩy lên hộp Leitner tiếp theo!"
          : rating === "difficult"
            ? "Đã lên lịch ôn lại vào ngày mai."
            : "Đã giữ ở hộp 1 để ôn lại ngay.";
      toast.success(msg);
      goNext();
    },
    [currentCard, goNext, recordFlashcardRating],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (flipped && e.key === "1") {
        void handleRate("unknown");
      } else if (flipped && e.key === "2") {
        void handleRate("difficult");
      } else if (flipped && e.key === "3") {
        void handleRate("easy");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flipped, goNext, goPrev, handleRate]);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);

  function handleTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
    swipedRef.current = false;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const start = touchStartRef.current;
    const end = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swipedRef.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
  }

  const cardRef = useRef<HTMLDivElement | null>(null);
  const firstRenderRef = useRef(true);
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (window.matchMedia("(max-width: 1023px)").matches) {
      cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [flipped, safeIndex]);

  // Auto-play pronunciation when moving to a new card if enabled
  const lastAutoPlayedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!speech.autoPlay || !currentCard) return;
    if (lastAutoPlayedIdRef.current === currentCard.id) return;
    lastAutoPlayedIdRef.current = currentCard.id;
    let cancelled = false;
    void playCollocationAudio(currentCard.expression, {
      id: currentCard.id,
      kind: "expr",
      key: `expr:${currentCard.id}`,
    }).then((res) => {
      if (!cancelled && !res.ok && res.error) {
        toast.warning("Không thể tự động phát âm", { description: res.error });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentCard?.id, currentCard?.expression, speech.autoPlay]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const progressPercent =
    activeDeck.length > 0 ? Math.round(((safeIndex + 1) / activeDeck.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:items-end">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Thẻ ghi nhớ Flashcard
          </h1>
          <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
            Hệ thống lặp lại ngắt quãng Leitner (5 hộp: 1 → 3 → 7 → 14 → 30 ngày).
            Phiên này đã ôn <strong>{reviewedInSession}</strong> thẻ.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="h-11 gap-1.5 sm:h-8"
            onClick={handleShuffle}
          >
            <Shuffle className="h-4 w-4" /> Xáo trộn
          </Button>
        </div>
      </div>

      <section className="academic-card flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Select
            value={deck}
            onValueChange={(v) => {
              setDeck(v);
              setIndex(0);
              setShuffledIds(null);
              setFlipped(false);
            }}
          >
            <SelectTrigger className="h-11 w-full sm:h-9 sm:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toàn bộ thư viện</SelectItem>
              <SelectItem value="due">Đến hạn ôn (SRS)</SelectItem>
              <SelectItem value="weak">Từ yếu cần ôn</SelectItem>
              <SelectItem value="bookmarked">Đã đánh dấu</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={topic}
            onValueChange={(v) => {
              setTopic(v);
              setIndex(0);
              setShuffledIds(null);
              setFlipped(false);
            }}
          >
            <SelectTrigger className="h-11 w-full sm:h-9 sm:w-[210px]">
              <SelectValue />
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
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
            <span className="px-2 text-muted-foreground">Tốc độ</span>
            <button
              type="button"
              onClick={() => setSpeechRate(0.8)}
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                speech.rate === 0.8
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              0.8x
            </button>
            <button
              type="button"
              onClick={() => setSpeechRate(1.0)}
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                speech.rate === 1.0
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              1.0x
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="autoplay-toggle"
              checked={speech.autoPlay}
              onCheckedChange={setAutoPlayFlashcard}
            />
            <Label
              htmlFor="autoplay-toggle"
              className="cursor-pointer text-xs text-muted-foreground"
            >
              Tự phát khi sang thẻ mới
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="cloze-toggle"
              checked={showCloze}
              onCheckedChange={setShowCloze}
            />
            <Label
              htmlFor="cloze-toggle"
              className="cursor-pointer text-xs text-muted-foreground"
            >
              Hiện câu gợi ý điền khuyết
            </Label>
          </div>
        </div>
      </section>

      {currentCard ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Thẻ {safeIndex + 1} / {activeDeck.length}
              </span>
              <span>
                Hộp Leitner {currentProgress?.leitner_box ?? 1}/5 (chu kỳ{" "}
                {LEITNER_INTERVAL_DAYS[currentProgress?.leitner_box ?? 1] ?? 1} ngày)
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          <div ref={cardRef} className="perspective-1000 scroll-mt-20">
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                if (swipedRef.current) {
                  swipedRef.current = false;
                  return;
                }
                setFlipped((f) => !f);
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`relative min-h-[380px] w-full touch-pan-y sm:min-h-[340px] cursor-pointer transition-transform duration-500 preserve-3d ${
                flipped ? "rotate-y-180" : ""
              }`}
              aria-label="Lật thẻ flashcard"
            >
              {/* Front */}
              <div className="academic-card absolute inset-0 flex flex-col justify-between overflow-y-auto p-5 sm:p-8 backface-hidden">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-lavender text-lavender-foreground">
                      {currentCard.difficulty}
                    </Badge>
                    <Badge variant="outline">
                      {TOPIC_LABELS[currentCard.topic]}
                    </Badge>
                  </div>
                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <SpeakButton
                      id={currentCard.id}
                      kind="expr"
                      text={currentCard.expression}
                      className="h-11 w-11"
                      ariaLabel="Phát âm cụm từ"
                      stopPropagation
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className={`h-11 w-11 ${
                        currentProgress?.bookmarked ? "text-blush-foreground" : ""
                      }`}
                      onClick={() => void toggleBookmark(currentCard.id)}
                      aria-label="Đánh dấu"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          currentProgress?.bookmarked ? "fill-current" : ""
                        }`}
                      />
                    </Button>
                  </div>
                </div>

                <div className="my-auto py-6 text-center">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Mặt trước · Collocation
                  </p>
                  <h2 className="mt-3 font-serif text-3xl font-bold text-foreground sm:text-4xl">
                    {currentCard.expression}
                  </h2>
                  {showCloze && (
                    <p className="mx-auto mt-5 max-w-xl rounded-2xl bg-lavender/45 px-4 py-3 text-sm italic text-foreground/90">
                      "{currentCard.example_blank}"
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="lg:hidden">
                    Chạm để lật · vuốt trái/phải để đổi thẻ
                  </span>
                  <span className="hidden lg:inline">
                    Nhấn vào thẻ hoặc phím Space để lật xem nghĩa & ví dụ
                  </span>
                </div>
              </div>

              {/* Back */}
              <div className="academic-card absolute inset-0 flex flex-col justify-between overflow-y-auto p-5 sm:p-8 backface-hidden rotate-y-180">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Mặt sau · Giải nghĩa chi tiết
                  </span>
                  <div onClick={(e) => e.stopPropagation()}>
                    <SpeakButton
                      id={currentCard.id}
                      kind="ex"
                      text={currentCard.example_sentence}
                      label="Nghe ví dụ"
                      ariaLabel="Nghe câu ví dụ"
                      stopPropagation
                    />
                  </div>
                </div>

                <div className="my-auto space-y-3 py-2">
                  <div className="text-center">
                    <h3 className="font-serif text-2xl font-bold text-primary">
                      {currentCard.vietnamese_meaning}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {currentCard.english_definition}
                    </p>
                  </div>

                  {currentCard.synonyms.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-xs font-semibold text-foreground">
                        Đồng nghĩa:
                      </span>
                      {currentCard.synonyms.map((syn) => (
                        <Badge key={syn} variant="secondary" className="text-xs">
                          {syn}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="rounded-2xl bg-muted/60 p-3.5 text-sm">
                    <p className="font-medium text-foreground">
                      "{currentCard.example_sentence}"
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {currentCard.vietnamese_example}
                    </p>
                  </div>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                  Đánh giá mức độ ghi nhớ bên dưới
                  <span className="hidden lg:inline"> (phím tắt 1 · 2 · 3)</span>
                </p>
              </div>
            </div>
          </div>

          <div className="thumb-bar flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              className={`grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 lg:flex lg:justify-center ${
                flipped ? "hidden" : "grid"
              }`}
            >
              <Button
                type="button"
                variant="outline"
                onClick={goPrev}
                className="h-14 gap-1.5 px-4 lg:h-9"
                aria-label="Thẻ trước"
              >
                <ArrowLeft className="h-4 w-4" />{" "}
                <span className="hidden lg:inline">Trước</span>
              </Button>
              <Button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="h-14 gap-1.5 text-base lg:h-9 lg:border lg:border-input lg:bg-background lg:text-sm lg:text-foreground lg:hover:bg-accent"
              >
                <RotateCw className="h-4 w-4" /> Lật thẻ
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={goNext}
                className="h-14 gap-1.5 px-4 lg:h-9"
                aria-label="Thẻ tiếp"
              >
                <span className="hidden lg:inline">Tiếp</span>{" "}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div
              className={`grid-cols-3 gap-2 lg:grid ${flipped ? "grid" : "hidden"}`}
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleRate("unknown")}
                className="h-14 gap-1.5 border-blush-foreground/20 bg-blush/60 px-2 text-blush-foreground hover:bg-blush lg:h-9 lg:px-4"
              >
                <X className="h-4 w-4 shrink-0" /> Chưa thuộc
                <span className="hidden lg:inline"> (1)</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleRate("difficult")}
                className="h-14 gap-1.5 border-gold-foreground/20 bg-gold/70 px-2 text-gold-foreground hover:bg-gold lg:h-9 lg:px-4"
              >
                <CircleHelp className="h-4 w-4 shrink-0" /> Khó
                <span className="hidden lg:inline"> (2)</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleRate("easy")}
                className="h-14 gap-1.5 border-mint-foreground/20 bg-mint/80 px-2 text-mint-foreground hover:bg-mint lg:h-9 lg:px-4"
              >
                <Check className="h-4 w-4 shrink-0" /> Dễ
                <span className="hidden lg:inline"> (3)</span>
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="academic-card py-16 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-3 font-serif text-xl font-semibold">
            Không có thẻ nào trong bộ lọc này
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tuyệt vời nếu bạn đã hoàn thành hết thẻ đến hạn! Chuyển sang "Toàn bộ thư
            viện" để tiếp tục mở rộng vốn từ.
          </p>
          <Button
            className="mt-4"
            onClick={() => {
              setDeck("all");
              setTopic("all");
            }}
          >
            Học toàn bộ thư viện
          </Button>
        </div>
      )}
    </div>
  );
}
