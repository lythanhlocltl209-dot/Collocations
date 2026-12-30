import type { Collocation } from "@/data/collocations";

export type PracticeModeId =
  | "multiple_choice"
  | "fill_blank"
  | "synonym_matching"
  | "vi_to_en"
  | "contextual_meaning"
  | "error_identification"
  | "exam_simulation";

export interface ErrorSegment {
  text: string;
  label?: string;
}

export interface PracticeQuestion {
  id: string;
  collocation: Collocation;
  kind: PracticeModeId;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanationVi: string;
  passage?: string;
  highlightPhrase?: string;
  segments?: ErrorSegment[];
}

export interface SynonymPair {
  id: string;
  collocationId: string;
  expression: string;
  synonym: string;
  vietnamese: string;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function pickDistractors(target: Collocation, pool: Collocation[], count: number): Collocation[] {
  const sameTopic = pool.filter((c) => c.id !== target.id && c.topic === target.topic);
  const otherTopic = pool.filter((c) => c.id !== target.id && c.topic !== target.topic);
  return [...shuffleArray(sameTopic), ...shuffleArray(otherTopic)].slice(0, count);
}

export function buildMultipleChoiceQuestions(
  pool: Collocation[],
  count = 10,
): PracticeQuestion[] {
  return shuffleArray(pool)
    .slice(0, Math.min(count, pool.length))
    .map((item, idx) => {
      const distractors = pickDistractors(item, pool, 3);
      const byMeaning = idx % 2 === 0;
      const options = shuffleArray([item.expression, ...distractors.map((d) => d.expression)]);
      return {
        id: `mc-${item.id}-${idx}`,
        collocation: item,
        kind: "multiple_choice",
        prompt: byMeaning
          ? `Chọn cụm collocation tương ứng với nghĩa: "${item.vietnamese_meaning}"`
          : `Chọn cụm từ đúng để hoàn thành câu: "${item.example_blank}"`,
        options,
        correctAnswer: item.expression,
        explanationVi: `"${item.expression}" nghĩa là "${item.vietnamese_meaning}" (${item.english_definition}). Ví dụ: ${item.example_sentence}`,
      };
    });
}

export function buildFillBlankQuestions(pool: Collocation[], count = 10): PracticeQuestion[] {
  return shuffleArray(pool)
    .slice(0, Math.min(count, pool.length))
    .map((item, idx) => ({
      id: `fb-${item.id}-${idx}`,
      collocation: item,
      kind: "fill_blank",
      prompt: item.example_blank,
      options: shuffleArray([
        item.expression,
        ...pickDistractors(item, pool, 3).map((d) => d.expression),
      ]),
      correctAnswer: item.expression,
      explanationVi: `Câu hoàn chỉnh: "${item.example_sentence}" — Nghĩa: ${item.vietnamese_example}`,
    }));
}

export function buildSynonymPairs(pool: Collocation[], count = 6): SynonymPair[] {
  const candidates = pool.filter((c) => c.synonyms.length > 0);
  const featured = new Set([
    "put up with",
    "make use of",
    "give rise to",
    "fall short of",
    "shed light on",
  ]);
  const priority = candidates.filter((c) => featured.has(c.expression.toLowerCase()));
  const rest = shuffleArray(candidates.filter((c) => !featured.has(c.expression.toLowerCase())));
  return shuffleArray([...shuffleArray(priority).slice(0, 3), ...rest])
    .slice(0, Math.min(count, candidates.length))
    .map((item) => ({
      id: `syn-${item.id}`,
      collocationId: item.id,
      expression: item.expression,
      synonym: item.synonyms[0] ?? item.english_definition,
      vietnamese: item.vietnamese_meaning,
    }));
}

export function buildViToEnQuestions(pool: Collocation[], count = 10): PracticeQuestion[] {
  return shuffleArray(pool)
    .slice(0, Math.min(count, pool.length))
    .map((item, idx) => ({
      id: `v2e-${item.id}-${idx}`,
      collocation: item,
      kind: "vi_to_en",
      prompt: item.vietnamese_meaning,
      correctAnswer: item.expression,
      explanationVi: `Đáp án chuẩn: "${item.expression}". Từ đồng nghĩa: ${item.synonyms.join(", ")}. Ví dụ: ${item.example_sentence}`,
    }));
}

export function buildContextualQuestions(pool: Collocation[], count = 8): PracticeQuestion[] {
  return shuffleArray(pool)
    .slice(0, Math.min(count, pool.length))
    .map((item, idx) => {
      const distractors = pickDistractors(item, pool, 3);
      const passage = `In recent academic discussions surrounding ${item.topic.toLowerCase()}, experts often emphasize practical evidence. ${item.example_sentence} Understanding this nuance helps high school learners read advanced passages with greater precision.`;
      const options = shuffleArray([
        item.vietnamese_meaning,
        ...distractors.map((d) => d.vietnamese_meaning),
      ]);
      return {
        id: `ctx-${item.id}-${idx}`,
        collocation: item,
        kind: "contextual_meaning",
        prompt:
          "Trong đoạn văn trên, cụm từ được tô sáng gần nghĩa nhất với phương án nào?",
        passage,
        highlightPhrase: item.expression,
        options,
        correctAnswer: item.vietnamese_meaning,
        explanationVi: `"${item.expression}" trong ngữ cảnh này có nghĩa là "${item.vietnamese_meaning}" (${item.english_definition}).`,
      };
    });
}

interface Token {
  word: string;
  tail: string;
  wrong: boolean;
  plain: boolean;
}

function tokenizeSentencePart(part: string): Token[] {
  return part
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const match = /^([A-Za-z][A-Za-z'’-]*?)([.,;:!?]*)$/.exec(raw);
      return match
        ? { word: match[1], tail: match[2], wrong: false, plain: true }
        : { word: raw, tail: "", wrong: false, plain: false };
    });
}

function buildUnderlinedSentence(
  prefix: string,
  wrongPhrase: string,
  suffix: string,
): { segments: ErrorSegment[]; options: string[] } | null {
  const trimmedSuffix = suffix.trimStart();
  const leadingPunct = /^[.,;:!?]+/.exec(trimmedSuffix)?.[0] ?? "";
  const tokens: Token[] = [
    ...tokenizeSentencePart(prefix),
    { word: wrongPhrase, tail: leadingPunct, wrong: true, plain: false },
    ...tokenizeSentencePart(trimmedSuffix.slice(leadingPunct.length)),
  ];
  const wrongIdx = tokens.findIndex((t) => t.wrong);
  const twoWordSpans: Array<{ start: number; len: number }> = [];
  const oneWordSpans: Array<{ start: number; len: number }> = [];

  tokens.forEach((tok, idx) => {
    if (tok.plain) {
      oneWordSpans.push({ start: idx, len: 1 });
      if (!tok.tail && tokens[idx + 1]?.plain) {
        twoWordSpans.push({ start: idx, len: 2 });
      }
    }
  });

  const spanText = (span: { start: number; len: number }) =>
    tokens
      .slice(span.start, span.start + span.len)
      .map((t) => t.word)
      .join(" ");

  let chosen: Array<{ start: number; len: number }> = [];
  for (let attempt = 0; attempt < 60 && chosen.length < 3; attempt++) {
    const candidates = shuffleArray(
      attempt < 20 ? twoWordSpans : [...twoWordSpans, ...oneWordSpans],
    );
    const buffer = attempt < 40 ? 1 : 0;
    const blocked = new Set<number>([wrongIdx]);
    if (buffer) {
      blocked.add(wrongIdx - 1);
      blocked.add(wrongIdx + 1);
    }
    const usedText = new Set<string>([wrongPhrase.toLowerCase()]);
    chosen = [];
    for (const span of candidates) {
      if (chosen.length === 3) break;
      const text = spanText(span).toLowerCase();
      let ok = !usedText.has(text);
      for (let k = span.start; k < span.start + span.len; k++) {
        if (blocked.has(k)) ok = false;
      }
      if (ok) {
        chosen.push(span);
        usedText.add(text);
        for (let k = span.start - buffer; k < span.start + span.len + buffer; k++) {
          blocked.add(k);
        }
      }
    }
  }
  if (chosen.length < 3) return null;

  const spanByStart = new Map(chosen.map((s) => [s.start, s]));
  const segments: ErrorSegment[] = [];
  const options: string[] = [];
  let acc = "";

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const span = tok.wrong ? { start: i, len: 1 } : spanByStart.get(i);
    if (i > 0) acc += " ";
    if (!span) {
      acc += tok.word + tok.tail;
      continue;
    }
    if (acc) segments.push({ text: acc });
    const phrase = spanText(span);
    segments.push({ text: phrase, label: String.fromCharCode(65 + options.length) });
    options.push(phrase);
    i += span.len - 1;
    acc = tokens[i].tail;
  }
  if (acc) segments.push({ text: acc });
  return { segments, options };
}

