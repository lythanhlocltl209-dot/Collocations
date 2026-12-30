import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-helium";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập biến môi trường GEMINI_API_KEY trong Settings > Secrets.",
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const VOCAB_ITEM_SCHEMA = {
  type: "object",
  properties: {
    expression: { type: "string", description: "English collocation or advanced phrase" },
    vietnamese_meaning: { type: "string", description: "Accurate Vietnamese meaning" },
    english_definition: { type: "string", description: "Short English definition" },
    example_sentence: { type: "string", description: "Clear academic English example sentence" },
    vietnamese_example: { type: "string", description: "Vietnamese translation of the example" },
    difficulty: { type: "string", enum: ["B2", "B2+", "C1", "C1+"] },
    topic: { type: "string", description: "Matching topic category in English" },
  },
  required: [
    "expression",
    "vietnamese_meaning",
    "english_definition",
    "example_sentence",
    "vietnamese_example",
    "difficulty",
    "topic",
  ],
};

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    number: { type: "integer", description: "1-based question number" },
    prompt: { type: "string", description: "Question stem or arrangement sentences (a, b, c, d, e)" },
    options: {
      type: "array",
      items: { type: "string" },
      description: "Exactly 4 answer choices without A./B./C./D. prefix",
    },
    correctIndex: {
      type: "integer",
      description: "0 for A, 1 for B, 2 for C, 3 for D",
    },
    explanationVi: {
      type: "string",
      description: "Clear Vietnamese rationale explaining why the correct answer fits the context",
    },
    evidenceQuote: {
      type: "string",
      description: "Exact supporting keyword or sentence quoted from the passage",
    },
    distractorAnalysis: {
      type: "array",
      items: { type: "string" },
      description: "Exactly 3 concise Vietnamese bullets explaining where each wrong option fails",
    },
    keyVocab: {
      type: "array",
      items: VOCAB_ITEM_SCHEMA,
      description: "1 to 2 important B2-C1 collocations or phrases from this question",
    },
  },
  required: [
    "number",
    "prompt",
    "options",
    "correctIndex",
    "explanationVi",
    "evidenceQuote",
    "distractorAnalysis",
    "keyVocab",
  ],
};

const PASSAGE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    subtitle: { type: "string" },
    label: { type: "string" },
    content: {
      type: "string",
      description:
        "Shared reading text with numbered blanks like (1) _______ or paragraph labels [I], [II], [III], [IV]. Empty string for sentence arrangement.",
    },
    questions: {
      type: "array",
      items: QUESTION_SCHEMA,
    },
  },
  required: ["title", "label", "content", "questions"],
};

const SECTION_SCHEMA = {
  type: "object",
  properties: {
    partNumber: { type: "integer" },
    partType: {
      type: "string",
      enum: ["cloze_short", "arrangement", "cloze_long", "reading_comprehension"],
    },
    title: { type: "string" },
    instructions: { type: "string" },
    passages: {
      type: "array",
      items: PASSAGE_SCHEMA,
    },
  },
  required: ["partNumber", "partType", "title", "instructions", "passages"],
};

const SOLVE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    solved: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          correctIndex: { type: "integer" },
          explanationVi: { type: "string" },
          evidenceQuote: { type: "string" },
          distractorAnalysis: {
            type: "array",
            items: { type: "string" },
          },
          keyVocab: {
            type: "array",
            items: VOCAB_ITEM_SCHEMA,
          },
        },
        required: [
          "id",
          "correctIndex",
          "explanationVi",
          "evidenceQuote",
          "distractorAnalysis",
          "keyVocab",
        ],
      },
    },
  },
  required: ["solved"],
};

const SUGGEST_COLLOCATION_SCHEMA = {
  type: "object",
  properties: {
    vietnamese_meaning: { type: "string" },
    english_definition: { type: "string" },
    example_sentence: { type: "string" },
    vietnamese_example: { type: "string" },
    example_blank: { type: "string" },
    synonyms: { type: "array", items: { type: "string" } },
    commonly_confused: { type: "array", items: { type: "string" } },
    difficulty: { type: "string", enum: ["B2", "B2+", "C1", "C1+"] },
    topic: { type: "string" },
    word_type: { type: "string" },
  },
  required: [
    "vietnamese_meaning",
    "english_definition",
    "example_sentence",
    "vietnamese_example",
    "example_blank",
    "synonyms",
    "commonly_confused",
    "difficulty",
    "topic",
    "word_type",
  ],
};

