import {
  DIFFICULTIES,
  TOPICS,
  type Collocation,
  type Difficulty,
  type TopicId,
} from "@/data/collocations";
import { inferExamCategory, type Exam, type ExamCategory, type ExamPartType } from "@/types/exam";

export interface JsonValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
  summary?: {
    sections?: number;
    questions?: number;
    missingAnswer?: number;
    missingExplanation?: number;
    totalItems?: number;
    missingMeaningOrExample?: number;
  };
}

function getLineColFromSyntaxError(rawText: string, message: string): string {
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const before = rawText.slice(0, pos);
    const lines = before.split("\n");
    return ` (Dòng ${lines.length}, Cột ${lines[lines.length - 1].length + 1})`;
  }
  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return ` (Dòng ${lineColMatch[1]}, Cột ${lineColMatch[2]})`;
  }
  return "";
}

export function safeParseJsonText(rawText: string): {
  ok: boolean;
  value?: any;
  error?: string;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: "Nội dung JSON đang trống." };
  }
  try {
    return { ok: true, value: JSON.parse(trimmed) };
  } catch (err: any) {
    const msg = String(err?.message ?? "Cú pháp JSON không hợp lệ");
    const loc = getLineColFromSyntaxError(trimmed, msg);
    return { ok: false, error: `Lỗi cú pháp JSON${loc}: ${msg}` };
  }
}

const VALID_PART_TYPES: ExamPartType[] = [
  "cloze_short",
  "arrangement",
  "cloze_long",
  "reading_comprehension",
];

const VALID_CATEGORIES: ExamCategory[] = [
  "bo_gddt",
  "kscl_thang",
  "co_ban",
  "truong_so_2027",
  "ai_tao",
];