export function buildErrorIdentificationQuestions(
  pool: Collocation[],
  count = 10,
): PracticeQuestion[] {
  const candidates = pool.filter(
    (c) => c.commonly_confused.length > 0 && c.example_blank.includes("_____"),
  );
  const questions: PracticeQuestion[] = [];
  for (const item of shuffleArray(candidates)) {
    if (questions.length >= count) break;
    const wrongPhrase = shuffleArray(item.commonly_confused)[0];
    const blankPos = item.example_blank.indexOf("_____");
    const built = buildUnderlinedSentence(
      item.example_blank.slice(0, blankPos),
      wrongPhrase,
      item.example_blank.slice(blankPos + 5),
    );
    if (built) {
      questions.push({
        id: `err-${item.id}-${questions.length}`,
        collocation: item,
        kind: "error_identification",
        prompt: built.segments.map((s) => s.text).join(""),
        segments: built.segments,
        options: built.options,
        correctAnswer: wrongPhrase,
        explanationVi: `Phần sai là "${wrongPhrase}". Cần sửa thành "${item.expression}" (${item.vietnamese_meaning}). Câu đúng: ${item.example_sentence}`,
      });
    }
  }
  return questions;
}

export function buildExamSimulationQuestions(
  pool: Collocation[],
  count = 20,
): PracticeQuestion[] {
  return shuffleArray(pool)
    .slice(0, Math.min(count, pool.length))
    .map((item, idx) => {
      const distractors = pickDistractors(item, pool, 3);
      const kindIdx = idx % 3;
      if (kindIdx === 0) {
        const options = shuffleArray([item.expression, ...distractors.map((d) => d.expression)]);
        return {
          id: `exam-${item.id}-${idx}`,
          collocation: item,
          kind: "exam_simulation",
          prompt: `Hoàn thành câu chuẩn THPTQG:\n${item.example_blank}`,
          options,
          correctAnswer: item.expression,
          explanationVi: `Chọn "${item.expression}" (${item.vietnamese_meaning}). Bản dịch: ${item.vietnamese_example}`,
        };
      }
      if (kindIdx === 1 && item.synonyms.length > 0) {
        const targetSyn = item.synonyms[0];
        const options = shuffleArray([
          targetSyn,
          ...distractors.map((d) => d.synonyms[0] ?? d.english_definition),
        ]);
        return {
          id: `exam-${item.id}-${idx}`,
          collocation: item,
          kind: "exam_simulation",
          prompt: `Tìm từ/cụm từ ĐỒNG NGHĨA gần nhất với "${item.expression}" trong câu:\n${item.example_sentence}`,
          options,
          correctAnswer: targetSyn,
          explanationVi: `"${item.expression}" (${item.vietnamese_meaning}) đồng nghĩa với "${targetSyn}". Các từ gần nghĩa khác: ${item.synonyms.join(", ")}.`,
        };
      }
      const trapOptions = [
        ...item.commonly_confused,
        ...distractors.map((d) => d.expression),
      ].slice(0, 3);
      const options = shuffleArray([item.expression, ...trapOptions]);
      return {
        id: `exam-${item.id}-${idx}`,
        collocation: item,
        kind: "exam_simulation",
        prompt: `Chọn kết hợp từ tự nhiên và chính xác nhất tương ứng với "${item.vietnamese_meaning}":`,
        options,
        correctAnswer: item.expression,
        explanationVi: `Kết hợp từ chuẩn là "${item.expression}". Tránh nhầm với: ${item.commonly_confused.join(", ")}.`,
      };
    });
}

