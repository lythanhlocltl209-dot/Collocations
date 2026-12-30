import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Copy,
  Download,
  FileJson,
  LayoutGrid,
  List,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/overlays";
import { Label } from "@/components/ui/primitives";
import {
  useLearning,
  type NewCollocationInput,
} from "@/context/LearningContext";
import {
  DIFFICULTIES,
  TOPICS,
  TOPIC_LABELS,
  type Collocation,
  type Difficulty,
  type TopicId,
} from "@/data/collocations";
import { SAMPLE_EXAM_2026 } from "@/data/sample-exam-2026";
import { fillMissingCollocationsWithAi } from "@/lib/ai-service";
import { loadUserExamsAsync } from "@/lib/exam-storage";
import {
  COLLOCATIONS_JSON_SCHEMA_TEXT,
  SAMPLE_COLLOCATIONS_JSON_TEMPLATE,
  downloadJsonFile,
  exportFullBackupJson,
  validateCollocationsJsonText,
  type ImportedCollocationDraft,
} from "@/lib/json-validators";
import type { CollocationProgress } from "@/lib/srs";
import { SpeakButton } from "@/components/SpeakButton";

const DIFFICULTY_BADGE_CLASSES: Record<Difficulty, string> = {
  B2: "bg-mint text-mint-foreground border-transparent",
  "B2+": "bg-lavender text-lavender-foreground border-transparent",
  C1: "bg-blush text-blush-foreground border-transparent",
  "C1+": "bg-gold text-gold-foreground border-transparent",
};

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  B2: 1,
  "B2+": 2,
  C1: 3,
  "C1+": 4,
};