const FILL_MISSING_VOCAB_SCHEMA = {
  type: "object",
  properties: {
    filled: {
      type: "array",
      items: {
        type: "object",
        properties: {
          expression: { type: "string" },
          vietnamese_meaning: { type: "string" },
          english_definition: { type: "string" },
          example_sentence: { type: "string" },
          vietnamese_example: { type: "string" },
          example_blank: { type: "string" },
          synonyms: { type: "array", items: { type: "string" } },
          commonly_confused: { type: "array", items: { type: "string" } },
          difficulty: { type: "string", enum: ["B2", "B2+", "C1", "C1+"] },
          topic: { type: "string" },
          word_type: { type: "string" },
        },
        required: [
          "expression",
          "vietnamese_meaning",
          "english_definition",
          "example_sentence",
          "vietnamese_example",
          "example_blank",
          "synonyms",
          "commonly_confused",
          "difficulty",
          "topic",
          "word_type",
        ],
      },
    },
  },
  required: ["filled"],
};

function getRoleDirective(role: string): string {
  switch (role) {
    case "examiner":
      return "Vai trò: Giám khảo chấm thi THPT 2026 nghiêm khắc. Giải thích súc tích, học thuật, chỉ rõ bẫy ngôn ngữ và tiêu chí phân loại điểm 8-9-10.";
    case "study_buddy":
      return "Vai trò: Bạn học ôn nhanh thân thiện. Giải thích dễ nhớ, chỉ mẹo loại nhanh 3 đáp án sai trong 10 giây và nhấn mạnh cụm collocation hay ra thi.";
    case "tutor":
    default:
      return "Vai trò: Gia sư Tiếng Anh THPT tận tâm gợi ý từng bước. Giải thích rõ ràng từng bước suy luận, trích dẫn chính xác vị trí dẫn chứng trong bài và lý do loại từng phương án nhiễu.";
  }
}

function getPartSpec(partType: string, questionCount: number, startNum: number): string {
  const endNum = startNum + questionCount - 1;
  switch (partType) {
    case "cloze_short": {
      const passageCount = questionCount >= 12 ? 2 : 1;
      const perPassage = Math.ceil(questionCount / passageCount);
      return `PHẦN 1 — Điền từ/cụm từ ngắn vào bài đọc ứng dụng (${questionCount} câu, từ câu ${startNum} đến ${endNum}, gồm ${passageCount} bài đọc ngắn mỗi bài ${perPassage} câu: thông báo/quảng cáo/tờ rơi).
- Bài đọc PHẢI đánh số chỗ trống đúng dạng (${startNum}) _______ ... (${endNum}) _______.
- Kiểm tra: từ loại, trật tự tính từ, rút gọn mệnh đề quan hệ, giới từ, collocation B2-C1, lượng từ/từ nối, cụm động từ.
- TUYỆT ĐỐI KHÔNG ra câu phát âm hay trọng âm.`;
    }
    case "arrangement":
      return `PHẦN 2 — Sắp xếp hội thoại, lá thư, đoạn văn logic (${questionCount} câu, từ câu ${startNum} đến ${endNum}).
- content của passage để chuỗi rỗng "".
- Trong prompt mỗi câu, liệt kê các câu a., b., c., d. (và e. cho lá thư/đoạn văn) cách nhau bằng xuống dòng \\n rõ ràng.
- 4 phương án options là 4 thứ tự sắp xếp hợp lý dạng "c-a-b", "a-d-b-e-c" v.v.`;
    case "cloze_long":
      return `PHẦN 3 — Điền câu / mệnh đề / cụm từ dài vào đoạn văn (${questionCount} câu, từ câu ${startNum} đến ${endNum}).
- 1 bài đọc học thuật khoảng 220-280 từ có đúng ${questionCount} chỗ trống đánh số (${startNum}) _______ đến (${endNum}) _______.
- Mỗi câu có 4 phương án là mệnh đề quan hệ, cấu trúc phân từ, mệnh đề độc lập hoặc câu liên kết mạch văn dài 8-18 từ.`;
    case "reading_comprehension":
    default:
      return `PHẦN 4 — Đọc hiểu học thuật (${questionCount} câu, từ câu ${startNum} đến ${endNum}).
- Viết 1 bài đọc hoàn chỉnh ${
        questionCount >= 10
          ? "khoảng 420-500 từ, chia 4 đoạn có đánh dấu [I], [II], [III], [IV] để có 1 câu chèn câu vào đoạn văn"
          : "khoảng 300-360 từ, chia 4 đoạn rõ ràng"
      }.
- Đa dạng dạng câu chuẩn Bộ GD&ĐT 2026: NOT mentioned, OPPOSITE/CLOSEST meaning, reference, paraphrase câu gạch chân, TRUE according to the passage, tìm đoạn văn chứa thông tin${
        questionCount >= 10 ? ", chèn câu [I]-[IV], tóm tắt đoạn, suy luận, ý chính toàn bài" : ""
      }.`;
  }
}

