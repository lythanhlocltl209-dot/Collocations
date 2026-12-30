import type { Difficulty } from "@/data/collocations";
import { normalizeExamSection, validateAndNormalizeExam } from "@/lib/exam-storage";
import type { ImportedCollocationDraft } from "@/lib/json-validators";
import type {
  AiRoleId,
  Exam,
  ExamPartType,
  ExamSection,
} from "@/types/exam";

async function callAiProxy<T>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    throw new Error("Máy chủ AI không phản hồi dữ liệu JSON hợp lệ.");
  }
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Lỗi gọi AI (${res.status}). Vui lòng thử lại.`);
  }
  return data as T;
}

export interface GenerateExamOptions {
  role: AiRoleId;
  topic: string;
  customContext: string;
  difficulty: Difficulty;
  mode: ExamPartType | "full_40";
}

export async function generateExamWithAi(
  options: GenerateExamOptions,
  onProgress?: (percent: number, stepLabel: string) => void,
): Promise<Exam> {
  const contextLabel = options.customContext.trim() || options.topic;

  if (options.mode !== "full_40") {
    const countMap: Record<ExamPartType, number> = {
      cloze_short: 12,
      arrangement: 5,
      cloze_long: 5,
      reading_comprehension: 8,
    };
    const qCount = countMap[options.mode];
    onProgress?.(25, `AI đang biên soạn ${qCount} câu hỏi chuẩn THPT 2026...`);

    const res = await callAiProxy<{ ok: true; section: any }>({
      action: "generate_section",
      role: options.role,
      topic: options.topic,
      customContext: options.customContext,
      difficulty: options.difficulty,
      partType: options.mode,
      questionStartNumber: 1,
      questionCount: qCount,
    });

    onProgress?.(85, "Đang kiểm chuẩn cấu trúc & đáp án...");
    const { section } = normalizeExamSection(res.section, 1);

    const modeTitleMap: Record<ExamPartType, string> = {
      cloze_short: "Đọc điền thông báo & tờ rơi (12 câu)",
      arrangement: "Sắp xếp hội thoại, thư & đoạn văn (5 câu)",
      cloze_long: "Điền câu/mệnh đề vào đoạn văn (5 câu)",
      reading_comprehension: "Đọc hiểu học thuật (8 câu)",
    };

    const exam = validateAndNormalizeExam(
      {
        title: `${modeTitleMap[options.mode]} — ${contextLabel}`,
        description: `Bộ câu hỏi do AI Studio biên soạn theo chuẩn THPT 2026 (${options.difficulty}).`,
        durationMinutes: Math.max(10, Math.round(qCount * 1.25)),
        difficulty: options.difficulty,
        topic: contextLabel,
        sections: [section],
      },
      { source: "ai-studio", category: "ai_tao", aiRole: options.role },
    );

    onProgress?.(100, "Hoàn tất!");
    return exam;
  }

  const stages: Array<{
    partType: ExamPartType;
    start: number;
    count: number;
    label: string;
    pct: number;
  }> = [
    {
      partType: "cloze_short",
      start: 1,
      count: 12,
      label: "Phần 1/4: Đang tạo 2 bài đọc điền ngắn (Câu 1–12)...",
      pct: 18,
    },
    {
      partType: "arrangement",
      start: 13,
      count: 5,
      label: "Phần 2/4: Đang tạo 5 câu sắp xếp hội thoại, thư & đoạn văn (Câu 13–17)...",
      pct: 36,
    },
    {
      partType: "cloze_long",
      start: 18,
      count: 5,
      label: "Phần 3/4: Đang tạo bài điền câu/mệnh đề (Câu 18–22)...",
      pct: 54,
    },
    {
      partType: "reading_comprehension",
      start: 23,
      count: 8,
      label: "Phần 4A/4: Đang tạo bài đọc hiểu 8 câu (Câu 23–30)...",
      pct: 74,
    },
    {
      partType: "reading_comprehension",
      start: 31,
      count: 10,
      label: "Phần 4B/4: Đang tạo bài đọc hiểu phân hóa 10 câu (Câu 31–40)...",
      pct: 92,
    },
  ];

  const builtSections: ExamSection[] = [];
  let part4Section: ExamSection | null = null;

  for (const stage of stages) {
    onProgress?.(stage.pct, stage.label);
    const res = await callAiProxy<{ ok: true; section: any }>({
      action: "generate_section",
      role: options.role,
      topic: options.topic,
      customContext: options.customContext,
      difficulty: options.difficulty,
      partType: stage.partType,
      questionStartNumber: stage.start,
      questionCount: stage.count,
    });
    const { section } = normalizeExamSection(res.section, stage.start);

    if (stage.partType === "reading_comprehension") {
      if (!part4Section) {
        part4Section = {
          ...section,
          partNumber: 4,
          title: "Phần 4: Đọc hiểu phân hóa B2–C1 (Câu 23–40)",
        };
      } else {
        part4Section.passages.push(...section.passages);
      }
    } else {
      builtSections.push(section);
    }
  }

  if (part4Section) builtSections.push(part4Section);

  onProgress?.(98, "Đang hoàn thiện đề chuẩn 40 câu / 50 phút...");
  const exam = validateAndNormalizeExam(
    {
      title: `Đề thi thử THPT 2026 (40 câu) — ${contextLabel}`,
      description: `Đề chuẩn 40 câu / 50 phút do AI Studio biên soạn (trình độ ${options.difficulty}, không có phát âm/trọng âm).`,
      durationMinutes: 50,
      difficulty: options.difficulty,
      topic: contextLabel,
      sections: builtSections,
    },
    { source: "ai-studio", category: "ai_tao", aiRole: options.role },
  );

  onProgress?.(100, "Đã tạo xong đề thi 40 câu!");
  return exam;
}

/**
 * Non-destructive AI fill-in for exam questions missing answer/explanation/evidence/distractors.
 * Never overwrites fields that are already populated.
 */
export async function solveMissingExamQuestions(
  exam: Exam,
  role: AiRoleId = "tutor",
  onProgress?: (solvedCount: number, totalTarget: number) => void,
): Promise<{ exam: Exam; updatedCount: number }> {
  const cloned: Exam = structuredClone(exam);
  const targets: Array<{
    sectionIdx: number;
    passageIdx: number;
    partType: ExamPartType;
    passageContent: string;
    questionIndices: number[];
  }> = [];

  let totalTarget = 0;

  cloned.sections.forEach((sec, sIdx) => {
    sec.passages.forEach((passage, pIdx) => {
      const qIndices: number[] = [];
      passage.questions.forEach((q, qIdx) => {
        const needsSolve =
          q.correctIndex === null ||
          !q.explanationVi ||
          q.explanationVi.trim().length < 25 ||
          !q.evidenceQuote?.trim() ||
          !q.distractorAnalysis ||
          q.distractorAnalysis.length < 3;
        if (needsSolve) {
          qIndices.push(qIdx);
          totalTarget += 1;
        }
      });
      if (qIndices.length > 0) {
        targets.push({
          sectionIdx: sIdx,
          passageIdx: pIdx,
          partType: sec.partType,
          passageContent: passage.content,
          questionIndices: qIndices,
        });
      }
    });
  });

  if (totalTarget === 0) {
    return { exam: cloned, updatedCount: 0 };
  }

  let solvedSoFar = 0;
  let updatedCount = 0;

  for (const batch of targets) {
    const passage = cloned.sections[batch.sectionIdx].passages[batch.passageIdx];
    const batchPayload = batch.questionIndices.map((idx) => {
      const q = passage.questions[idx];
      return {
        id: q.id,
        number: q.number,
        prompt: q.prompt,
        options: q.options,
        existingCorrectIndex: q.correctIndex,
      };
    });

    const res = await callAiProxy<{ ok: true; solved: any[] }>({
      action: "solve_questions",
      passageContent: batch.passageContent,
      partType: batch.partType,
      role,
      questions: batchPayload,
    });

    const solvedById = new Map<string, any>();
    for (const s of res.solved ?? []) {
      if (s && typeof s.id === "string") solvedById.set(s.id, s);
    }

    for (const idx of batch.questionIndices) {
      const q = passage.questions[idx];
      const match = solvedById.get(q.id);
      if (match) {
        // Strictly preserve existing valid fields
        if (
          q.correctIndex === null &&
          typeof match.correctIndex === "number" &&
          match.correctIndex >= 0 &&
          match.correctIndex <= 3
        ) {
          q.correctIndex = match.correctIndex as 0 | 1 | 2 | 3;
        }
        if (
          (!q.explanationVi || q.explanationVi.trim().length < 25) &&
          typeof match.explanationVi === "string" &&
          match.explanationVi.trim()
        ) {
          q.explanationVi = match.explanationVi.trim();
        }
        if (
          !q.evidenceQuote?.trim() &&
          typeof match.evidenceQuote === "string" &&
          match.evidenceQuote.trim()
        ) {
          q.evidenceQuote = match.evidenceQuote.trim();
        }
        if (
          (!q.distractorAnalysis || q.distractorAnalysis.length < 3) &&
          Array.isArray(match.distractorAnalysis) &&
          match.distractorAnalysis.length > 0
        ) {
          q.distractorAnalysis = match.distractorAnalysis
            .map((s: unknown) => String(s ?? "").trim())
            .filter(Boolean);
        }
        if (
          (!q.keyVocab || q.keyVocab.length === 0) &&
          Array.isArray(match.keyVocab) &&
          match.keyVocab.length > 0
        ) {
          q.keyVocab = match.keyVocab
            .filter((v: any) => v?.expression && v?.vietnamese_meaning)
            .map((v: any) => ({
              expression: String(v.expression).trim(),
              vietnamese_meaning: String(v.vietnamese_meaning).trim(),
              english_definition: v.english_definition
                ? String(v.english_definition).trim()
                : undefined,
              example_sentence: v.example_sentence
                ? String(v.example_sentence).trim()
                : undefined,
              vietnamese_example: v.vietnamese_example
                ? String(v.vietnamese_example).trim()
                : undefined,
              difficulty: v.difficulty,
              topic: v.topic,
            }));
        }
        updatedCount += 1;
      }
      solvedSoFar += 1;
      onProgress?.(solvedSoFar, totalTarget);
    }
  }

  cloned.updatedAt = new Date().toISOString();
  return { exam: cloned, updatedCount };
}

/**
 * Non-destructive AI fill-in for imported vocabulary items missing meaning/definition/example.
 */
export async function fillMissingCollocationsWithAi(
  items: ImportedCollocationDraft[],
): Promise<{ items: ImportedCollocationDraft[]; updatedCount: number }> {
  const needsFill = items.filter(
    (it) =>
      !it.vietnamese_meaning.trim() ||
      !it.english_definition.trim() ||
      !it.example_sentence.trim(),
  );
  if (needsFill.length === 0) return { items, updatedCount: 0 };

  const filledMap = new Map<string, any>();
  const chunkSize = 15;
  for (let i = 0; i < needsFill.length; i += chunkSize) {
    const chunk = needsFill.slice(i, i + chunkSize).map((it) => ({
      expression: it.expression,
      vietnamese_meaning: it.vietnamese_meaning || undefined,
      english_definition: it.english_definition || undefined,
      example_sentence: it.example_sentence || undefined,
    }));
    const res = await callAiProxy<{ ok: true; filled: any[] }>({
      action: "fill_missing_vocab",
      items: chunk,
    });
    for (const f of res.filled ?? []) {
      if (f?.expression) {
        filledMap.set(String(f.expression).trim().toLowerCase(), f);
      }
    }
  }

  let updatedCount = 0;
  const merged = items.map((it) => {
    const match = filledMap.get(it.expression.trim().toLowerCase());
    if (!match) return it;
    updatedCount += 1;
    const exampleSentence =
      it.example_sentence.trim() || String(match.example_sentence ?? "").trim();
    const exampleBlank =
      it.example_blank.trim() ||
      (String(match.example_blank ?? "").includes("_____")
        ? String(match.example_blank).trim()
        : exampleSentence
          ? `${exampleSentence} (_____)`
          : "");
    return {
      ...it,
      vietnamese_meaning:
        it.vietnamese_meaning.trim() || String(match.vietnamese_meaning ?? "").trim(),
      english_definition:
        it.english_definition.trim() || String(match.english_definition ?? "").trim(),
      example_sentence: exampleSentence,
      vietnamese_example:
        it.vietnamese_example.trim() || String(match.vietnamese_example ?? "").trim(),
      example_blank: exampleBlank,
      synonyms:
        it.synonyms.length > 0
          ? it.synonyms
          : Array.isArray(match.synonyms)
            ? match.synonyms.map((s: unknown) => String(s).trim()).filter(Boolean)
            : [],
      commonly_confused:
        it.commonly_confused.length > 0
          ? it.commonly_confused
          : Array.isArray(match.commonly_confused)
            ? match.commonly_confused
                .map((s: unknown) => String(s).trim())
                .filter(Boolean)
            : [],
      word_type:
        it.word_type !== "Academic Phrase"
          ? it.word_type
          : String(match.word_type || it.word_type).trim(),
    };
  });

  return { items: merged, updatedCount };
}