function CollocationCard({
  item,
  progress,
  expandable = true,
  defaultExpanded = false,
  onBookmark,
  onToggleMastered,
  onEdit,
  onDelete,
}: {
  item: Collocation;
  progress?: CollocationProgress;
  expandable?: boolean;
  defaultExpanded?: boolean;
  onBookmark: (id: string) => void;
  onToggleMastered: (id: string, currentlyMastered: boolean) => void;
  onEdit?: (item: Collocation) => void;
  onDelete?: (item: Collocation) => void;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const bookmarked = progress?.bookmarked ?? false;
  const mastered = progress?.status === "mastered";

  return (
    <article className="academic-card flex flex-col justify-between p-4 transition-all hover:border-primary/40">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              className={
                DIFFICULTY_BADGE_CLASSES[item.difficulty] ??
                "bg-lavender text-lavender-foreground"
              }
            >
              {item.difficulty}
            </Badge>
            <Badge
              variant="outline"
              className="text-xs font-normal text-muted-foreground"
            >
              {TOPIC_LABELS[item.topic] ?? item.topic}
            </Badge>
            {item.is_custom && (
              <Badge variant="secondary" className="text-xs">
                Cá nhân
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            <SpeakButton
              id={item.id}
              kind="expr"
              text={item.expression}
              className="h-8 w-8 rounded-full text-muted-foreground hover:bg-lavender hover:text-primary"
              ariaLabel={`Nghe phát âm ${item.expression}`}
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={`h-8 w-8 rounded-full ${
                bookmarked
                  ? "bg-blush text-blush-foreground"
                  : "text-muted-foreground hover:bg-blush/60"
              }`}
              onClick={() => onBookmark(item.id)}
              aria-label={bookmarked ? "Bỏ đánh dấu" : "Đánh dấu cụm từ"}
              title={bookmarked ? "Bỏ đánh dấu" : "Lưu vào sổ tay"}
            >
              <Bookmark
                className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`}
              />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={`h-8 w-8 rounded-full ${
                mastered
                  ? "bg-mint text-mint-foreground"
                  : "text-muted-foreground hover:bg-mint/70"
              }`}
              onClick={() => onToggleMastered(item.id, mastered)}
              aria-label={
                mastered ? "Bỏ đánh dấu thành thạo" : "Đánh dấu đã thành thạo"
              }
              title={mastered ? "Đã thành thạo" : "Đánh dấu đã thuộc"}
            >
              <CircleCheck
                className={`h-4 w-4 ${mastered ? "fill-current" : ""}`}
              />
            </Button>
          </div>
        </div>

        <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-foreground">
          {item.expression}
        </h3>
        <p className="mt-1 text-sm font-medium text-primary">
          {item.vietnamese_meaning}
        </p>

        {item.synonyms.length > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground/80">Đồng nghĩa: </span>
            {item.synonyms.join(" · ")}
          </p>
        )}

        {expanded && (
          <div className="mt-3 space-y-2.5 border-t border-border/70 pt-3 text-xs leading-relaxed">
            <div>
              <span className="font-semibold text-foreground">
                Định nghĩa (EN):{" "}
              </span>
              <span className="text-muted-foreground">
                {item.english_definition}
              </span>
            </div>

            <div className="rounded-xl bg-muted/60 p-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-foreground">
                  "{item.example_sentence}"
                </p>
                <SpeakButton
                  id={item.id}
                  kind="ex"
                  text={item.example_sentence}
                  size="xs"
                  ariaLabel="Nghe câu ví dụ"
                />
              </div>
              <p className="mt-1 text-muted-foreground">
                {item.vietnamese_example}
              </p>
            </div>

            {item.commonly_confused.length > 0 && (
              <div className="rounded-lg bg-blush/50 px-2.5 py-1.5 text-blush-foreground">
                <span className="font-semibold">Hay nhầm lẫn: </span>
                {item.commonly_confused.join(", ")}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>Loại: {item.word_type}</span>
              <span>Cấp độ lộ trình: Cấp {item.level}</span>
            </div>
          </div>
        )}
      </div>

      {(expandable || (item.is_custom && (onEdit || onDelete))) && (
        <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5">
          {expandable ? (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              {expanded ? (
                <>
                  Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Xem ví dụ & bẫy thi <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          ) : (
            <span />
          )}

          {item.is_custom && (onEdit || onDelete) && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => onEdit(item)}
                  aria-label="Sửa cụm từ"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              )}
              {onDelete && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive hover:bg-destructive/10"
                  onClick={() => onDelete(item)}
                  aria-label="Xóa cụm từ"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function CustomCollocationDialog({
  open,
  onOpenChange,
  initial,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: Collocation | null;
  onSubmit: (data: NewCollocationInput) => Promise<void>;
}) {
  const [expression, setExpression] = useState("");
  const [vietnameseMeaning, setVietnameseMeaning] = useState("");
  const [englishDefinition, setEnglishDefinition] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");
  const [vietnameseExample, setVietnameseExample] = useState("");
  const [exampleBlank, setExampleBlank] = useState("");
  const [synonymsText, setSynonymsText] = useState("");
  const [confusedText, setConfusedText] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("B2+");
  const [topic, setTopic] = useState<TopicId>("Academic verb phrases");
  const [wordType, setWordType] = useState("Verb + Noun");
  const [level, setLevel] = useState(2);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  async function handleAiSuggest() {
    const expr = expression.trim();
    if (expr.length < 2) {
      setErrorMsg("Bạn gõ cụm từ tiếng Anh trước, rồi bấm để AI viết giúp nhé.");
      return;
    }
    setErrorMsg(null);
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "suggest_collocation", expression: expr }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok || !data?.suggestion) {
        setErrorMsg(data?.error || "Không gọi được AI lúc này. Bạn thử lại sau nhé.");
        return;
      }
      const s = data.suggestion;
      setVietnameseMeaning(s.vietnamese_meaning ?? "");
      setEnglishDefinition(s.english_definition ?? "");
      setExampleSentence(s.example_sentence ?? "");
      setVietnameseExample(s.vietnamese_example ?? "");
      setExampleBlank(s.example_blank ?? "");
      setSynonymsText(Array.isArray(s.synonyms) ? s.synonyms.join(", ") : "");
      setConfusedText(
        Array.isArray(s.commonly_confused) ? s.commonly_confused.join(", ") : "",
      );
      if (DIFFICULTIES.includes(s.difficulty)) setDifficulty(s.difficulty);
      if (TOPICS.some((t) => t.id === s.topic)) setTopic(s.topic as TopicId);
      if (s.word_type) setWordType(s.word_type);
    } catch {
      setErrorMsg("Không gọi được AI lúc này. Bạn thử lại sau nhé.");
    } finally {
      setAiLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (initial) {
      setExpression(initial.expression);
      setVietnameseMeaning(initial.vietnamese_meaning);
      setEnglishDefinition(initial.english_definition);
      setExampleSentence(initial.example_sentence);
      setVietnameseExample(initial.vietnamese_example);
      setExampleBlank(initial.example_blank);
      setSynonymsText(initial.synonyms.join(", "));
      setConfusedText(initial.commonly_confused.join(", "));
      setDifficulty(initial.difficulty);
      setTopic(initial.topic);
      setWordType(initial.word_type);
      setLevel(initial.level);
    } else {
      setExpression("");
      setVietnameseMeaning("");
      setEnglishDefinition("");
      setExampleSentence("");
      setVietnameseExample("");
      setExampleBlank("");
      setSynonymsText("");
      setConfusedText("");
      setDifficulty("B2+");
      setTopic("Academic verb phrases");
      setWordType("Verb + Noun");
      setLevel(2);
    }
  }, [initial, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const expr = expression.trim();
    const vi = vietnameseMeaning.trim();
    const def = englishDefinition.trim();
    const ex = exampleSentence.trim();
    const viEx = vietnameseExample.trim();

    if (!expr || !vi || !def || !ex) {
      setErrorMsg(
        "Vui lòng nhập đầy đủ Cụm từ, Nghĩa tiếng Việt, Định nghĩa tiếng Anh và Câu ví dụ.",
      );
      return;
    }

    const computedBlank = exampleBlank.trim()
      ? exampleBlank.trim()
      : ex.replace(
          new RegExp(expr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
          "_____",
        );

    setSaving(true);
    try {
      await onSubmit({
        expression: expr,
        vietnamese_meaning: vi,
        english_definition: def,
        example_sentence: ex,
        vietnamese_example: viEx || vi,
        example_blank: computedBlank.includes("_____")
          ? computedBlank
          : `${ex} (_____)`,
        synonyms: synonymsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        commonly_confused: confusedText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        difficulty,
        topic,
        word_type: wordType.trim() || "Academic Phrase",
        level: Math.min(5, Math.max(1, Number(level) || 1)),
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {initial ? "Chỉnh sửa cụm từ" : "Thêm cụm từ cá nhân mới"}
          </DialogTitle>
          <DialogDescription>
            Cụm từ sẽ xuất hiện ngay trong Thư viện, Flashcard và các chế độ Luyện tập
            của bạn.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="rounded-lg bg-blush px-3 py-2 text-sm text-blush-foreground">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="expr">Cụm từ tiếng Anh *</Label>
            <Input
              id="expr"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="vd: take into consideration"
            />
            <Button
              type="button"
              variant="secondary"
              className="min-h-11 w-full gap-2"
              onClick={() => void handleAiSuggest()}
              disabled={aiLoading}
            >
              <Sparkles className="h-4 w-4" />
              {aiLoading ? "AI đang viết..." : "Để AI viết nghĩa và câu ví dụ"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Chỉ cần gõ cụm từ, AI sẽ điền các ô bên dưới. Bạn vẫn sửa lại được trước
              khi lưu.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="vi">Nghĩa tiếng Việt *</Label>
              <Input
                id="vi"
                value={vietnameseMeaning}
                onChange={(e) => setVietnameseMeaning(e.target.value)}
                placeholder="vd: cân nhắc, xem xét kỹ"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="def">Định nghĩa tiếng Anh *</Label>
            <Input
              id="def"
              value={englishDefinition}
              onChange={(e) => setEnglishDefinition(e.target.value)}
              placeholder="to think carefully about a particular fact"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Chủ đề</Label>
              <Select value={topic} onValueChange={(v) => setTopic(v as TopicId)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TOPICS.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.labelVi}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Độ khó</Label>
              <Select
                value={difficulty}
                onValueChange={(v) => setDifficulty(v as Difficulty)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Cấp độ lộ trình (1–5)</Label>
              <Select
                value={String(level)}
                onValueChange={(v) => setLevel(Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((lv) => (
                    <SelectItem key={lv} value={String(lv)}>
                      Cấp độ {lv}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ex">Câu ví dụ tiếng Anh *</Label>
            <Textarea
              id="ex"
              rows={2}
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder="Students should take time constraints into consideration during exams."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="viEx">Dịch câu ví dụ</Label>
              <Input
                id="viEx"
                value={vietnameseExample}
                onChange={(e) => setVietnameseExample(e.target.value)}
                placeholder="Học sinh nên cân nhắc giới hạn thời gian khi thi."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="blank">Câu điền khuyết (tùy chọn)</Label>
              <Input
                id="blank"
                value={exampleBlank}
                onChange={(e) => setExampleBlank(e.target.value)}
                placeholder="Tự động thay _____ nếu để trống"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="syn">Từ đồng nghĩa (phân tách bằng dấu phẩy)</Label>
              <Input
                id="syn"
                value={synonymsText}
                onChange={(e) => setSynonymsText(e.target.value)}
                placeholder="consider, factor in"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="conf">Dễ nhầm với (cách nhau bằng dấu phẩy)</Label>
              <Input
                id="conf"
                value={confusedText}
                onChange={(e) => setConfusedText(e.target.value)}
                placeholder="make into consideration"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wt">Loại cụm từ</Label>
              <Input
                id="wt"
                value={wordType}
                onChange={(e) => setWordType(e.target.value)}
                placeholder="Verb + Noun"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : initial ? "Lưu thay đổi" : "Thêm cụm từ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function VocabJsonImportDialog({
  open,
  onOpenChange,
  existingExpressions,
  onImport,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingExpressions: Set<string>;
  onImport: (
    items: NewCollocationInput[],
    mode: "skip" | "overwrite",
  ) => Promise<{ added: number; overwritten: number; skipped: number }>;
}) {
  const [rawText, setRawText] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [parsedItems, setParsedItems] = useState<ImportedCollocationDraft[] | null>(
    null,
  );
  const [missingCount, setMissingCount] = useState(0);
  const [duplicateMode, setDuplicateMode] = useState<"skip" | "overwrite">("skip");
  const [aiFilling, setAiFilling] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRawText("");
    setErrors([]);
    setParsedItems(null);
    setMissingCount(0);
    setDuplicateMode("skip");
  }, [open]);

  function handleValidate(text: string) {
    const res = validateCollocationsJsonText(text);
    if (!res.ok || !res.data) {
      setParsedItems(null);
      setErrors(res.errors);
      setMissingCount(0);
      return;
    }
    setErrors([]);
    setParsedItems(res.data);
    setMissingCount(res.summary?.missingMeaningOrExample ?? 0);
  }

  async function handleFileChange(file: File | null) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".json")) {
      setErrors(["Chỉ hỗ trợ tệp định dạng .json."]);
      setParsedItems(null);
      return;
    }
    const text = await file.text();
    setRawText(text);
    handleValidate(text);
  }

  async function handleAiFill() {
    if (!parsedItems) return;
    setAiFilling(true);
    try {
      const { items, updatedCount } = await fillMissingCollocationsWithAi(parsedItems);
      setParsedItems(items);
      const remaining = items.filter(
        (it) =>
          !it.vietnamese_meaning.trim() ||
          !it.english_definition.trim() ||
          !it.example_sentence.trim(),
      ).length;
      setMissingCount(remaining);
      if (updatedCount > 0) {
        toast.success(`AI đã điền bù ${updatedCount} cụm từ còn thiếu thông tin.`);
      } else {
        toast.info("Tất cả cụm từ đã có đầy đủ nghĩa và ví dụ.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Không thể gọi AI điền bù lúc này.");
    } finally {
      setAiFilling(false);
    }
  }

  async function handleConfirmImport() {
    if (!parsedItems || parsedItems.length === 0) return;
    setImporting(true);
    try {
      const normalized: NewCollocationInput[] = parsedItems.map((it) => ({
        ...it,
        vietnamese_meaning: it.vietnamese_meaning || it.expression,
        english_definition: it.english_definition || it.vietnamese_meaning || it.expression,
        example_sentence: it.example_sentence || `We often use "${it.expression}" in academic writing.`,
        vietnamese_example: it.vietnamese_example || it.vietnamese_meaning || it.expression,
        example_blank: it.example_blank || `We often use "_____" in academic writing.`,
      }));
      const res = await onImport(normalized, duplicateMode);
      toast.success(
        `Nhập hoàn tất: +${res.added} mới, ${res.overwritten} ghi đè, ${res.skipped} bỏ qua.`,
      );
      onOpenChange(false);
    } finally {
      setImporting(false);
    }
  }

  const duplicateCount = useMemo(() => {
    if (!parsedItems) return 0;
    return parsedItems.filter((it) =>
      existingExpressions.has(it.expression.trim().toLowerCase()),
    ).length;
  }, [existingExpressions, parsedItems]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-xl">
            <FileJson className="h-5 w-5 text-primary" />
            Nhập Collocation bằng JSON
          </DialogTitle>
          <DialogDescription>
            Hỗ trợ kéo-thả tệp .json hoặc dán trực tiếp. Hệ thống tự lọc trùng với 305
            cụm gốc và từ đã lưu.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() =>
                downloadJsonFile(
                  SAMPLE_COLLOCATIONS_JSON_TEMPLATE,
                  "mau-collocation-collocation-master.json",
                )
              }
            >
              <Download className="h-3.5 w-3.5" /> Tải file JSON mẫu
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() => {
                void navigator.clipboard.writeText(COLLOCATIONS_JSON_SCHEMA_TEXT);
                toast.success("Đã sao chép schema JSON từ vựng.");
              }}
            >
              <Copy className="h-3.5 w-3.5" /> Copy schema JSON
            </Button>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-5 text-center transition-colors hover:border-primary/50 hover:bg-lavender/20">
            <Upload className="h-6 w-6 text-primary" />
            <span className="mt-2 text-sm font-medium text-foreground">
              Chọn hoặc kéo thả tệp .json vào đây
            </span>
            <span className="mt-0.5 text-xs text-muted-foreground">
              Chỉ chấp nhận định dạng JSON
            </span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => void handleFileChange(e.target.files?.[0] ?? null)}
            />
          </label>

          <div className="space-y-1.5">
            <Label htmlFor="vocab-json-text">Hoặc dán nội dung JSON</Label>
            <Textarea
              id="vocab-json-text"
              rows={7}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setParsedItems(null);
              }}
              placeholder='[ { "expression": "bridge the gap", "vietnamese_meaning": "thu hẹp khoảng cách" } ]'
              className="font-mono text-xs"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => handleValidate(rawText)}
            >
              Kiểm tra JSON & Xem trước
            </Button>
          </div>

          {errors.length > 0 && (
            <div className="space-y-1 rounded-xl border border-destructive/40 bg-blush/50 p-3 text-xs text-blush-foreground">
              <p className="font-semibold">Phát hiện lỗi trong JSON:</p>
              <ul className="list-inside list-disc space-y-0.5">
                {errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {parsedItems && (
            <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-foreground">
                    Hợp lệ: {parsedItems.length} cụm từ
                  </p>
                  <p className="text-muted-foreground">
                    Trùng với kho hiện có: <strong>{duplicateCount}</strong> · Thiếu
                    nghĩa/định nghĩa/ví dụ: <strong>{missingCount}</strong>
                  </p>
                </div>
                {missingCount > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="gap-1.5"
                    disabled={aiFilling}
                    onClick={() => void handleAiFill()}
                  >
                    {aiFilling ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    AI điền bù ({missingCount})
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-border/60 pt-3">
                <span className="font-medium text-foreground">Khi gặp từ trùng:</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="vocab-dup-mode"
                    checked={duplicateMode === "skip"}
                    onChange={() => setDuplicateMode("skip")}
                  />
                  <span>Bỏ qua trùng</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="vocab-dup-mode"
                    checked={duplicateMode === "overwrite"}
                    onChange={() => setDuplicateMode("overwrite")}
                  />
                  <span>Ghi đè (từ cá nhân)</span>
                </label>
              </div>

              <div className="max-h-40 space-y-1.5 overflow-y-auto border-t border-border/60 pt-2">
                {parsedItems.slice(0, 12).map((it, idx) => {
                  const isDup = existingExpressions.has(
                    it.expression.trim().toLowerCase(),
                  );
                  return (
                    <div
                      key={`${it.expression}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-1.5"
                    >
                      <span className="truncate font-medium text-foreground">
                        {it.expression}
                        {it.vietnamese_meaning ? ` — ${it.vietnamese_meaning}` : ""}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        {isDup && (
                          <Badge variant="outline" className="text-[10px]">
                            Trùng
                          </Badge>
                        )}
                        {(!it.vietnamese_meaning || !it.example_sentence) && (
                          <Badge className="bg-blush text-[10px] text-blush-foreground">
                            Thiếu
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
                {parsedItems.length > 12 && (
                  <p className="text-center text-[11px] text-muted-foreground">
                    ...và {parsedItems.length - 12} cụm từ khác
                  </p>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              disabled={!parsedItems || parsedItems.length === 0 || importing}
              onClick={() => void handleConfirmImport()}
            >
              {importing
                ? "Đang nhập..."
                : `Nhập ${parsedItems?.length ?? 0} cụm từ`}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function VocabularyPage() {
  const [searchParams] = useSearchParams();
  const {
    collocations,
    customCollocations,
    progressMap,
    toggleBookmark,
    setMasteryStatus,
    addCollocation,
    bulkImportCollocations,
    updateCollocation,
    deleteCollocation,
  } = useLearning();

  const urlQuery = searchParams.get("q");
  const [search, setSearch] = useState(urlQuery ?? "");
  const [topicFilter, setTopicFilter] = useState(searchParams.get("topic") ?? "all");

  useEffect(() => {
    if (urlQuery !== null) {
      setSearch(urlQuery);
      setVisibleCount(36);
    }
  }, [urlQuery]);

  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("alpha");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [visibleCount, setVisibleCount] = useState(36);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Collocation | null>(null);
  const [deletingItem, setDeletingItem] = useState<Collocation | null>(null);

  const existingExpressionSet = useMemo(
    () => new Set(collocations.map((c) => c.expression.trim().toLowerCase())),
    [collocations],
  );

  async function handleExportBackup() {
    const customExams = (await loadUserExamsAsync()).filter(
      (e) => e.id !== SAMPLE_EXAM_2026.id,
    );
    exportFullBackupJson({ exams: customExams, customCollocations });
    toast.success("Đã xuất tệp sao lưu JSON tổng.");
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [
      ...collocations.filter((item) => {
        if (topicFilter !== "all" && item.topic !== topicFilter) return false;
        if (difficultyFilter !== "all" && item.difficulty !== difficultyFilter) {
          return false;
        }
        const prog = progressMap[item.id];
        if (statusFilter === "learned" && (!prog || prog.status === "unlearned")) {
          return false;
        }
        if (statusFilter === "mastered" && prog?.status !== "mastered") {
          return false;
        }
        if (statusFilter === "unlearned" && prog && prog.status !== "unlearned") {
          return false;
        }
        if (statusFilter === "bookmarked" && !prog?.bookmarked) return false;
        if (statusFilter === "custom" && !item.is_custom) return false;
        if (
          q &&
          !`${item.expression} ${item.vietnamese_meaning} ${item.synonyms.join(" ")} ${item.topic}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      }),
    ].sort((a, b) => {
      if (sortBy === "alpha") return a.expression.localeCompare(b.expression);
      const ra = DIFFICULTY_RANK[a.difficulty] ?? 1;
      const rb = DIFFICULTY_RANK[b.difficulty] ?? 1;
      return sortBy === "difficulty-asc"
        ? ra - rb || a.expression.localeCompare(b.expression)
        : rb - ra || a.expression.localeCompare(b.expression);
    });
  }, [
    collocations,
    difficultyFilter,
    progressMap,
    search,
    sortBy,
    statusFilter,
    topicFilter,
  ]);

  const displayed = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            Thư viện Collocation
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Đang hiển thị <strong>{filtered.length}</strong> / {collocations.length}{" "}
            cụm từ học thuật chuẩn B2–C1 & THPTQG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border bg-card p-1">
            <Button
              type="button"
              size="sm"
              variant={viewMode === "card" ? "secondary" : "ghost"}
              className="h-8 gap-1.5"
              onClick={() => setViewMode("card")}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Thẻ
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "table" ? "secondary" : "ghost"}
              className="h-8 gap-1.5"
              onClick={() => setViewMode("table")}
            >
              <List className="h-3.5 w-3.5" /> Bảng
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setImportOpen(true)}
          >
            <FileJson className="h-4 w-4" /> Nhập JSON
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => void handleExportBackup()}
          >
            <Download className="h-4 w-4" /> Sao lưu
          </Button>

          <Button
            type="button"
            className="gap-1.5"
            onClick={() => {
              setEditingItem(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Thêm cụm từ
          </Button>
        </div>
      </div>

      <section className="academic-card grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(36);
            }}
            type="search"
            enterKeyHint="search"
            placeholder="Tìm theo tiếng Anh, nghĩa tiếng Việt, từ đồng nghĩa..."
            className="h-11 pl-9 text-base sm:h-9 sm:text-sm"
          />
        </div>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:hidden">
          {[{ id: "all", labelVi: "Tất cả" }, ...TOPICS].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTopicFilter(t.id);
                setVisibleCount(36);
              }}
              className={`h-10 shrink-0 rounded-full border px-4 text-sm font-medium ${
                topicFilter === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground"
              }`}
            >
              {t.labelVi}
            </button>
          ))}
        </div>

        <Select
          value={topicFilter}
          onValueChange={(v) => {
            setTopicFilter(v);
            setVisibleCount(36);
          }}
        >
          <SelectTrigger className="hidden md:flex">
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

        <Select
          value={difficultyFilter}
          onValueChange={(v) => {
            setDifficultyFilter(v);
            setVisibleCount(36);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Độ khó" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Mọi độ khó</SelectItem>
            {DIFFICULTIES.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setVisibleCount(36);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value="unlearned">Chưa học</SelectItem>
              <SelectItem value="learned">Đã học</SelectItem>
              <SelectItem value="mastered">Đã thành thạo</SelectItem>
              <SelectItem value="bookmarked">Đã đánh dấu</SelectItem>
              <SelectItem value="custom">Cụm từ cá nhân</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[140px] shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="alpha">A → Z</SelectItem>
              <SelectItem value="difficulty-asc">Dễ → Khó</SelectItem>
              <SelectItem value="difficulty-desc">Khó → Dễ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="academic-card py-14 text-center">
          <p className="font-serif text-lg font-semibold text-foreground">
            Không tìm thấy cụm từ phù hợp
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Thử xóa bộ lọc hoặc thêm cụm từ mới vào sổ tay học thuật của bạn.
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setTopicFilter("all");
              setDifficultyFilter("all");
              setStatusFilter("all");
            }}
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : viewMode === "card" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {displayed.map((item) => (
            <CollocationCard
              key={item.id}
              item={item}
              progress={progressMap[item.id]}
              onBookmark={(id) => void toggleBookmark(id)}
              onToggleMastered={(id, mastered) =>
                void setMasteryStatus(id, mastered ? "learning" : "mastered")
              }
              onEdit={(c) => {
                setEditingItem(c);
                setDialogOpen(true);
              }}
              onDelete={(c) => setDeletingItem(c)}
            />
          ))}
        </div>
      ) : (
        <div className="academic-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cụm từ tiếng Anh</TableHead>
                <TableHead>Nghĩa tiếng Việt</TableHead>
                <TableHead>Đồng nghĩa</TableHead>
                <TableHead>Chủ đề</TableHead>
                <TableHead>Độ khó</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayed.map((item) => {
                const prog = progressMap[item.id];
                const mastered = prog?.status === "mastered";
                const bookmarked = prog?.bookmarked ?? false;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-serif font-semibold text-foreground">
                      <div>{item.expression}</div>
                      <div className="font-sans text-xs font-normal text-muted-foreground">
                        {item.example_sentence}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-primary">
                      {item.vietnamese_meaning}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {item.synonyms.join(", ")}
                    </TableCell>
                    <TableCell className="text-xs">
                      {TOPIC_LABELS[item.topic]}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.difficulty}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <SpeakButton
                          id={item.id}
                          kind="expr"
                          text={item.expression}
                          className="h-8 w-8"
                          ariaLabel={`Phát âm ${item.expression}`}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          className={`h-8 w-8 ${
                            bookmarked ? "text-blush-foreground" : ""
                          }`}
                          onClick={() => void toggleBookmark(item.id)}
                          aria-label="Đánh dấu"
                        >
                          <Bookmark
                            className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`}
                          />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className={`h-8 w-8 ${
                            mastered ? "text-mint-foreground" : ""
                          }`}
                          onClick={() =>
                            void setMasteryStatus(
                              item.id,
                              mastered ? "learning" : "mastered",
                            )
                          }
                          aria-label="Thành thạo"
                        >
                          <CircleCheck
                            className={`h-4 w-4 ${mastered ? "fill-current" : ""}`}
                          />
                        </Button>
                        {item.is_custom && (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => {
                                setEditingItem(item);
                                setDialogOpen(true);
                              }}
                              aria-label="Sửa"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive"
                              onClick={() => setDeletingItem(item)}
                              aria-label="Xóa"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="text-center">
          <Button
            variant="secondary"
            onClick={() => setVisibleCount((c) => c + 36)}
          >
            Xem thêm ({filtered.length - visibleCount} cụm từ còn lại)
          </Button>
        </div>
      )}

      <CustomCollocationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editingItem}
        onSubmit={async (data) => {
          if (editingItem) await updateCollocation(editingItem.id, data);
          else await addCollocation(data);
        }}
      />

      <VocabJsonImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        existingExpressions={existingExpressionSet}
        onImport={bulkImportCollocations}
      />

      <AlertDialog
        open={!!deletingItem}
        onOpenChange={(open) => !open && setDeletingItem(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa cụm từ?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa cụm từ{" "}
              <strong>"{deletingItem?.expression}"</strong> khỏi sổ tay cá nhân? Thao
              tác này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => {
                if (deletingItem) {
                  await deleteCollocation(deletingItem.id);
                  setDeletingItem(null);
                }
              }}
            >
              Xóa cụm từ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