export function checkViToEnAnswer(input: string, expected: string): boolean {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/['’`]/g, "'")
      .replace(/[.,!?;:()]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const got = normalize(input);
  const want = normalize(expected);
  if (!got) return false;
  if (got === want) return true;
  const stripped = want
    .replace(/\b(someone|one's|a|b)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return stripped.length > 3 && got === stripped;
}

export interface SynonymSprintQuestion {
  id: string;
  collocation: Collocation;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

export function buildSynonymSprintQuestions(
  pool: Collocation[],
  count = 40,
): SynonymSprintQuestion[] {
  const candidates = pool.filter((c) => c.synonyms.length > 0);
  return shuffleArray(candidates)
    .slice(0, Math.min(count, candidates.length))
    .map((item, idx) => {
      const targetSyn = item.synonyms[0];
      const otherSyns = shuffleArray(
        candidates
          .filter((c) => c.id !== item.id && c.synonyms.length > 0)
          .map((c) => c.synonyms[0]),
      ).filter((s) => s.toLowerCase() !== targetSyn.toLowerCase());

      // Mix commonly_confused traps right into the choices for high-speed discrimination
      const traps = shuffleArray([
        ...item.commonly_confused.filter(
          (t) => t.toLowerCase() !== targetSyn.toLowerCase(),
        ),
        ...otherSyns,
      ]);

      const uniqueDistractors: string[] = [];
      for (const t of traps) {
        if (uniqueDistractors.length >= 3) break;
        if (
          !uniqueDistractors.some((d) => d.toLowerCase() === t.toLowerCase()) &&
          t.toLowerCase() !== targetSyn.toLowerCase()
        ) {
          uniqueDistractors.push(t);
        }
      }

      return {
        id: `sprint-${item.id}-${idx}`,
        collocation: item,
        prompt: item.expression,
        options: shuffleArray([targetSyn, ...uniqueDistractors]),
        correctAnswer: targetSyn,
        explanationVi: `"${item.expression}" (${item.vietnamese_meaning}) ≈ "${targetSyn}".`,
      };
    });
}

