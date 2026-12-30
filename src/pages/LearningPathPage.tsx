import { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  CircleCheck,
  GraduationCap,
  Play,
  Volume2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/overlays";
import { Progress } from "@/components/ui/primitives";
import { useLearning } from "@/context/LearningContext";
import {
  LEARNING_PATH_LEVELS,
  type Collocation,
} from "@/data/collocations";
import {
  buildMultipleChoiceQuestions,
  type PracticeQuestion,
} from "@/lib/practice-engine";
import { speakEnglish } from "@/lib/tts";

interface LessonGroup {
  id: string;
  level: number;
  lessonNumber: number;
  title: string;
  items: Collocation[];
}

export function LearningPathPage() {
  const {
    collocations,
    progressMap,
    setMasteryStatus,
    recordPracticeAnswer,
    recordPracticeSession,
  } = useLearning();

  const [activeLesson, setActiveLesson] = useState<LessonGroup | null>(null);
  const [modalTab, setModalTab] = useState<"study" | "quiz">("study");
  const [quizQuestions, setQuizQuestions] = useState<PracticeQuestion[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const levelData = useMemo(
    () =>
      LEARNING_PATH_LEVELS.map((lvl) => {
        const items = collocations.filter((c) => c.level === lvl.level);
        const lessons: LessonGroup[] = [];
        for (let i = 0; i < items.length; i += 10) {
          const slice = items.slice(i, i + 10);
          const num = Math.floor(i / 10) + 1;
          lessons.push({
            id: `lv${lvl.level}-l${num}`,
            level: lvl.level,
            lessonNumber: num,
            title: `Bài ${num} (${slice.length} cụm từ)`,
            items: slice,
          });
        }
        const masteredCount = items.filter(
          (c) => progressMap[c.id]?.status === "mastered",
        ).length;
        const learnedCount = items.filter((c) => {
          const st = progressMap[c.id]?.status;
          return st === "learning" || st === "mastered";
        }).length;
        const percent =
          items.length > 0 ? Math.round((masteredCount / items.length) * 100) : 0;

        return {
          ...lvl,
          items,
          lessons,
          masteredCount,
          learnedCount,
          percent,
        };
      }),
    [collocations, progressMap],
  );

  function openLesson(lesson: LessonGroup, startQuiz = false) {
    setActiveLesson(lesson);
    if (startQuiz) {
      const qs = buildMultipleChoiceQuestions(
        lesson.items,
        Math.min(6, lesson.items.length),
      );
      setQuizQuestions(qs);
      setQuizIdx(0);
      setPickedOption(null);
      setCorrectCount(0);
      setQuizDone(false);
      setModalTab("quiz");
    } else {
      setModalTab("study");
    }
  }

  async function handleQuizAnswer(option: string) {
    const q = quizQuestions[quizIdx];
    if (!q || pickedOption !== null) return;
    setPickedOption(option);
    const ok = option === q.correctAnswer;
    if (ok) setCorrectCount((c) => c + 1);
    await recordPracticeAnswer(q.collocation.id, ok);
  }

  async function handleNextQuiz() {
    if (quizIdx + 1 >= quizQuestions.length) {
      setQuizDone(true);
      await recordPracticeSession({
        mode: "lesson",
        topic: activeLesson ? `Cấp độ ${activeLesson.level}` : null,
        total_questions: quizQuestions.length,
        correct_answers: correctCount,
      });
    } else {
      setQuizIdx((i) => i + 1);
      setPickedOption(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">
          Lộ trình chinh phục 5 Cấp độ
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Học có hệ thống từ nền tảng B2 đến bẫy đồng nghĩa THPTQG và ngữ cảnh học
          thuật C1+.
        </p>
      </div>

      <div className="space-y-5">
        {levelData.map((lvl) => (
          <section key={lvl.level} className="academic-card p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-lavender text-lavender-foreground">
                    {lvl.badge}
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground">
                    {lvl.subtitleEn}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-xl font-bold text-foreground">
                  {lvl.titleVi}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {lvl.descriptionVi}
                </p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-sm font-semibold text-primary">
                  {lvl.masteredCount}/{lvl.items.length} thành thạo ({lvl.percent}%)
                </p>
                <p className="text-xs text-muted-foreground">
                  Đã tiếp cận: {lvl.learnedCount} cụm
                </p>
              </div>
            </div>

            <Progress value={lvl.percent} className="mt-3 h-2" />

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lvl.lessons.map((lesson) => {
                const masteredInLesson = lesson.items.filter(
                  (c) => progressMap[c.id]?.status === "mastered",
                ).length;
                const lessonPct = Math.round(
                  (masteredInLesson / Math.max(1, lesson.items.length)) * 100,
                );
                const complete =
                  masteredInLesson === lesson.items.length &&
                  lesson.items.length > 0;

                return (
                  <div
                    key={lesson.id}
                    className="flex flex-col justify-between rounded-2xl border border-border/80 bg-muted/35 p-4 transition-all hover:border-primary/40"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                          {complete ? (
                            <CircleCheck className="h-4 w-4 text-mint-foreground" />
                          ) : (
                            <GraduationCap className="h-4 w-4 text-primary" />
                          )}
                          {lesson.title}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {lessonPct}%
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                        {lesson.items
                          .slice(0, 3)
                          .map((c) => c.expression)
                          .join(" · ")}
                        ...
                      </p>
                      <Progress value={lessonPct} className="mt-2.5 h-1.5" />
                    </div>

                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1 gap-1 text-xs"
                        onClick={() => openLesson(lesson, false)}
                      >
                        <BookOpen className="h-3.5 w-3.5" /> Học bài
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 gap-1 text-xs"
                        onClick={() => openLesson(lesson, true)}
                      >
                        <Play className="h-3.5 w-3.5" /> Bài tập
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <Dialog
        open={!!activeLesson}
        onOpenChange={(open) => !open && setActiveLesson(null)}
      >
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto">
          {activeLesson && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">
                  Cấp độ {activeLesson.level} · {activeLesson.title}
                </DialogTitle>
              </DialogHeader>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={modalTab === "study" ? "default" : "outline"}
                  onClick={() => setModalTab("study")}
                >
                  Danh sách cụm từ ({activeLesson.items.length})
                </Button>
                <Button
                  size="sm"
                  variant={modalTab === "quiz" ? "default" : "outline"}
                  onClick={() => openLesson(activeLesson, true)}
                >
                  Kiểm tra nhanh bài học
                </Button>
              </div>

              {modalTab === "study" ? (
                <div className="mt-2 space-y-2.5">
                  {activeLesson.items.map((item) => {
                    const mastered = progressMap[item.id]?.status === "mastered";
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-border bg-card p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-serif text-base font-bold text-foreground">
                              {item.expression}
                            </h4>
                            <p className="text-sm font-medium text-primary">
                              {item.vietnamese_meaning}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              "{item.example_sentence}"
                            </p>
                            <p className="text-xs text-muted-foreground/80">
                              {item.vietnamese_example}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => speakEnglish(item.expression)}
                              aria-label="Phát âm"
                            >
                              <Volume2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant={mastered ? "secondary" : "outline"}
                              className="h-8 text-xs"
                              onClick={() =>
                                void setMasteryStatus(
                                  item.id,
                                  mastered ? "learning" : "mastered",
                                )
                              }
                            >
                              {mastered ? "Đã thuộc" : "Đánh dấu thuộc"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : quizDone ? (
                <div className="py-6 text-center">
                  <CircleCheck className="mx-auto h-10 w-10 text-mint-foreground" />
                  <h3 className="mt-2 font-serif text-xl font-bold">
                    Hoàn thành bài kiểm tra: {correctCount}/{quizQuestions.length}{" "}
                    câu đúng!
                  </h3>
                  <Button
                    className="mt-4"
                    onClick={() => openLesson(activeLesson, true)}
                  >
                    Làm lại bài tập
                  </Button>
                </div>
              ) : quizQuestions[quizIdx] ? (
                <div className="mt-2 space-y-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      Câu {quizIdx + 1}/{quizQuestions.length}
                    </span>
                    <span>Đúng: {correctCount}</span>
                  </div>
                  <p className="font-serif text-base font-semibold text-foreground">
                    {quizQuestions[quizIdx].prompt}
                  </p>
                  <div className="grid gap-2">
                    {(quizQuestions[quizIdx].options ?? []).map((opt) => {
                      const right = opt === quizQuestions[quizIdx].correctAnswer;
                      const chosen = pickedOption === opt;
                      let cls = "border-border bg-card hover:bg-lavender/35";
                      if (pickedOption !== null && right) {
                        cls =
                          "border-mint-foreground/50 bg-mint/80 text-mint-foreground font-semibold";
                      } else if (pickedOption !== null && chosen && !right) {
                        cls =
                          "border-destructive bg-blush/80 text-blush-foreground";
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={pickedOption !== null}
                          onClick={() => void handleQuizAnswer(opt)}
                          className={`rounded-xl border px-4 py-2.5 text-left text-sm transition-all ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {pickedOption !== null && (
                    <div className="rounded-xl bg-lavender/45 p-3 text-xs">
                      <p>{quizQuestions[quizIdx].explanationVi}</p>
                      <div className="mt-3 flex justify-end">
                        <Button
                          size="sm"
                          className="gap-1"
                          onClick={() => void handleNextQuiz()}
                        >
                          {quizIdx + 1 >= quizQuestions.length
                            ? "Xem kết quả"
                            : "Tiếp"}{" "}
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
