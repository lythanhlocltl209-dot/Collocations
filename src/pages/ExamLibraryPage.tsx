import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileJson,
  FileText,
  History,
  Loader2,
  Pencil,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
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
} from "@/components/ui/overlays";
import {
  Label,
  Progress,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import { SAMPLE_EXAM_2026 } from "@/data/sample-exam-2026";
import { solveMissingExamQuestions } from "@/lib/ai-service";
import {
  countUnansweredOrUnexplained,
  deleteExamFromLibrary,
  loadAllDraftsAsync,
  loadAllExamsAsync,
  loadSubmissionsByExamAsync,
  saveExamToLibrary,
  validateAndNormalizeExam,
} from "@/lib/exam-storage";
import {
  downloadJsonFile,
  EXAM_JSON_SCHEMA_TEXT,
  exportFullBackupJson,
  SAMPLE_EXAM_JSON_TEMPLATE,
  validateExamJsonText,
} from "@/lib/json-validators";
import {
  EXAM_CATEGORIES,
  EXAM_PART_META,
  getExamCategoryLabel,
  getExamQuestionCount,
  OPTION_LABELS,
  type Exam,
  type ExamCategory,
  type ExamDraftProgress,
  type ExamQuestion,
  type ExamSubmissionRecord,
} from "@/types/exam";

function ExamEditorModal({
  exam,
  open,
  onOpenChange,
  onSave,
}: {
  exam: Exam | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updated: Exam, launchImmediately: boolean) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Exam | null>(exam);
  const [solving, setSolving] = useState(false);
  const [solveProgress, setSolveProgress] = useState({ done: 0, total: 0 });
  const [saving, setSaving] = useState(false);

  const lastIdRef = useRef<string | null>(null);
  if (exam && exam.id !== lastIdRef.current) {
    lastIdRef.current = exam.id;
    setDraft(structuredClone(exam));
  }
  if (!exam && lastIdRef.current !== null) {
    lastIdRef.current = null;
  }

  if (!draft) return null;

  const stats = countUnansweredOrUnexplained(draft);

  function updatePassageContent(sIdx: number, pIdx: number, content: string) {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.sections[sIdx].passages[pIdx].content = content;
      return next;
    });
  }

  function updateQuestion(
    sIdx: number,
    pIdx: number,
    qIdx: number,
    patch: Partial<ExamQuestion>,
  ) {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.sections[sIdx].passages[pIdx].questions[qIdx] = {
        ...next.sections[sIdx].passages[pIdx].questions[qIdx],
        ...patch,
      };
      return next;
    });
  }

  function updateOption(
    sIdx: number,
    pIdx: number,
    qIdx: number,
    optIdx: number,
    value: string,
  ) {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.sections[sIdx].passages[pIdx].questions[qIdx].options[optIdx] = value;
      return next;
    });
  }

  function removeQuestion(sIdx: number, pIdx: number, qIdx: number) {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.sections[sIdx].passages[pIdx].questions.splice(qIdx, 1);
      let cursor = 1;
      for (const sec of next.sections) {
        for (const pass of sec.passages) {
          for (const q of pass.questions) {
            q.number = cursor++;
          }
        }
      }
      return next;
    });
  }

  async function handleAiFillMissing() {
    if (!draft) return;
    setSolving(true);
    setSolveProgress({
      done: 0,
      total: Math.max(stats.missingAnswer, stats.missingExplanation, 1),
    });
    try {
      const { exam: solved, updatedCount } = await solveMissingExamQuestions(
        draft,
        draft.aiRole ?? "tutor",
        (done, total) => setSolveProgress({ done, total }),
      );
      setDraft(solved);
      if (updatedCount > 0) {
        toast.success(
          `AI đã điền bù (không ghi đè dữ liệu sẵn có) cho ${updatedCount} câu!`,
        );
      } else {
        toast.info("Tất cả câu hỏi đều đã có đáp án và giải thích chuẩn 3 ý.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Không thể gọi AI điền bù lúc này.",
      );
    } finally {
      setSolving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            Xem trước & Kiểm duyệt đề thi JSON
          </DialogTitle>
          <DialogDescription>
            {draft.sections.length} phần · {stats.total} câu · {stats.missingAnswer} câu thiếu
            đáp án · {stats.missingExplanation} câu thiếu giải thích.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-border bg-muted/35 p-3.5 sm:grid-cols-6">
            <div className="space-y-1 sm:col-span-3">
              <Label htmlFor="edit-title">Tiêu đề đề thi</Label>
              <Input
                id="edit-title"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Phân loại Kho đề</Label>
              <Select
                value={draft.category}
                onValueChange={(v) =>
                  setDraft({ ...draft, category: v as ExamCategory })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXAM_CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-duration">Phút</Label>
              <Input
                id="edit-duration"
                type="number"
                min={5}
                max={180}
                value={draft.durationMinutes}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    durationMinutes: Math.max(5, Number(e.target.value) || 50),
                  })
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-gold-foreground/25 bg-gold/45 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-gold-foreground">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">
                  Kiểm tra thiếu sót: {stats.missingAnswer} câu thiếu đáp án ·{" "}
                  {stats.missingExplanation} câu thiếu giải thích chi tiết.
                </p>
                <p className="mt-0.5 opacity-90">
                  Nút "AI điền bù" chỉ bổ sung các trường đang trống (dẫn chứng, lý do
                  chọn, phân tích 3 nhiễu), tuyệt đối không ghi đè đáp án sẵn có.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={solving}
              onClick={() => void handleAiFillMissing()}
              className="shrink-0 gap-1.5"
            >
              {solving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang điền ({solveProgress.done}/{solveProgress.total})...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" /> AI điền bù
                </>
              )}
            </Button>
          </div>

          {solving && solveProgress.total > 0 && (
            <Progress
              value={(solveProgress.done / solveProgress.total) * 100}
              className="h-2"
            />
          )}

          <div className="space-y-5">
            {draft.sections.map((section, sIdx) => (
              <div key={section.id} className="space-y-3 rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge className="bg-lavender text-lavender-foreground">
                    {EXAM_PART_META[section.partType]?.shortTitle ?? section.title}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{section.title}</span>
                </div>

                {section.passages.map((passage, pIdx) => (
                  <div key={passage.id} className="space-y-3 rounded-xl bg-muted/25 p-3">
                    {passage.content.trim().length > 0 && (
                      <div className="space-y-1">
                        <Label className="text-xs">
                          Bài đọc dùng chung {passage.title ? `— ${passage.title}` : ""}
                        </Label>
                        <Textarea
                          rows={4}
                          value={passage.content}
                          onChange={(e) =>
                            updatePassageContent(sIdx, pIdx, e.target.value)
                          }
                          className="font-sans text-xs leading-relaxed"
                        />
                      </div>
                    )}

                    <div className="space-y-3">
                      {passage.questions.map((q, qIdx) => (
                        <div
                          key={q.id}
                          className="space-y-2.5 rounded-xl border border-border bg-card p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">
                                Câu {q.number}
                              </span>
                              {q.correctIndex === null ? (
                                <Badge
                                  variant="outline"
                                  className="text-[11px] text-amber-600"
                                >
                                  Chưa có đáp án
                                </Badge>
                              ) : (
                                <Badge className="bg-mint text-mint-foreground text-[11px]">
                                  Đáp án: {OPTION_LABELS[q.correctIndex]}
                                </Badge>
                              )}
                            </div>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-destructive hover:bg-destructive/10"
                              onClick={() => removeQuestion(sIdx, pIdx, qIdx)}
                              aria-label="Xóa câu hỏi"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          <Textarea
                            rows={2}
                            value={q.prompt}
                            onChange={(e) =>
                              updateQuestion(sIdx, pIdx, qIdx, { prompt: e.target.value })
                            }
                            className="text-xs"
                          />

                          <div className="grid gap-2 sm:grid-cols-2">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuestion(sIdx, pIdx, qIdx, {
                                      correctIndex: oIdx as 0 | 1 | 2 | 3,
                                    })
                                  }
                                  title="Nhấn để đặt làm đáp án đúng"
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition-colors ${
                                    q.correctIndex === oIdx
                                      ? "border-mint-foreground bg-mint text-mint-foreground"
                                      : "border-border bg-muted/50 text-muted-foreground hover:bg-lavender"
                                  }`}
                                >
                                  {OPTION_LABELS[oIdx]}
                                </button>
                                <Input
                                  value={opt}
                                  onChange={(e) =>
                                    updateOption(sIdx, pIdx, qIdx, oIdx, e.target.value)
                                  }
                                  className="h-8 text-xs"
                                />
                              </div>
                            ))}
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] text-muted-foreground">
                              Giải thích tiếng Việt (format 3 ý)
                            </Label>
                            <Textarea
                              rows={2}
                              value={q.explanationVi}
                              placeholder="Để trống nếu muốn bấm 'AI điền bù' phía trên..."
                              onChange={(e) =>
                                updateQuestion(sIdx, pIdx, qIdx, {
                                  explanationVi: e.target.value,
                                })
                              }
                              className="text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="gap-2 pt-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(draft, false);
              } finally {
                setSaving(false);
              }
            }}
          >
            Lưu vào Kho đề
          </Button>
          <Button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(draft, true);
              } finally {
                setSaving(false);
              }
            }}
            className="gap-1.5"
          >
            <Play className="h-4 w-4" /> Lưu & Làm bài ngay
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ExamLibraryPage() {
  const navigate = useNavigate();
  const { customCollocations } = useLearning();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [exams, setExams] = useState<Exam[]>([SAMPLE_EXAM_2026]);
  const [drafts, setDrafts] = useState<Record<string, ExamDraftProgress>>({});
  const [submissions, setSubmissions] = useState<Record<string, ExamSubmissionRecord[]>>(
    {},
  );
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | ExamCategory>("all");

  // JSON-only import state
  const [importTab, setImportTab] = useState("upload");
  const [dragging, setDragging] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Preview/Edit modal
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deletingExam, setDeletingExam] = useState<Exam | null>(null);

  async function refreshLibrary() {
    const [allExams, allDrafts, allSubs] = await Promise.all([
      loadAllExamsAsync(),
      loadAllDraftsAsync(),
      loadSubmissionsByExamAsync(),
    ]);
    setExams(allExams);
    setDrafts(allDrafts);
    setSubmissions(allSubs);
    setLoading(false);
  }

  useEffect(() => {
    void refreshLibrary();
  }, []);

  function parseAndPreviewJson(rawText: string, sourceLabel: string) {
    setValidationErrors([]);
    const result = validateExamJsonText(rawText);
    if (!result.ok || !result.data) {
      setValidationErrors(result.errors);
      toast.error(`JSON chưa hợp lệ (${result.errors.length} lỗi). Xem chi tiết bên dưới.`);
      return;
    }
    try {
      const normalized = validateAndNormalizeExam(result.data, {
        source: result.data.source === "ai-studio" ? "ai-studio" : "uploaded",
        category: result.data.category,
      });
      setEditingExam(normalized);
      setEditorOpen(true);
      toast.success(
        `Đã đọc ${result.summary?.questions ?? getExamQuestionCount(normalized)} câu từ ${sourceLabel}. Kiểm tra nhanh trước khi lưu nhé!`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Không thể chuẩn hóa JSON đề thi.";
      setValidationErrors([msg]);
      toast.error(msg);
    }
  }

  async function processUploadedFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".json")) {
      const msg = "Chỉ chấp nhận tệp định dạng .json để đảm bảo dữ liệu chuẩn xác 100%.";
      setValidationErrors([msg]);
      toast.error(msg);
      return;
    }
    const text = await file.text();
    parseAndPreviewJson(text, `"${file.name}"`);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSaveEditedExam(updated: Exam, launchImmediately: boolean) {
    const saved = await saveExamToLibrary(updated);
    await refreshLibrary();
    setEditorOpen(false);
    setEditingExam(null);
    setPastedJson("");
    toast.success(`Đã lưu "${saved.title}" vào Kho đề 2026!`);
    if (launchImmediately) {
      navigate(`/exams/${saved.id}`);
    }
  }

  function handleCopySchema() {
    navigator.clipboard
      ?.writeText(EXAM_JSON_SCHEMA_TEXT)
      .then(() => toast.success("Đã sao chép schema JSON đề thi!"))
      .catch(() => toast.error("Không thể sao chép tự động."));
  }

  function handleFullBackup() {
    const customExams = exams.filter((e) => e.id !== SAMPLE_EXAM_2026.id);
    exportFullBackupJson({ exams: customExams, customCollocations });
    toast.success(
      `Đã xuất sao lưu JSON (${customExams.length} đề tự thêm + ${customCollocations.length} cụm từ cá nhân).`,
    );
  }

  const filteredExams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((ex) => {
      if (categoryFilter !== "all" && ex.category !== categoryFilter) return false;
      if (
        q &&
        !`${ex.title} ${ex.topic} ${ex.description}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exams, search, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            Kho đề thi thử THPT 2026
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Chuẩn cấu trúc 40 câu / 50 phút (không có phát âm/trọng âm). Nhập/xuất hoàn toàn
            bằng JSON nhẹ, chính xác, hỗ trợ luyện riêng từng phần yếu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleFullBackup}
          >
            <Download className="h-4 w-4" /> Xuất sao lưu JSON
          </Button>
          <Button asChild size="sm" className="gap-1.5">
            <Link to="/ai-studio">
              <Wand2 className="h-4 w-4" /> Tạo đề bằng AI Studio
            </Link>
          </Button>
        </div>
      </div>

      {/* JSON-Only Import Section */}
      <section className="academic-card p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-foreground">
              Nhập đề thi (JSON-only)
            </h2>
            <p className="text-xs text-muted-foreground">
              Kéo-thả file <strong>.json</strong> hoặc dán chuỗi JSON để kiểm tra schema,
              xem trước số câu thiếu đáp án/giải thích trước khi lưu.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={() =>
                downloadJsonFile(SAMPLE_EXAM_JSON_TEMPLATE, "mau-de-thpt-2026.json")
              }
            >
              <FileJson className="h-3.5 w-3.5" /> Tải file JSON mẫu
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={handleCopySchema}
            >
              <Copy className="h-3.5 w-3.5" /> Copy schema JSON
            </Button>
          </div>
        </div>

        <Tabs value={importTab} onValueChange={setImportTab} className="mt-4">
          <TabsList className="mb-3">
            <TabsTrigger value="upload" className="gap-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" /> Tải file .json
            </TabsTrigger>
            <TabsTrigger value="paste" className="gap-1.5 text-xs">
              <FileText className="h-3.5 w-3.5" /> Dán JSON
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void processUploadedFile(file);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
                dragging
                  ? "border-primary bg-lavender/50"
                  : "border-border bg-muted/25 hover:border-primary/50"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender text-primary">
                <FileJson className="h-5 w-5" />
              </div>
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                Kéo-thả file .json vào đây hoặc chọn từ máy
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Tự động báo rõ dòng/trường sai nếu chưa đúng schema
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void processUploadedFile(file);
                }}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-3.5 gap-1.5"
                onClick={() => fileInputRef.current?.click()}
              >
                <Plus className="h-4 w-4" /> Chọn file .json
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="paste" className="space-y-3">
            <Textarea
              rows={6}
              value={pastedJson}
              onChange={(e) => {
                setPastedJson(e.target.value);
                if (validationErrors.length) setValidationErrors([]);
              }}
              placeholder='Dán chuỗi JSON đề thi bắt đầu bằng { "title": "...", "sections": [...] }'
              className="font-mono text-xs"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                disabled={!pastedJson.trim()}
                onClick={() => parseAndPreviewJson(pastedJson, "chuỗi JSON vừa dán")}
                className="gap-1.5"
              >
                <Sparkles className="h-4 w-4" /> Kiểm tra & Xem trước
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {validationErrors.length > 0 && (
          <div className="mt-4 rounded-xl border border-destructive/40 bg-blush/50 p-3.5 text-xs text-blush-foreground">
            <p className="flex items-center gap-1.5 font-semibold">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Phát hiện lỗi trong dữ liệu JSON:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              {validationErrors.map((err, idx) => (
                <li key={idx} className="font-mono text-[11px]">
                  {err}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Search + 6 Category Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              categoryFilter === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            Tất cả ({exams.length})
          </button>
          {EXAM_CATEGORIES.map((cat) => {
            const count = exams.filter((e) => e.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  categoryFilter === cat.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm đề theo tên hoặc chủ đề..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Exam Cards Grid */}
      {loading ? (
        <div className="academic-card flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải Kho đề từ IndexedDB...
        </div>
      ) : filteredExams.length === 0 ? (
        <div className="academic-card py-14 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-muted-foreground" />
          <p className="mt-3 font-serif text-lg font-semibold">
            Chưa có đề nào trong mục này
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Hãy nhập file JSON đề thi ở trên hoặc dùng AI Studio tạo đề mới.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredExams.map((ex) => {
            const totalQs = getExamQuestionCount(ex);
            const draft = drafts[ex.id];
            const draftAnswered = draft ? Object.keys(draft.answers).length : 0;
            const history = submissions[ex.id] ?? [];
            const bestScore =
              history.length > 0
                ? Math.max(...history.map((h) => h.scoreOnTen))
                : null;
            const missingStats = countUnansweredOrUnexplained(ex);
            const isBuiltin = ex.id === SAMPLE_EXAM_2026.id;
            const catMeta = EXAM_CATEGORIES.find((c) => c.id === ex.category);

            return (
              <article
                key={ex.id}
                className="academic-card flex flex-col justify-between gap-4 p-5 transition-all hover:border-primary/45"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        className={catMeta?.badgeClass ?? "bg-primary text-primary-foreground"}
                      >
                        {getExamCategoryLabel(ex.category)}
                      </Badge>
                      <Badge variant="outline">{ex.difficulty}</Badge>
                      {draft && (
                        <Badge className="bg-blush text-blush-foreground">
                          Đang làm dở: {draftAnswered}/{totalQs}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {!isBuiltin && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          title="Xem trước / AI điền bù"
                          onClick={() => {
                            setEditingExam(ex);
                            setEditorOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        title="Tải xuống JSON"
                        onClick={() => downloadJsonFile(ex, `${ex.id}.json`)}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                      {!isBuiltin && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          title="Xóa đề"
                          onClick={() => setDeletingExam(ex)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif text-lg font-bold leading-snug text-foreground">
                      {ex.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {ex.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      {totalQs} câu ({ex.pointsPerQuestion}đ/câu)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {ex.durationMinutes} phút
                    </span>
                    {bestScore !== null && (
                      <span className="inline-flex items-center gap-1 font-semibold text-mint-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Cao nhất: {bestScore.toFixed(2)}/10 ({history.length} lượt)
                      </span>
                    )}
                  </div>

                  {/* Quick Weak-Part Drill Links */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Luyện riêng phần yếu:
                    </span>
                    {ex.sections.map((sec) => {
                      const qCount = sec.passages.reduce(
                        (s, p) => s + p.questions.length,
                        0,
                      );
                      if (sec.partNumber === 4 && sec.passages.length > 1) {
                        return sec.passages.map((p, idx) => (
                          <Link
                            key={p.id}
                            to={`/exams/${ex.id}?part=4&passage=${encodeURIComponent(p.id)}`}
                            className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-foreground hover:border-primary hover:bg-lavender"
                          >
                            P4{String.fromCharCode(65 + idx)} ({p.questions.length} câu)
                          </Link>
                        ));
                      }
                      return (
                        <Link
                          key={sec.id}
                          to={`/exams/${ex.id}?part=${sec.partNumber}`}
                          className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-foreground hover:border-primary hover:bg-lavender"
                        >
                          P{sec.partNumber} · {EXAM_PART_META[sec.partType]?.compactLabel} (
                          {qCount})
                        </Link>
                      );
                    })}
                  </div>

                  {missingStats.missingAnswer > 0 && (
                    <p className="rounded-lg bg-gold/55 px-2.5 py-1.5 text-[11px] text-gold-foreground">
                      Còn {missingStats.missingAnswer} câu thiếu đáp án — bấm biểu tượng
                      bút chì để dùng "AI điền bù".
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                  <Button asChild className="flex-1 gap-1.5">
                    <Link to={`/exams/${ex.id}`}>
                      <Play className="h-4 w-4" />
                      {draft ? "Làm tiếp bài dở" : "Làm full đề"}
                    </Link>
                  </Button>
                  {history.length > 0 && (
                    <Button asChild variant="outline" size="sm" className="gap-1">
                      <Link to={`/exams/${ex.id}?review=1`}>
                        <History className="h-3.5 w-3.5" /> Giải thích
                      </Link>
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ExamEditorModal
        exam={editingExam}
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) setEditingExam(null);
        }}
        onSave={handleSaveEditedExam}
      />

      <AlertDialog
        open={!!deletingExam}
        onOpenChange={(open) => !open && setDeletingExam(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa đề khỏi Kho đề 2026?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa đề <strong>"{deletingExam?.title}"</strong>? Dữ liệu
              làm dở của đề này cũng sẽ bị xóa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => {
                if (deletingExam) {
                  await deleteExamFromLibrary(deletingExam.id);
                  await refreshLibrary();
                  setDeletingExam(null);
                  toast.success("Đã xóa đề khỏi Kho đề.");
                }
              }}
            >
              Xóa đề
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