export function validateExamJsonText(rawText: string): JsonValidationResult<Exam> {
  const parsed = safeParseJsonText(rawText);
  if (!parsed.ok) {
    return { ok: false, errors: [parsed.error!] };
  }

  const root = parsed.value;
  const errors: string[] = [];

  if (!root || typeof root !== "object" || Array.isArray(root)) {
    return {
      ok: false,
      errors: ["Gốc JSON phải là một đối tượng { ... } chứa trường \"title\" và \"sections\"."],
    };
  }

  if (typeof root.title !== "string" || !root.title.trim()) {
    errors.push(`Trường "title" bị thiếu hoặc không phải chuỗi văn bản.`);
  }
  if (root.category !== undefined && !VALID_CATEGORIES.includes(root.category)) {
    errors.push(
      `Trường "category" không hợp lệ ("${root.category}"). Giá trị hợp lệ: ${VALID_CATEGORIES.join(", ")}.`,
    );
  }
  if (!Array.isArray(root.sections) || root.sections.length === 0) {
    errors.push(`Trường "sections" phải là mảng có ít nhất 1 phần đề.`);
    return { ok: false, errors };
  }

  let totalQuestions = 0;
  let missingAnswer = 0;
  let missingExplanation = 0;

  root.sections.forEach((sec: any, sIdx: number) => {
    const sPath = `sections[${sIdx}]`;
    if (!sec || typeof sec !== "object") {
      errors.push(`${sPath}: Phải là một đối tượng.`);
      return;
    }
    if (![1, 2, 3, 4].includes(sec.partNumber)) {
      errors.push(`${sPath}.partNumber: Phải là số 1, 2, 3 hoặc 4.`);
    }
    if (!VALID_PART_TYPES.includes(sec.partType)) {
      errors.push(
        `${sPath}.partType: Không hợp lệ ("${sec.partType}"). Hợp lệ: ${VALID_PART_TYPES.join(", ")}.`,
      );
    }
    if (!Array.isArray(sec.passages) || sec.passages.length === 0) {
      errors.push(`${sPath}.passages: Phải là mảng có ít nhất 1 bài đọc/nhóm câu.`);
      return;
    }
    sec.passages.forEach((p: any, pIdx: number) => {
      const pPath = `${sPath}.passages[${pIdx}]`;
      if (!p || typeof p !== "object") {
        errors.push(`${pPath}: Phải là một đối tượng.`);
        return;
      }
      if (!Array.isArray(p.questions) || p.questions.length === 0) {
        errors.push(`${pPath}.questions: Phải có ít nhất 1 câu hỏi.`);
        return;
      }
      p.questions.forEach((q: any, qIdx: number) => {
        const qPath = `${pPath}.questions[${qIdx}]`;
        totalQuestions += 1;
        if (!q || typeof q !== "object") {
          errors.push(`${qPath}: Phải là một đối tượng.`);
          return;
        }
        if (typeof q.prompt !== "string" || !q.prompt.trim()) {
          errors.push(`${qPath}.prompt: Thiếu nội dung câu hỏi.`);
        }
        if (!Array.isArray(q.options) || q.options.length !== 4) {
          errors.push(`${qPath}.options: Bắt buộc là mảng đúng 4 phương án A, B, C, D.`);
        } else {
          q.options.forEach((opt: any, oIdx: number) => {
            if (typeof opt !== "string" || !opt.trim()) {
              errors.push(`${qPath}.options[${oIdx}]: Phương án không được để trống.`);
            }
          });
        }
        if (q.correctIndex === null || q.correctIndex === undefined || q.correctIndex === -1) {
          missingAnswer += 1;
        } else if (
          typeof q.correctIndex === "number" &&
          (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3)
        ) {
          errors.push(`${qPath}.correctIndex: Chỉ chấp nhận 0, 1, 2, 3 hoặc null.`);
        } else if (
          typeof q.correctIndex === "string" &&
          !["A", "B", "C", "D"].includes(q.correctIndex.trim().toUpperCase())
        ) {
          errors.push(`${qPath}.correctIndex: Chuỗi chỉ chấp nhận "A", "B", "C", hoặc "D".`);
        }
        if (typeof q.explanationVi !== "string" || q.explanationVi.trim().length < 15) {
          missingExplanation += 1;
        }
      });
    });
  });

  if (errors.length > 0) {
    return { ok: false, errors: errors.slice(0, 15) };
  }

  const normalizedCategory = inferExamCategory(
    root.source === "ai-studio" ? "ai-studio" : "uploaded",
    root.category,
  );

  return {
    ok: true,
    data: { ...root, category: normalizedCategory } as Exam,
    errors: [],
    summary: {
      sections: root.sections.length,
      questions: totalQuestions,
      missingAnswer,
      missingExplanation,
    },
  };
}

export interface ImportedCollocationDraft {
  expression: string;
  vietnamese_meaning: string;
  english_definition: string;
  example_sentence: string;
  vietnamese_example: string;
  example_blank: string;
  synonyms: string[];
  commonly_confused: string[];
  difficulty: Difficulty;
  topic: TopicId;
  word_type: string;
  level: number;
}

