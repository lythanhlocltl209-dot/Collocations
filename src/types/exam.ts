import type { Difficulty, TopicId } from "@/data/collocations";

export type ExamPartType =
  | "cloze_short"
  | "arrangement"
  | "cloze_long"
  | "reading_comprehension";

export type AiRoleId = "tutor" | "examiner" | "study_buddy";

export type ExamSource = "builtin" | "ai-studio" | "uploaded";

export type ExamCategory =
  | "bo_gddt"
  | "kscl_thang"
  | "co_ban"
  | "truong_so_2027"
  | "ai_tao";

export const EXAM_CATEGORIES: Array<{
  id: ExamCategory;
  label: string;
  badgeClass: string;
}> = [
  { id: "bo_gddt", label: "Bộ GD&ĐT", badgeClass: "bg-primary text-primary-foreground" },
  {
    id: "kscl_thang",
    label: "KSCL hàng tháng",
    badgeClass: "bg-gold text-gold-foreground",
  },
  { id: "co_ban", label: "Cơ bản", badgeClass: "bg-mint text-mint-foreground" },
  {
    id: "truong_so_2027",
    label: "Trường sở 2027",
    badgeClass: "bg-blush text-blush-foreground",
  },
  {
    id: "ai_tao",
    label: "AI tạo",
    badgeClass: "bg-lavender text-lavender-foreground",
  },
];

export function getExamCategoryLabel(category: ExamCategory): string {
  return EXAM_CATEGORIES.find((c) => c.id === category)?.label ?? "Cơ bản";
}

export function inferExamCategory(
  source: ExamSource,
  rawCategory?: unknown,
): ExamCategory {
  const valid: ExamCategory[] = [
    "bo_gddt",
    "kscl_thang",
    "co_ban",
    "truong_so_2027",
    "ai_tao",
  ];
  if (typeof rawCategory === "string" && valid.includes(rawCategory as ExamCategory)) {
    return rawCategory as ExamCategory;
  }
  if (source === "builtin") return "bo_gddt";
  if (source === "ai-studio") return "ai_tao";
  return "co_ban";
}

export interface ExamVocabItem {
  expression: string;
  vietnamese_meaning: string;
  english_definition?: string;
  example_sentence?: string;
  vietnamese_example?: string;
  difficulty?: Difficulty;
  topic?: TopicId | string;
}

export interface ExamQuestion {
  id: string;
  number: number;
  prompt: string;
  options: [string, string, string, string];
  /** 0 = A, 1 = B, 2 = C, 3 = D, null = chưa có đáp án (đề tải lên) */
  correctIndex: 0 | 1 | 2 | 3 | null;
  explanationVi: string;
  evidenceQuote?: string;
  distractorAnalysis?: string[];
  keyVocab: ExamVocabItem[];
}

export interface ExamPassage {
  id: string;
  title?: string;
  subtitle?: string;
  label?: string;
  /** Văn bản bài đọc chung có chỗ trống đánh số (1), (2)... hoặc để rỗng với Phần 2 sắp xếp */
  content: string;
  questions: ExamQuestion[];
}

export interface ExamSection {
  id: string;
  partNumber: 1 | 2 | 3 | 4;
  partType: ExamPartType;
  title: string;
  instructions: string;
  passages: ExamPassage[];
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  year: number;
  durationMinutes: number;
  pointsPerQuestion: number;
  difficulty: Difficulty;
  topic: string;
  source: ExamSource;
  category: ExamCategory;
  aiRole?: AiRoleId;
  createdAt: string;
  updatedAt: string;
  sections: ExamSection[];
}

export interface ExamDraftProgress {
  examId: string;
  /** questionId -> selected option index (0..3) */
  answers: Record<string, number>;
  flaggedIds: string[];
  remainingSeconds: number;
  currentQuestionNumber: number;
  startedAt: string;
  updatedAt: string;
}

export type PartAccuracyMap = Record<
  ExamPartType,
  { correct: number; total: number }
>;

export interface ExamSubmissionRecord {
  id: string;
  examId: string;
  examTitle?: string;
  submittedAt: string;
  scoreOnTen: number;
  correctCount: number;
  gradedCount: number;
  totalQuestions: number;
  durationSeconds: number;
  answers: Record<string, number>;
  partAccuracy?: PartAccuracyMap;
}

export interface FlattenedExamQuestion {
  question: ExamQuestion;
  passage: ExamPassage;
  section: ExamSection;
  globalIndex: number;
}