async function runStructuredJson<T>(params: {
  systemInstruction: string;
  input: string | Array<Record<string, unknown>>;
  schema: Record<string, unknown>;
  thinkingLevel?: "low" | "medium";
}): Promise<T> {
  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    system_instruction: params.systemInstruction,
    input: params.input as any,
    generation_config: params.thinkingLevel
      ? { thinking_level: params.thinkingLevel }
      : undefined,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: params.schema,
    },
    store: false,
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error("AI không trả về dữ liệu JSON hợp lệ. Vui lòng thử lại.");
  }
  return JSON.parse(raw) as T;
}

export async function handleAiRequest(body: Record<string, unknown>): Promise<unknown> {
  const action = typeof body.action === "string" ? body.action : "";

  if (action === "generate_section") {
    const role = typeof body.role === "string" ? body.role : "tutor";
    const topic = typeof body.topic === "string" ? body.topic : "Environment";
    const customContext =
      typeof body.customContext === "string"
        ? body.customContext.trim().slice(0, 400)
        : "";
    const difficulty = typeof body.difficulty === "string" ? body.difficulty : "B2+";
    const partType = typeof body.partType === "string" ? body.partType : "cloze_short";
    const partNumber =
      partType === "cloze_short"
        ? 1
        : partType === "arrangement"
          ? 2
          : partType === "cloze_long"
            ? 3
            : 4;
    const questionStartNumber = Math.max(
      1,
      Math.min(40, Number(body.questionStartNumber) || 1),
    );
    const questionCount = Math.max(1, Math.min(12, Number(body.questionCount) || 6));

    const systemInstruction = `Bạn là chuyên gia biên soạn đề thi Tiếng Anh Tốt nghiệp THPT Việt Nam năm 2026+ (100% thuần THPT, không ra IELTS, không có câu phát âm hoặc trọng âm).
${getRoleDirective(role)}
Yêu cầu bắt buộc:
- Toàn bộ ngữ liệu tiếng Anh tự nhiên, chuẩn học thuật trình độ ${difficulty}, lồng ghép collocation B2-C1.
- Đáp án phải duy nhất 1 đáp án đúng (correctIndex từ 0 đến 3).
- Mọi câu PHẢI có đủ 3 ý giải thích chuẩn THPT 2026:
  (1) evidenceQuote: từ khóa / câu dẫn chứng trích nguyên văn từ bài.
  (2) explanationVi: vì sao đáp án đúng khớp ngữ cảnh, cấu trúc và collocation.
  (3) distractorAnalysis: đúng 3 dòng giải thích rõ 3 phương án nhiễu sai ở điểm nào.
- Kèm 1-2 keyVocab trọng tâm để lưu vào Flashcard SRS.
- Trả về đúng JSON theo schema.`;

    const contextLine = customContext
      ? `Chủ đề nền: ${topic}. Bối cảnh cụ thể do học sinh chọn: "${customContext}".`
      : `Chủ đề trọng tâm: ${topic}.`;

    const prompt = `Hãy biên soạn 1 phần đề thi Tiếng Anh THPT 2026:
- partNumber: ${partNumber}
- partType: "${partType}"
- Trình độ: ${difficulty}
- ${contextLine}
- Chi tiết định dạng:
${getPartSpec(partType, questionCount, questionStartNumber)}

Đảm bảo đánh số câu hỏi tuần tự từ ${questionStartNumber} đến ${
      questionStartNumber + questionCount - 1
    } và đủ đúng ${questionCount} câu hỏi.`;

    const section = await runStructuredJson({
      systemInstruction,
      input: prompt,
      schema: SECTION_SCHEMA,
      thinkingLevel: "low",
    });

    return { ok: true, section };
  }

  if (action === "solve_questions") {
    const passageContent =
      typeof body.passageContent === "string"
        ? body.passageContent.slice(0, 20_000)
        : "";
    const partType =
      typeof body.partType === "string" ? body.partType : "reading_comprehension";
    const role = typeof body.role === "string" ? body.role : "tutor";
    const questions = Array.isArray(body.questions) ? body.questions.slice(0, 15) : [];

    if (questions.length === 0) {
      throw new Error("Không có câu hỏi nào cần điền bù.");
    }

    const systemInstruction = `Bạn là giáo viên luyện thi Tiếng Anh Tốt nghiệp THPT 2026 đạt điểm 10.
${getRoleDirective(role)}
Nhiệm vụ: Điền bù đáp án (nếu existingCorrectIndex là null) và lời giải chuẩn 3 ý cho từng câu hỏi:
1. evidenceQuote: từ khóa hoặc câu dẫn chứng nguyên văn từ bài đọc.
2. explanationVi: vì sao đáp án đúng khớp ngữ nghĩa, collocation và ngữ pháp.
3. distractorAnalysis: đúng 3 dòng chỉ rõ 3 phương án nhiễu còn lại sai ở điểm nào.
4. keyVocab: 1-2 collocation B2-C1 trọng tâm đáng lưu vào Flashcard SRS.
QUY TẮC: Nếu existingCorrectIndex đã là 0, 1, 2 hoặc 3 thì PHẢI giữ nguyên đáp án đó, không tự đổi đáp án. Giữ nguyên trường "id" khớp 100% đầu vào.`;

    const prompt = `Dạng bài: ${partType}
${
  passageContent
    ? `Bài đọc dùng chung:\n"""\n${passageContent}\n"""\n`
    : "(Không có bài đọc chung - dạng sắp xếp/độc lập)\n"
}
Danh sách câu hỏi cần AI điền bù:
${JSON.stringify(questions, null, 2)}`;

    const result = await runStructuredJson<{ solved: unknown[] }>({
      systemInstruction,
      input: prompt,
      schema: SOLVE_RESPONSE_SCHEMA,
      thinkingLevel: "low",
    });

    return { ok: true, solved: result.solved ?? [] };
  }

  if (action === "suggest_collocation") {
    const expression =
      typeof body.expression === "string" ? body.expression.trim().slice(0, 120) : "";
    if (expression.length < 2) {
      throw new Error("Vui lòng nhập cụm từ tiếng Anh hợp lệ.");
    }

    const systemInstruction = `Bạn là từ điển học thuật Tiếng Anh THPTQG (B2-C1) dành cho học sinh Việt Nam.
Trả về đúng JSON gồm nghĩa tiếng Việt tự nhiên, định nghĩa tiếng Anh ngắn gọn, câu ví dụ học thuật, bản dịch tiếng Việt, câu điền khuyết có dấu _____, 2-3 từ đồng nghĩa, 2-3 cụm dễ nhầm lẫn, trình độ (B2/B2+/C1/C1+), topic thuộc 1 trong 16 chủ đề chuẩn ("Academic verb phrases", "Verb + preposition combinations", "Fixed expressions", "Phrasal verbs", "Academic synonyms", "Cause and effect", "Argumentation and opinion", "Environment", "Education", "Technology", "Society", "Health", "Economics", "Advanced vocabulary", "Relative pronouns", "Connectors") và word_type.`;

    const suggestion = await runStructuredJson({
      systemInstruction,
      input: `Hãy biên soạn dữ liệu học tập cho cụm từ / collocation: "${expression}"`,
      schema: SUGGEST_COLLOCATION_SCHEMA,
      thinkingLevel: "low",
    });

    return { ok: true, suggestion };
  }

  if (action === "fill_missing_vocab") {
    const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
    if (items.length === 0) {
      throw new Error("Không có cụm từ nào cần AI điền bù.");
    }

    const systemInstruction = `Bạn là từ điển học thuật Tiếng Anh THPT 2026 (B2-C1).
Điền bù các trường còn thiếu (nghĩa tiếng Việt, định nghĩa tiếng Anh, câu ví dụ học thuật, dịch ví dụ, câu điền khuyết có _____, từ đồng nghĩa, cụm dễ nhầm, độ khó B2/B2+/C1/C1+, chủ đề thuộc 16 chủ đề chuẩn, word_type).
QUY TẮC: Giữ nguyên chính xác trường "expression" của đầu vào và tôn trọng dữ liệu đã có.`;

    const res = await runStructuredJson<{ filled: unknown[] }>({
      systemInstruction,
      input: `Hãy điền bù thông tin học thuật cho danh sách collocation sau:\n${JSON.stringify(items, null, 2)}`,
      schema: FILL_MISSING_VOCAB_SCHEMA,
      thinkingLevel: "low",
    });

    return { ok: true, filled: res.filled ?? [] };
  }

  throw new Error(`Hành động AI không hợp lệ: "${action}"`);
}

// Vercel Serverless Function compatibility
export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method Not Allowed" });
    return;
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body ?? {};
    const result = await handleAiRequest(body);
    res.status(200).json(result);
  } catch (err: any) {
    const message = err?.message || "Lỗi xử lý AI từ máy chủ.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 400;
    res.status(status).json({ ok: false, error: message });
  }
}