export function validateCollocationsJsonText(
  rawText: string,
): JsonValidationResult<ImportedCollocationDraft[]> {
  const parsed = safeParseJsonText(rawText);
  if (!parsed.ok) {
    return { ok: false, errors: [parsed.error!] };
  }

  const root = parsed.value;
  const list = Array.isArray(root)
    ? root
    : Array.isArray(root?.customCollocations)
      ? root.customCollocations
      : Array.isArray(root?.collocations)
        ? root.collocations
        : null;

  if (!list) {
    return {
      ok: false,
      errors: [
        `Dữ liệu phải là mảng JSON [ { "expression": "..." } ] hoặc đối tượng chứa mảng "collocations" / "customCollocations".`,
      ],
    };
  }

  if (list.length === 0) {
    return { ok: false, errors: ["Danh sách từ vựng JSON đang rỗng."] };
  }

  const errors: string[] = [];
  const items: ImportedCollocationDraft[] = [];
  let missingMeaningOrExample = 0;

  list.forEach((raw: any, idx: number) => {
    const path = `[${idx}]`;
    if (!raw || typeof raw !== "object") {
      errors.push(`${path}: Phải là đối tượng JSON.`);
      return;
    }
    const expr = typeof raw.expression === "string" ? raw.expression.trim() : "";
    if (!expr) {
      errors.push(`${path}.expression: Thiếu cụm từ tiếng Anh bắt buộc.`);
      return;
    }
    const vi = typeof raw.vietnamese_meaning === "string" ? raw.vietnamese_meaning.trim() : "";
    const def = typeof raw.english_definition === "string" ? raw.english_definition.trim() : "";
    const ex = typeof raw.example_sentence === "string" ? raw.example_sentence.trim() : "";
    const viEx = typeof raw.vietnamese_example === "string" ? raw.vietnamese_example.trim() : "";

    if (!vi || !def || !ex) missingMeaningOrExample += 1;

    const escaped = expr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const autoBlank = ex
      ? new RegExp(escaped, "i").test(ex)
        ? ex.replace(new RegExp(escaped, "i"), "_____")
        : `${ex} (_____)`
      : "";

    const diff: Difficulty = DIFFICULTIES.includes(raw.difficulty) ? raw.difficulty : "B2+";
    const matchedTopic: TopicId =
      TOPICS.find((t) => t.id.toLowerCase() === String(raw.topic ?? "").toLowerCase())?.id ??
      "Academic verb phrases";

    items.push({
      expression: expr,
      vietnamese_meaning: vi,
      english_definition: def,
      example_sentence: ex,
      vietnamese_example: viEx,
      example_blank:
        typeof raw.example_blank === "string" && raw.example_blank.includes("_____")
          ? raw.example_blank.trim()
          : autoBlank,
      synonyms: Array.isArray(raw.synonyms)
        ? raw.synonyms.map((s: unknown) => String(s ?? "").trim()).filter(Boolean)
        : [],
      commonly_confused: Array.isArray(raw.commonly_confused)
        ? raw.commonly_confused.map((s: unknown) => String(s ?? "").trim()).filter(Boolean)
        : [],
      difficulty: diff,
      topic: matchedTopic,
      word_type:
        typeof raw.word_type === "string" && raw.word_type.trim()
          ? raw.word_type.trim()
          : "Academic Phrase",
      level:
        typeof raw.level === "number" && raw.level >= 1 && raw.level <= 5
          ? Math.round(raw.level)
          : diff === "C1+"
            ? 5
            : diff === "C1"
              ? 3
              : 2,
    });
  });

  if (errors.length > 0) {
    return { ok: false, errors: errors.slice(0, 15) };
  }

  return {
    ok: true,
    data: items,
    errors: [],
    summary: {
      totalItems: items.length,
      missingMeaningOrExample,
    },
  };
}