export const OPTION_LABELS = ["A", "B", "C", "D"] as const;

export const EXAM_PART_META: Record<
  ExamPartType,
  {
    partNumber: 1 | 2 | 3 | 4;
    shortTitle: string;
    compactLabel: string;
    fullTitle: string;
    defaultCount: number;
    description: string;
  }
> = {
  cloze_short: {
    partNumber: 1,
    shortTitle: "Phần 1 · Điền từ ngắn",
    compactLabel: "Điền ngắn",
    fullTitle: "Phần 1: Đọc điền thông báo, quảng cáo, tờ rơi (12 câu)",
    defaultCount: 12,
    description:
      "2 bài đọc ứng dụng ngắn (mỗi bài 6 chỗ trống) kiểm tra collocation, từ loại, ngữ pháp & từ nối.",
  },
  arrangement: {
    partNumber: 2,
    shortTitle: "Phần 2 · Sắp xếp",
    compactLabel: "Sắp xếp",
    fullTitle: "Phần 2: Sắp xếp hội thoại, lá thư & đoạn văn (5 câu)",
    defaultCount: 5,
    description:
      "Sắp xếp mạch logic của hội thoại giao tiếp, lá thư và đoạn văn học thuật.",
  },
  cloze_long: {
    partNumber: 3,
    shortTitle: "Phần 3 · Điền câu/mệnh đề",
    compactLabel: "Điền mệnh đề",
    fullTitle: "Phần 3: Điền câu / mệnh đề dài vào đoạn văn (5 câu)",
    defaultCount: 5,
    description:
      "Hoàn thiện mạch văn học thuật bằng mệnh đề quan hệ, cấu trúc phân từ và câu liên kết.",
  },
  reading_comprehension: {
    partNumber: 4,
    shortTitle: "Phần 4 · Đọc hiểu",
    compactLabel: "Đọc hiểu",
    fullTitle: "Phần 4: Đọc hiểu phân hóa B2–C1 (18 câu)",
    defaultCount: 18,
    description:
      "1 bài đọc 8 câu + 1 bài đọc 10 câu (gồm chèn câu [I]–[IV], suy luận, paraphrase, tóm tắt).",
  },
};

export const AI_ROLES: Array<{
  id: AiRoleId;
  title: string;
  subtitle: string;
  badge: string;
}> = [
  {
    id: "tutor",
    title: "Gia sư gợi ý từng bước",
    subtitle:
      "Giải thích cặn kẽ vị trí dẫn chứng, mạch suy luận và phân tích từng phương án nhiễu.",
    badge: "Chi tiết nhất",
  },
  {
    id: "examiner",
    title: "Giám khảo nghiêm khắc",
    subtitle:
      "Đề sát cấu trúc phân hóa 8–9–10, nhấn mạnh bẫy học thuật và tiêu chuẩn Bộ GD&ĐT 2026.",
    badge: "Sát đề thật",
  },
  {
    id: "study_buddy",
    title: "Bạn học ôn nhanh",
    subtitle:
      "Giải thích gọn gàng, mẹo loại nhanh 3 đáp án nhiễu trong 10 giây và nhớ collocation.",
    badge: "Ôn nước rút",
  },
];

export function flattenExamQuestions(exam: Exam): FlattenedExamQuestion[] {
  const flat: FlattenedExamQuestion[] = [];
  let idx = 0;
  for (const section of exam.sections) {
    for (const passage of section.passages) {
      for (const question of passage.questions) {
        flat.push({
          question,
          passage,
          section,
          globalIndex: idx,
        });
        idx += 1;
      }
    }
  }
  return flat;
}

export function getExamQuestionCount(exam: Exam): number {
  let count = 0;
  for (const section of exam.sections) {
    for (const passage of section.passages) {
      count += passage.questions.length;
    }
  }
  return count;
}

