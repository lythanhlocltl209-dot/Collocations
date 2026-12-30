import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookmarkPlus,
  CheckCircle2,
  CircleX,
  Clock,
  Loader2,
  NotebookPen,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLearning } from "@/context/LearningContext";
import {
  deleteErrorNotebookItem,
  loadErrorNotebookAsync,
  reviewErrorNotebookItem,
  type ErrorNotebookEntry,
} from "@/lib/exam-storage";
import {
  buildThreePointExplanation,
  EXAM_PART_META,
  OPTION_LABELS,
} from "@/types/exam";

export function ErrorNotebookPage() {
  const { saveVocabToFlashcard } = useLearning();
  const [entries, setEntries] = useState<ErrorNotebookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"due" | "upcoming" | "mastered">("due");
  const [pickedById, setPickedById] = useState<Record<string, number>>({});

  async function refresh() {
    const list = await loadErrorNotebookAsync();
    setEntries(list);
    setLoading(false);
  }

  useEffect(() => {
    void refresh();
  }, []);

  const nowMs = Date.now();
  const grouped = useMemo(() => {
    const due: ErrorNotebookEntry[] = [];
    const upcoming: ErrorNotebookEntry[] = [];
    const mastered: ErrorNotebookEntry[] = [];
    for (const e of entries) {
      if (e.mastered) mastered.push(e);
      else if (new Date(e.nextReviewAt).getTime() <= nowMs) due.push(e);
      else upcoming.push(e);
    }
    return { due, upcoming, mastered };
  }, [entries, nowMs]);

  const activeList =
    tab === "due" ? grouped.due : tab === "upcoming" ? grouped.upcoming : grouped.mastered;

  async function handleAnswer(entry: ErrorNotebookEntry, optIdx: number) {
    if (pickedById[entry.id] !== undefined) return;
    setPickedById((prev) => ({ ...prev, [entry.id]: optIdx }));
    const isCorrect = optIdx === entry.question.correctIndex;
    const updated = await reviewErrorNotebookItem(entry, isCorrect);
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? updated : e)));
    toast.success(
      isCorrect
        ? updated.mastered
          ? "Bạn đã làm chủ câu hỏi này sau 3 lần đúng liên tiếp!"
          : `Đúng rồi! Lịch ôn tiếp theo: ${updated.box === 2 ? "3 ngày" : "7 ngày"} nữa.`
        : "Chưa đúng — câu hỏi quay về mức 1 ngày để ôn lại sớm hơn.",
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            Sổ tay lỗi sai (SRS 1–3–7 ngày)
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tự động gom mọi câu làm sai từ các đề thi thử. Làm đúng 3 lần liên tiếp theo
            chu kỳ 1 – 3 – 7 ngày để đánh dấu thành thạo.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/exams">Mở Kho đề 2026</Link>
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setTab("due")}
          className={`academic-card p-4 text-left transition-all ${
            tab === "due" ? "border-primary bg-lavender/40" : ""
          }`}
        >
          <p className="text-xs font-medium text-muted-foreground">Đến hạn ôn ngay</p>
          <p className="mt-1 font-serif text-2xl font-bold text-primary">
            {grouped.due.length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`academic-card p-4 text-left transition-all ${
            tab === "upcoming" ? "border-primary bg-lavender/40" : ""
          }`}
        >
          <p className="text-xs font-medium text-muted-foreground">Chờ chu kỳ sau</p>
          <p className="mt-1 font-serif text-2xl font-bold text-foreground">
            {grouped.upcoming.length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab("mastered")}
          className={`academic-card p-4 text-left transition-all ${
            tab === "mastered" ? "border-primary bg-lavender/40" : ""
          }`}
        >
          <p className="text-xs font-medium text-muted-foreground">Đã khắc phục</p>
          <p className="mt-1 font-serif text-2xl font-bold text-mint-foreground">
            {grouped.mastered.length}
          </p>
        </button>
      </div>

      {loading ? (
        <div className="academic-card flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải Sổ tay lỗi sai...
        </div>
      ) : activeList.length === 0 ? (
        <div className="academic-card py-14 text-center">
          <NotebookPen className="mx-auto h-9 w-9 text-muted-foreground" />
          <p className="mt-3 font-serif text-lg font-semibold">
            {tab === "due"
              ? "Không có câu lỗi sai nào đến hạn hôm nay!"
              : "Chưa có câu hỏi nào trong mục này."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Khi làm đề thi thử tại Kho đề 2026, mọi câu sai sẽ tự động được lưu tại đây.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((entry) => {
            const picked = pickedById[entry.id];
            const answered = picked !== undefined;
            const threePoint = buildThreePointExplanation(entry.question);

            return (
              <article key={entry.id} className="academic-card space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className="bg-lavender text-lavender-foreground text-xs">
                      {EXAM_PART_META[entry.partType]?.compactLabel ?? entry.partType}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Mức {entry.box}/3 · Chuỗi đúng: {entry.correctStreak}/3
                    </Badge>
                    <Badge className="bg-blush text-blush-foreground text-xs">
                      Sai {entry.wrongCount} lần
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(entry.nextReviewAt).toLocaleDateString("vi-VN")}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      onClick={async () => {
                        await deleteErrorNotebookItem(entry.id);
                        setEntries((prev) => prev.filter((x) => x.id !== entry.id));
                      }}
                      aria-label="Xóa khỏi sổ tay lỗi sai"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="text-xs font-medium text-muted-foreground">
                  Nguồn: {entry.examTitle}
                </p>

                {entry.passage.content.trim().length > 0 && (
                  <div className="max-h-40 overflow-y-auto rounded-xl border border-border bg-muted/25 p-3 text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap">
                    {entry.passage.content}
                  </div>
                )}

                <p className="rounded-xl bg-muted/35 p-3 text-sm font-medium text-foreground whitespace-pre-wrap">
                  {entry.question.prompt}
                </p>

                <div className="grid gap-2 sm:grid-cols-2">
                  {entry.question.options.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isRight = entry.question.correctIndex === oIdx;
                    let cls =
                      "border-border bg-card hover:border-primary/50 hover:bg-lavender/30";
                    if (answered && isRight) {
                      cls = "border-mint-foreground/50 bg-mint text-mint-foreground font-semibold";
                    } else if (answered && isPicked && !isRight) {
                      cls = "border-destructive bg-blush text-blush-foreground";
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => void handleAnswer(entry, oIdx)}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition-all ${cls}`}
                      >
                        <span className="font-bold">{OPTION_LABELS[oIdx]}.</span>
                        <span className="flex-1">{opt}</span>
                        {answered && isRight && (
                          <CircleX className="hidden" />
                        )}
                        {answered && isRight && (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="space-y-2 rounded-xl border border-primary/25 bg-lavender/20 p-3.5 text-xs">
                    <p>
                      <strong className="text-mint-foreground">(1) Dẫn chứng: </strong>
                      <span className="italic">"{threePoint.evidence}"</span>
                    </p>
                    <p>
                      <strong className="text-primary">(2) Vì sao đúng: </strong>
                      {threePoint.rationale}
                    </p>
                    {threePoint.distractors.length > 0 && (
                      <div>
                        <strong className="text-blush-foreground">
                          (3) Lý do loại 3 phương án nhiễu:
                        </strong>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                          {threePoint.distractors.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {entry.question.keyVocab.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {entry.question.keyVocab.map((v) => (
                          <Button
                            key={v.expression}
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="h-7 gap-1 text-[11px]"
                            onClick={() => void saveVocabToFlashcard(v)}
                          >
                            <BookmarkPlus className="h-3 w-3" /> Lưu "{v.expression}"
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