export const SAMPLE_EXAM_JSON_TEMPLATE = {
  title: "Đề KSCL Tiếng Anh THPT 2026 — Mẫu JSON",
  description: "Đề mẫu JSON chuẩn 4 phần THPT 2026 (có thể dùng AI điền bù câu thiếu lời giải).",
  year: 2026,
  durationMinutes: 15,
  difficulty: "B2+",
  category: "kscl_thang",
  topic: "Environment",
  sections: [
    {
      id: "sec-1",
      partNumber: 1,
      partType: "cloze_short",
      title: "Phần 1: Đọc điền thông báo ngắn",
      instructions: "Mark the letter A, B, C, or D to indicate the best option for each blank.",
      passages: [
        {
          id: "p-1a",
          label: "Thông báo mẫu",
          title: "GREEN CAMPUS WEEK 2026",
          content:
            "Join our Green Campus Week to (1) _______ awareness of sustainable habits among high school students.",
          questions: [
            {
              id: "q-1",
              number: 1,
              prompt: "Choose the best option for blank (1).",
              options: ["raise", "rise", "lift", "grow"],
              correctIndex: 0,
              explanationVi:
                "Cụm collocation cố định 'raise awareness of something' nghĩa là nâng cao nhận thức về điều gì.",
              evidenceQuote: "(1) raise awareness of sustainable habits",
              distractorAnalysis: [
                "B. rise: nội động từ, không đi trực tiếp với tân ngữ 'awareness'.",
                "C. lift: nâng vật thể lên, không kết hợp với 'awareness'.",
                "D. grow: phát triển/lớn lên, không đi với 'awareness' trong collocation này.",
              ],
              keyVocab: [
                {
                  expression: "raise awareness",
                  vietnamese_meaning: "nâng cao nhận thức",
                  difficulty: "B2",
                  topic: "Environment",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const EXAM_JSON_SCHEMA_TEXT = `{
  "title": "string (bắt buộc)",
  "description": "string",
  "durationMinutes": 50,
  "difficulty": "B2 | B2+ | C1 | C1+",
  "category": "bo_gddt | kscl_thang | co_ban | truong_so_2027 | ai_tao",
  "topic": "string",
  "sections": [
    {
      "id": "sec-1",
      "partNumber": "1 | 2 | 3 | 4",
      "partType": "cloze_short | arrangement | cloze_long | reading_comprehension",
      "title": "string",
      "instructions": "string",
      "passages": [
        {
          "id": "p-1",
          "label": "string",
          "title": "string",
          "content": "Văn bản bài đọc (để rỗng \"\" với Phần 2 sắp xếp)",
          "questions": [
            {
              "id": "q-1",
              "number": 1,
              "prompt": "string",
              "options": ["A", "B", "C", "D"],
              "correctIndex": "0 | 1 | 2 | 3 | null",
              "evidenceQuote": "Trích dẫn dẫn chứng từ bài",
              "explanationVi": "Giải thích chi tiết vì sao đáp án đúng khớp",
              "distractorAnalysis": ["A. sai vì...", "B. sai vì...", "C. sai vì..."],
              "keyVocab": [
                {
                  "expression": "raise awareness",
                  "vietnamese_meaning": "nâng cao nhận thức",
                  "difficulty": "B2",
                  "topic": "Environment"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}`;

export const SAMPLE_COLLOCATIONS_JSON_TEMPLATE = [
  {
    expression: "bridge the gap",
    vietnamese_meaning: "thu hẹp khoảng cách",
    english_definition: "to reduce the difference between two groups or ideas",
    example_sentence: "Digital literacy programs help bridge the gap between urban and rural schools.",
    vietnamese_example: "Các chương trình kỹ năng số giúp thu hẹp khoảng cách giữa trường thành thị và nông thôn.",
    example_blank: "Digital literacy programs help _____ between urban and rural schools.",
    synonyms: ["narrow the divide", "close the gap"],
    commonly_confused: ["fill the gap", "make the gap"],
    difficulty: "B2+",
    topic: "Education",
    word_type: "Verb + Noun",
    level: 2,
  },
  {
    expression: "exert a profound influence on",
    vietnamese_meaning: "",
    english_definition: "",
    example_sentence: "",
    difficulty: "C1",
    topic: "Society",
  },
];

export const COLLOCATIONS_JSON_SCHEMA_TEXT = `[
  {
    "expression": "string (bắt buộc)",
    "vietnamese_meaning": "string (để trống nếu muốn dùng AI điền bù)",
    "english_definition": "string",
    "example_sentence": "string",
    "vietnamese_example": "string",
    "example_blank": "string (có dấu _____)",
    "synonyms": ["string"],
    "commonly_confused": ["string"],
    "difficulty": "B2 | B2+ | C1 | C1+",
    "topic": "Academic verb phrases | Environment | Education | Technology | ...",
    "word_type": "Verb + Noun",
    "level": 2
  }
]`;

export function downloadJsonFile(data: unknown, fileName: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportFullBackupJson(params: {
  exams: Exam[];
  customCollocations: Collocation[];
}): void {
  const payload = {
    app: "Collocation Master",
    version: 2,
    exportedAt: new Date().toISOString(),
    exams: params.exams,
    customCollocations: params.customCollocations,
  };
  const dateTag = new Date().toISOString().slice(0, 10);
  downloadJsonFile(payload, `collocation-master-backup-${dateTag}.json`);
}