export function sliceExamByTarget(
  exam: Exam,
  partNumber?: number | null,
  passageId?: string | null,
): Exam {
  if (!partNumber && !passageId) return exam;

  const sections: ExamSection[] = [];
  for (const sec of exam.sections) {
    if (partNumber && sec.partNumber !== partNumber) continue;
    const passages = passageId
      ? sec.passages.filter((p) => p.id === passageId)
      : sec.passages;
    if (passages.length > 0) {
      sections.push({ ...sec, passages });
    }
  }

  if (sections.length === 0) return exam;

  let totalQs = 0;
  for (const s of sections) {
    for (const p of s.passages) {
      totalQs += p.questions.length;
    }
  }
  const suffix = passageId
    ? `Luyện bài đọc (${totalQs} câu)`
    : `Luyện riêng Phần ${partNumber} (${totalQs} câu)`;

  return {
    ...exam,
    title: `${exam.title} — ${suffix}`,
    durationMinutes: Math.max(5, Math.ceil(totalQs * 1.25)),
    pointsPerQuestion: Math.round((10 / Math.max(1, totalQs)) * 100) / 100,
    sections,
  };
}

export function computeExamScore(
  exam: Exam,
  answers: Record<string, number>,
): {
  correctCount: number;
  gradedCount: number;
  totalQuestions: number;
  scoreOnTen: number;
  partAccuracy: PartAccuracyMap;
  byPart: Array<{
    partNumber: number;
    partType: ExamPartType;
    title: string;
    correct: number;
    total: number;
  }>;
} {
  const flat = flattenExamQuestions(exam);
  let correctCount = 0;
  let gradedCount = 0;
  const partMap = new Map<
    number,
    { partNumber: number; partType: ExamPartType; title: string; correct: number; total: number }
  >();
  const partAccuracy: PartAccuracyMap = {
    cloze_short: { correct: 0, total: 0 },
    arrangement: { correct: 0, total: 0 },
    cloze_long: { correct: 0, total: 0 },
    reading_comprehension: { correct: 0, total: 0 },
  };

  for (const item of flat) {
    const pNum = item.section.partNumber;
    const pType = item.section.partType;
    const entry = partMap.get(pNum) ?? {
      partNumber: pNum,
      partType: pType,
      title: EXAM_PART_META[pType]?.shortTitle ?? item.section.title,
      correct: 0,
      total: 0,
    };
    entry.total += 1;

    if (item.question.correctIndex !== null) {
      gradedCount += 1;
      partAccuracy[pType].total += 1;
      const picked = answers[item.question.id];
      if (picked === item.question.correctIndex) {
        correctCount += 1;
        entry.correct += 1;
        partAccuracy[pType].correct += 1;
      }
    }
    partMap.set(pNum, entry);
  }

  const totalQuestions = flat.length;
  const rawScore =
    gradedCount > 0
      ? totalQuestions === 40 && gradedCount === 40
        ? correctCount * 0.25
        : (correctCount / gradedCount) * 10
      : 0;
  const scoreOnTen = Math.round(rawScore * 100) / 100;

  return {
    correctCount,
    gradedCount,
    totalQuestions,
    scoreOnTen,
    partAccuracy,
    byPart: Array.from(partMap.values()).sort((a, b) => a.partNumber - b.partNumber),
  };
}

/** Format a question's explanation into the standardized 3-point THPT 2026 structure */
export function buildThreePointExplanation(question: ExamQuestion): {
  evidence: string;
  rationale: string;
  distractors: string[];
} {
  const answerLabel =
    question.correctIndex !== null ? OPTION_LABELS[question.correctIndex] : "?";
  const answerText =
    question.correctIndex !== null ? question.options[question.correctIndex] : "";

  const evidence =
    question.evidenceQuote?.trim() ||
    (question.explanationVi.trim().length > 0
      ? "Xem câu/đoạn chứa chỗ trống hoặc từ khóa tương ứng trong ngữ liệu."
      : "Chưa có dẫn chứng — dùng 'AI điền bù' để trích xuất tự động.");

  const rationale =
    question.explanationVi.trim() ||
    (question.correctIndex !== null
      ? `Phương án ${answerLabel} ("${answerText}") phù hợp nhất về nghĩa và cấu trúc ngữ pháp trong ngữ cảnh.`
      : "Chưa có phân tích đáp án.");

  const distractors =
    question.distractorAnalysis && question.distractorAnalysis.length > 0
      ? question.distractorAnalysis
      : question.correctIndex !== null
        ? question.options
            .map((opt, idx) =>
              idx === question.correctIndex
                ? null
                : `${OPTION_LABELS[idx]}. ${opt} — chưa khớp về nghĩa, collocation hoặc cấu trúc ngữ pháp với ngữ cảnh câu hỏi.`,
            )
            .filter((line): line is string => line !== null)
        : [];

  return { evidence, rationale, distractors };
}
