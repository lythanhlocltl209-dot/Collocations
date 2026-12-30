import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CircleAlert,
  CircleCheck,
  Clock,
  Layers,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Progress,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { TOPIC_LABELS } from "@/data/collocations";
import {
  LEITNER_INTERVAL_DAYS,
  getAccuracyPercent,
  getWeakCollocations,
  isDueForReview,
} from "@/lib/srs";
import { speakEnglish } from "@/lib/tts";

export function ReviewPage() {
  const { collocations, progressMap, setMasteryStatus } = useLearning();
  const [tab, setTab] = useState("weak");

  const weakItems = useMemo(
    () => getWeakCollocations(collocations, progressMap),
    [collocations, progressMap],
  );
  const dueItems = useMemo(
    () => collocations.filter((c) => isDueForReview(progressMap[c.id])),
    [collocations, progressMap],
  );
  const mistakeItems = useMemo(
    () =>
      collocations
        .filter((c) => (progressMap[c.id]?.incorrect_count ?? 0) > 0)
        .sort(
          (a, b) =>
            (progressMap[b.id]?.incorrect_count ?? 0) -
            (progressMap[a.id]?.incorrect_count ?? 0),
        ),
    [collocations, progressMap],
  );
  const bookmarkedItems = useMemo(
    () => collocations.filter((c) => progressMap[c.id]?.bookmarked),
    [collocations, progressMap],
  );

  const visibleItems =
    tab === "weak"
      ? weakItems
      : tab === "due"
        ? dueItems
        : tab === "mistakes"
          ? mistakeItems
          : bookmarkedItems;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            Ôn tập thông minh & Từ yếu
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ưu tiên các cụm từ bạn hay nhầm lẫn hoặc đã đến chu kỳ lặp lại ngắt quãng
            Leitner.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary" className="gap-1.5">
            <Link to="/flashcards?deck=weak">
              <Layers className="h-4 w-4" /> Ôn Flashcard từ yếu
            </Link>
          </Button>
          <Button asChild className="gap-1.5">
            <Link to="/practice?mode=multiple_choice&focus=weak">
              <Target className="h-4 w-4" /> Luyện tập từ yếu ngay
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Cần ưu tiên ôn</span>
            <CircleAlert className="h-4 w-4 text-blush-foreground" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-foreground">
            {weakItems.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Cụm từ yếu hoặc đến hạn
          </p>
        </div>

        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Đến hạn SRS hôm nay</span>
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-foreground">
            {dueItems.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Sẵn sàng củng cố trí nhớ
          </p>
        </div>

        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Từng làm sai</span>
            <CircleAlert className="h-4 w-4 text-destructive" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-foreground">
            {mistakeItems.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Sắp xếp theo số lần sai giảm dần
          </p>
        </div>

        <div className="academic-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Sổ tay đánh dấu</span>
            <Sparkles className="h-4 w-4 text-mint-foreground" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-foreground">
            {bookmarkedItems.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Các cụm từ bạn muốn xem lại
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="weak">Ưu tiên cao ({weakItems.length})</TabsTrigger>
          <TabsTrigger value="due">Đến hạn SRS ({dueItems.length})</TabsTrigger>
          <TabsTrigger value="mistakes">
            Hay làm sai ({mistakeItems.length})
          </TabsTrigger>
          <TabsTrigger value="bookmarked">
            Đã đánh dấu ({bookmarkedItems.length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {visibleItems.length === 0 ? (
        <div className="academic-card py-14 text-center">
          <CircleCheck className="mx-auto h-10 w-10 text-mint-foreground" />
          <h2 className="mt-3 font-serif text-xl font-semibold">
            Danh sách ôn tập này đang trống!
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Khi bạn học Flashcard hoặc làm bài Luyện tập, các cụm từ cần củng cố sẽ tự
            động xuất hiện tại đây với độ chính xác và chu kỳ ôn cụ thể.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button asChild variant="secondary">
              <Link to="/flashcards">Học Flashcard</Link>
            </Button>
            <Button asChild>
              <Link to="/practice">Làm bài luyện tập</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {visibleItems.map((item) => {
            const prog = progressMap[item.id];
            const acc = getAccuracyPercent(prog);
            const box = prog?.leitner_box ?? 1;
            const cycle = LEITNER_INTERVAL_DAYS[box] ?? 1;
            return (
              <div
                key={item.id}
                className="academic-card flex flex-col justify-between gap-3 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className="bg-lavender text-lavender-foreground">
                          {item.difficulty}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {TOPIC_LABELS[item.topic]}
                        </Badge>
                        <Badge className="bg-gold text-gold-foreground text-xs">
                          Hộp {box}/5 · {cycle} ngày
                        </Badge>
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-bold text-foreground">
                        {item.expression}
                      </h3>
                      <p className="text-sm font-medium text-primary">
                        {item.vietnamese_meaning}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => speakEnglish(item.expression)}
                      aria-label="Phát âm"
                    >
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    "{item.example_sentence}"
                  </p>
                </div>

                <div className="space-y-2 border-t border-border/60 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Đúng {prog?.correct_count ?? 0} · Sai{" "}
                      <strong className="text-destructive">
                        {prog?.incorrect_count ?? 0}
                      </strong>
                    </span>
                    <span className="font-semibold text-foreground">
                      Độ chính xác: {acc === null ? "Chưa làm bài" : `${acc}%`}
                    </span>
                  </div>
                  <Progress value={acc ?? 0} className="h-1.5" />
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-muted-foreground">
                      {prog?.next_review_at
                        ? `Lịch ôn tiếp: ${new Date(
                            prog.next_review_at,
                          ).toLocaleDateString("vi-VN")}`
                        : "Chưa lên lịch"}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-7 gap-1 text-xs"
                      onClick={() => void setMasteryStatus(item.id, "mastered")}
                    >
                      <CircleCheck className="h-3.5 w-3.5" /> Đánh dấu đã vững
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
