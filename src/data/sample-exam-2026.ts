import type { Exam } from "@/types/exam";

export const SAMPLE_EXAM_2026: Exam = {
  id: "thpt-2026-mau-01",
  title: "Đề Minh Họa Chuẩn Cấu Trúc THPT 2026 — Đề số 01",
  description:
    "Đề thi chuẩn 40 câu / 50 phút (0,25 điểm/câu, tổng 10 điểm), KHÔNG có phát âm/trọng âm. Đầy đủ 4 phần theo định dạng Bộ GD&ĐT 2026 kèm giải thích dẫn chứng chi tiết và từ vựng collocation trọng tâm.",
  year: 2026,
  durationMinutes: 50,
  pointsPerQuestion: 0.25,
  difficulty: "B2+",
  topic: "Tổng hợp B2–C1 (Công nghệ, Môi trường, Giáo dục, Kinh tế)",
  source: "builtin",
  category: "bo_gddt",
  createdAt: "2026-01-15T08:00:00.000Z",
  updatedAt: "2026-01-15T08:00:00.000Z",
  sections: [
    {
      id: "sec-1",
      partNumber: 1,
      partType: "cloze_short",
      title: "Phần 1: Đọc điền thông báo, quảng cáo & tờ rơi (Câu 1–12)",
      instructions:
        "Read the following advertisement and leaflet and mark the letter A, B, C, or D on your answer sheet to indicate the option that best fits each of the numbered blanks from 1 to 12.",
      passages: [
        {
          id: "p-1a",
          label: "Bài đọc 1 · Quảng cáo (Câu 1–6)",
          title: "FUTURE-READY DIGITAL SKILLS BOOTCAMP 2026",
          subtitle: "Empower Your Career Before Graduation",
          content: `Are you a high school student eager to stand out in an increasingly competitive job market? Join our intensive six-week Future-Ready Bootcamp, (1) _______ to equip young learners with practical data literacy and ethical AI habits.

Rather than relying on passive lectures, participants work on (2) _______ projects mentored by industry engineers. Throughout the course, you will learn how to (3) _______ informed decisions using real datasets instead of guesswork. Every Saturday, guest speakers will also shed light (4) _______ emerging career paths in green technology and digital design.

Students who complete the final capstone showcase will receive a verified certificate and gain priority access (5) _______ our summer internship network. Seats are strictly limited to ensure personalized feedback, so do not hesitate (6) _______ your spot before May 20th!`,
          questions: [
            {
              id: "m26-q1",
              number: 1,
              prompt: "Choose the best option for blank (1).",
              options: ["designing", "designed", "which designed", "to design"],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng tại câu 2 đoạn 1: 'Join our intensive six-week Future-Ready Bootcamp, (1) _______ to equip...'. Đây là dạng rút gọn mệnh đề quan hệ mang nghĩa bị động ('which is designed to equip') nên dùng quá khứ phân từ 'designed'.",
              evidenceQuote: "Future-Ready Bootcamp, (1) designed to equip young learners",
              distractorAnalysis: [
                "A. designing: phân từ hiện tại mang nghĩa chủ động, sai vì Bootcamp 'được thiết kế'.",
                "C. which designed: thiếu trợ động từ 'is' để tạo bị động.",
                "D. to design: không khớp cấu trúc mệnh đề quan hệ bổ nghĩa sau dấu phẩy.",
              ],
              keyVocab: [
                {
                  expression: "equip someone with",
                  vietnamese_meaning: "trang bị cho ai cái gì (kỹ năng, kiến thức)",
                  english_definition: "to provide someone with the necessary skills or tools",
                  example_sentence: "Modern schools aim to equip students with critical thinking skills.",
                  vietnamese_example: "Các trường học hiện đại hướng tới trang bị cho học sinh kỹ năng tư duy phản biện.",
                  difficulty: "B2",
                  topic: "Education",
                },
              ],
            },
            {
              id: "m26-q2",
              number: 2,
              prompt: "Choose the best option for blank (2).",
              options: [
                "hands-on collaborative",
                "collaborative hands-on",
                "hand-on collaboratively",
                "collaborating hands-on",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng tại câu 1 đoạn 2: 'work on (2) _______ projects'. Cần hai tính từ bổ nghĩa cho danh từ 'projects', trong đó 'hands-on' (thực hành thực tế) đứng trước tính từ chỉ tính chất cộng tác 'collaborative' tạo cụm tự nhiên 'hands-on collaborative projects'.",
              evidenceQuote: "participants work on (2) hands-on collaborative projects",
              distractorAnalysis: [
                "B. collaborative hands-on: trật tự kém tự nhiên trong văn phong học thuật/quảng cáo.",
                "C. hand-on collaboratively: sai chính tả 'hand-on' và dùng sai trạng từ bổ nghĩa danh từ.",
                "D. collaborating hands-on: không dùng V-ing thay cho tính từ 'collaborative' ở đây.",
              ],
              keyVocab: [
                {
                  expression: "hands-on experience",
                  vietnamese_meaning: "kinh nghiệm thực hành trực tiếp",
                  english_definition: "practical knowledge gained by directly doing something",
                  example_sentence: "Internships give graduates invaluable hands-on experience.",
                  vietnamese_example: "Các kỳ thực tập mang lại cho sinh viên tốt nghiệp kinh nghiệm thực hành vô giá.",
                  difficulty: "B2+",
                  topic: "Education",
                },
              ],
            },
            {
              id: "m26-q3",
              number: 3,
              prompt: "Choose the best option for blank (3).",
              options: ["do", "take", "make", "give"],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng tại câu 2 đoạn 2: '(3) _______ informed decisions'. Collocation cố định chuẩn B2–C1 là 'make an informed decision' (đưa ra quyết định sáng suốt dựa trên thông tin đầy đủ).",
              evidenceQuote: "learn how to (3) make informed decisions using real datasets",
              distractorAnalysis: [
                "A. do: không kết hợp với 'decisions'.",
                "B. take: trong tiếng Anh-Anh có 'take a decision' nhưng với tính từ 'informed' chuẩn collocation thi THPT là 'make informed decisions'.",
                "D. give: sai kết hợp từ.",
              ],
              keyVocab: [
                {
                  expression: "make an informed decision",
                  vietnamese_meaning: "đưa ra quyết định sáng suốt dựa trên thông tin đầy đủ",
                  english_definition: "to make a choice based on clear facts and understanding",
                  example_sentence: "Data literacy helps citizens make informed decisions about public policy.",
                  vietnamese_example: "Hiểu biết dữ liệu giúp công dân đưa ra quyết định sáng suốt về chính sách công.",
                  difficulty: "B2+",
                  topic: "Academic verb phrases",
                },
              ],
            },
            {
              id: "m26-q4",
              number: 4,
              prompt: "Choose the best option for blank (4).",
              options: ["at", "for", "on", "with"],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng tại câu 3 đoạn 2: 'shed light (4) _______ emerging career paths'. Thành ngữ/collocation cố định là 'shed light on something' (làm sáng tỏ điều gì).",
              evidenceQuote: "guest speakers will also shed light (4) on emerging career paths",
              distractorAnalysis: [
                "A. at: không đi với 'shed light'.",
                "B. for: sai giới từ cố định.",
                "D. with: sai giới từ cố định.",
              ],
              keyVocab: [
                {
                  expression: "shed light on",
                  vietnamese_meaning: "làm sáng tỏ, giải thích rõ điều gì",
                  english_definition: "to help clarify or explain a complex situation",
                  example_sentence: "Recent studies shed light on how sleep affects memory retention.",
                  vietnamese_example: "Các nghiên cứu gần đây làm sáng tỏ cách giấc ngủ ảnh hưởng tới khả năng ghi nhớ.",
                  difficulty: "C1",
                  topic: "Fixed expressions",
                },
              ],
            },
            {
              id: "m26-q5",
              number: 5,
              prompt: "Choose the best option for blank (5).",
              options: ["into", "to", "toward", "over"],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng tại câu 1 đoạn 3: 'gain priority access (5) _______ our summer internship network'. Danh từ 'access' luôn đi với giới từ 'to' ('gain access to something' = có quyền tiếp cận cái gì).",
              evidenceQuote: "gain priority access (5) to our summer internship network",
              distractorAnalysis: [
                "A. into: bẫy dịch nghĩa từng chữ từ tiếng Việt ('vào trong').",
                "C. toward: dùng cho phương hướng, không đi với 'access'.",
                "D. over: không đi với 'access'.",
              ],
              keyVocab: [
                {
                  expression: "gain access to",
                  vietnamese_meaning: "có quyền tiếp cận, truy cập vào",
                  english_definition: "to obtain the right or opportunity to use or enter something",
                  example_sentence: "Rural schools need broadband so pupils can gain access to digital libraries.",
                  vietnamese_example: "Trường học vùng nông thôn cần mạng băng rộng để học sinh tiếp cận thư viện số.",
                  difficulty: "B2",
                  topic: "Verb + preposition combinations",
                },
              ],
            },
            {
              id: "m26-q6",
              number: 6,
              prompt: "Choose the best option for blank (6).",
              options: ["reserving", "reserve", "to reserve", "reserved"],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng tại câu cuối đoạn 3: 'do not hesitate (6) _______ your spot'. Cấu trúc động từ nguyên mẫu có 'to': 'hesitate to do something' (ngần ngại làm gì).",
              evidenceQuote: "so do not hesitate (6) to reserve your spot before May 20th",
              distractorAnalysis: [
                "A. reserving: 'hesitate' không đi trực tiếp với V-ing.",
                "B. reserve: thiếu 'to' sau động từ 'hesitate'.",
                "D. reserved: sai dạng động từ.",
              ],
              keyVocab: [
                {
                  expression: "stand out",
                  vietnamese_meaning: "nổi bật hơn hẳn so với xung quanh",
                  english_definition: "to be noticeably better or more distinct than others",
                  example_sentence: "Strong communication skills help candidates stand out in interviews.",
                  vietnamese_example: "Kỹ năng giao tiếp tốt giúp ứng viên nổi bật trong các buổi phỏng vấn.",
                  difficulty: "B2",
                  topic: "Phrasal verbs",
                },
              ],
            },
          ],
        },
        {
          id: "p-1b",
          label: "Bài đọc 2 · Tờ rơi (Câu 7–12)",
          title: "ZERO-WASTE CAMPUS INITIATIVE",
          subtitle: "Small Daily Shifts, Lasting Ecological Impact",
          content: `Every school year, a typical urban high school generates tonnes of single-use plastic and avoidable paper waste. (7) _______ recent city sustainability audits, nearly 60% of canteen rubbish could be eliminated through simple habit changes.

Here is how you can (8) _______ part in building a cleaner campus starting this Monday:
• Bring a refillable bottle and a reusable lunch box. Students who do so receive a 15% discount on (9) _______ meal at the school cafeteria.
• Sort organic scraps, clean paper, and recyclables accurately at the colour-coded stations. (10) _______ careless disposal contaminates entire batches of recyclable paper, please double-check the labels before tossing anything away.
• Donate textbooks and uniforms in good condition to the Green Swap Shelf instead of throwing them out. This helps (11) _______ down on landfill volume while supporting younger students.

Remember: lasting environmental change does not require perfection from a few people; it depends on consistent (12) _______ from the whole community.`,
          questions: [
            {
              id: "m26-q7",
              number: 7,
              prompt: "Choose the best option for blank (7).",
              options: ["In spite of", "According to", "Instead of", "Owing to"],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng đầu câu 2 đoạn 1: '(7) _______ recent city sustainability audits, nearly 60%...'. Cụm giới từ trích dẫn nguồn số liệu/báo cáo là 'According to' (theo như).",
              evidenceQuote: "(7) According to recent city sustainability audits, nearly 60%...",
              distractorAnalysis: [
                "A. In spite of: mang nghĩa 'mặc dù', sai logic với việc dẫn nguồn số liệu.",
                "C. Instead of: mang nghĩa 'thay vì', không phù hợp ngữ cảnh.",
                "D. Owing to: mang nghĩa 'bởi vì', nhưng cuộc kiểm toán không phải là nguyên nhân gây ra 60% rác.",
              ],
              keyVocab: [
                {
                  expression: "single-use plastic",
                  vietnamese_meaning: "nhựa dùng một lần",
                  english_definition: "plastic items intended to be used only once before disposal",
                  example_sentence: "Several coastal cities have banned single-use plastic bags.",
                  vietnamese_example: "Nhiều thành phố ven biển đã cấm túi nhựa dùng một lần.",
                  difficulty: "B2",
                  topic: "Environment",
                },
              ],
            },
            {
              id: "m26-q8",
              number: 8,
              prompt: "Choose the best option for blank (8).",
              options: ["take", "play", "bring", "hold"],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng đoạn 2: 'how you can (8) _______ part in building a cleaner campus'. Collocation cố định là 'take part in' (= participate in: tham gia vào).",
              evidenceQuote: "Here is how you can (8) take part in building a cleaner campus",
              distractorAnalysis: [
                "B. play: chỉ dùng 'play a part in' (phải có mạo từ 'a', mang nghĩa đóng vai trò).",
                "C. bring: không kết hợp với 'part in'.",
                "D. hold: sai collocation.",
              ],
              keyVocab: [
                {
                  expression: "take part in",
                  vietnamese_meaning: "tham gia vào hoạt động/phong trào",
                  english_definition: "to participate actively in an event or activity",
                  example_sentence: "Over 400 volunteers took part in the river clean-up campaign.",
                  vietnamese_example: "Hơn 400 tình nguyện viên đã tham gia chiến dịch dọn sạch dòng sông.",
                  difficulty: "B2",
                  topic: "Academic verb phrases",
                },
              ],
            },
            {
              id: "m26-q9",
              number: 9,
              prompt: "Choose the best option for blank (9).",
              options: ["many", "every", "other", "several"],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng tại gạch đầu dòng 1: 'a 15% discount on (9) _______ meal'. Danh từ 'meal' ở dạng số ít đếm được nên chỉ đi với lượng từ 'every' (mỗi bữa ăn).",
              evidenceQuote: "receive a 15% discount on (9) every meal at the school cafeteria",
              distractorAnalysis: [
                "A. many: đi với danh từ đếm được số nhiều ('meals').",
                "C. other: đi với danh từ số nhiều hoặc không đếm được, không đi trực tiếp với 'meal' số ít.",
                "D. several: đi với danh từ đếm được số nhiều.",
              ],
              keyVocab: [
                {
                  expression: "ecological impact",
                  vietnamese_meaning: "tác động sinh thái / môi trường",
                  english_definition: "the effect of human activity on ecosystems and the environment",
                  example_sentence: "Switching to solar panels significantly lowers a factory's ecological impact.",
                  vietnamese_example: "Chuyển sang điện mặt trời làm giảm đáng kể tác động sinh thái của nhà máy.",
                  difficulty: "B2+",
                  topic: "Environment",
                },
              ],
            },
            {
              id: "m26-q10",
              number: 10,
              prompt: "Choose the best option for blank (10).",
              options: ["Although", "Unless", "Since", "Whereas"],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng tại gạch đầu dòng 2: '(10) _______ careless disposal contaminates entire batches..., please double-check the labels'. Mệnh đề trước nêu nguyên nhân (vứt bừa bãi làm hỏng cả mẻ giấy tái chế), mệnh đề sau nêu lời khuyên -> dùng liên từ chỉ nguyên nhân 'Since' (= Because).",
              evidenceQuote: "(10) Since careless disposal contaminates entire batches of recyclable paper, please double-check",
              distractorAnalysis: [
                "A. Although: chỉ sự nhượng bộ/tương phản, sai quan hệ nhân quả.",
                "B. Unless: nghĩa là 'trừ khi', sai hoàn toàn về nghĩa.",
                "D. Whereas: dùng để đối chiếu hai vế trái ngược nhau.",
              ],
              keyVocab: [
                {
                  expression: "careless disposal",
                  vietnamese_meaning: "việc vứt bỏ rác bừa bãi, thiếu ý thức",
                  english_definition: "the act of throwing away waste without proper care or sorting",
                  example_sentence: "Careless disposal of batteries can pollute groundwater for decades.",
                  vietnamese_example: "Vứt bỏ pin bừa bãi có thể làm ô nhiễm nguồn nước ngầm trong nhiều thập kỷ.",
                  difficulty: "B2+",
                  topic: "Environment",
                },
              ],
            },
            {
              id: "m26-q11",
              number: 11,
              prompt: "Choose the best option for blank (11).",
              options: ["cut", "put", "turn", "break"],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng tại gạch đầu dòng 3: 'helps (11) _______ down on landfill volume'. Cụm động từ chuẩn B2 là 'cut down on something' (cắt giảm lượng cái gì).",
              evidenceQuote: "This helps (11) cut down on landfill volume",
              distractorAnalysis: [
                "B. put: 'put down' là đặt xuống/ghi chú, không có 'put down on'.",
                "C. turn: 'turn down' là từ chối/vặn nhỏ, không đi với 'on'.",
                "D. break: 'break down' là hỏng hóc/phân hủy, không dùng cấu trúc 'break down on'.",
              ],
              keyVocab: [
                {
                  expression: "cut down on",
                  vietnamese_meaning: "cắt giảm mức tiêu thụ hoặc lượng rác thải",
                  english_definition: "to reduce the amount or frequency of something",
                  example_sentence: "Households are encouraged to cut down on electricity use during peak hours.",
                  vietnamese_example: "Các hộ gia đình được khuyến khích cắt giảm tiêu thụ điện vào giờ cao điểm.",
                  difficulty: "B2",
                  topic: "Phrasal verbs",
                },
              ],
            },
            {
              id: "m26-q12",
              number: 12,
              prompt: "Choose the best option for blank (12).",
              options: ["commit", "committed", "commitment", "committedly"],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng tại câu cuối đoạn 3: 'depends on consistent (12) _______ from the whole community'. Sau tính từ 'consistent' cần một danh từ -> 'commitment' (sự cam kết bền bỉ).",
              evidenceQuote: "it depends on consistent (12) commitment from the whole community",
              distractorAnalysis: [
                "A. commit: động từ, không đứng sau tính từ 'consistent'.",
                "B. committed: tính từ, thiếu danh từ trung tâm cho cụm danh từ.",
                "D. committedly: trạng từ, sai từ loại.",
              ],
              keyVocab: [
                {
                  expression: "consistent commitment",
                  vietnamese_meaning: "sự cam kết bền bỉ, nhất quán",
                  english_definition: "steady and ongoing dedication to a goal or principle",
                  example_sentence: "Mastering academic English requires consistent commitment every day.",
                  vietnamese_example: "Làm chủ tiếng Anh học thuật đòi hỏi sự cam kết bền bỉ mỗi ngày.",
                  difficulty: "C1",
                  topic: "Argumentation and opinion",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "sec-2",
      partNumber: 2,
      partType: "arrangement",
      title: "Phần 2: Sắp xếp hội thoại, lá thư & đoạn văn (Câu 13–17)",
      instructions:
        "Mark the letter A, B, C, or D on your answer sheet to indicate the best arrangement of utterances or sentences to make a meaningful exchange or text in each of the following questions from 13 to 17.",
      passages: [
        {
          id: "p-2",
          label: "Sắp xếp mạch logic (Câu 13–17)",
          title: "Sắp xếp hội thoại, thư & đoạn văn chuẩn THPT 2026",
          content: "",
          questions: [
            {
              id: "m26-q13",
              number: 13,
              prompt: `a. Minh: Thanks, Linh! I've been reviewing collocations for twenty minutes every morning before class.
b. Linh: Your recent mock essay sounded so natural and academic, Minh! How did you improve so quickly?
c. Linh: That's a smart routine. Maybe I should adopt the same habit before the national exam.`,
              options: ["b-a-c", "a-b-c", "c-a-b", "b-c-a"],
              correctIndex: 0,
              explanationVi:
                "Mạch hội thoại tự nhiên: (b) Linh khen bài viết của Minh và hỏi bí quyết -> (a) Minh cảm ơn và chia sẻ thói quen ôn collocation 20 phút mỗi sáng -> (c) Linh khen thói quen thông minh và muốn áp dụng theo.",
              evidenceQuote: "b (câu hỏi bí quyết) -> a (cảm ơn + trả lời) -> c (phản hồi khen thói quen)",
              distractorAnalysis: [
                "B. a-b-c: Minh nói 'Thanks, Linh!' trước khi Linh khen là sai trật tự thời gian.",
                "C. c-a-b: 'That's a smart routine' nhắc đến thói quen chưa từng được đề cập trước đó.",
                "D. b-c-a: Linh nói hai lượt liên tiếp và khen thói quen trước khi Minh kể.",
              ],
              keyVocab: [
                {
                  expression: "adopt a habit",
                  vietnamese_meaning: "hình thành, áp dụng một thói quen mới",
                  english_definition: "to start practicing a new routine regularly",
                  example_sentence: "High scorers tend to adopt a habit of spaced repetition.",
                  vietnamese_example: "Thí sinh điểm cao thường áp dụng thói quen lặp lại ngắt quãng.",
                  difficulty: "B2",
                  topic: "Academic verb phrases",
                },
              ],
            },
            {
              id: "m26-q14",
              number: 14,
              prompt: `a. Nam: I'm worried that automation will eliminate most entry-level office jobs in the next decade.
b. Hoa: Why do you say that? Won't companies still need people to manage those tools?
c. Nam: Definitely, which is why universities are shifting toward interdisciplinary problem-solving.
d. Hoa: True, some repetitive tasks are disappearing, yet entirely new roles in AI auditing and ethics are emerging.
e. Nam: Good point. So adaptability matters far more than memorizing static procedures.`,
              options: ["a-b-d-e-c", "a-d-b-e-c", "b-a-d-c-e", "a-d-e-b-c"],
              correctIndex: 0,
              explanationVi:
                "Trình tự hội thoại 5 lượt: (a) Nam bày tỏ lo lắng tự động hóa xóa sổ việc văn phòng -> (b) Hoa hỏi lý do ('Why do you say that?') -> (d) Hoa phân tích thêm hai mặt (việc lặp lại biến mất nhưng vai trò mới xuất hiện) -> (e) Nam đồng tình ('Good point') và rút ra tầm quan trọng của khả năng thích ứng -> (c) Nam bổ sung xu hướng đào tạo liên ngành của đại học.",
              evidenceQuote: "a (nêu lo ngại) -> b (hỏi ngược) -> d (nhìn nhận 2 chiều) -> e (đồng tình) -> c (kết nối đại học)",
              distractorAnalysis: [
                "B. a-d-b-e-c: Lượt (b) hỏi 'Why do you say that?' đặt sau (d) là vô lý vì Hoa vừa tự trả lời ở (d).",
                "C. b-a-d-c-e: Mở đầu bằng 'Why do you say that?' khi chưa ai nói gì.",
                "D. a-d-e-b-c: Lượt (b) chen ngang sau khi Nam đã kết luận 'Good point' làm đứt mạch.",
              ],
              keyVocab: [
                {
                  expression: "interdisciplinary problem-solving",
                  vietnamese_meaning: "giải quyết vấn đề liên ngành",
                  english_definition: "combining methods from multiple academic fields to solve complex issues",
                  example_sentence: "Climate change demands interdisciplinary problem-solving across science and policy.",
                  vietnamese_example: "Biến đổi khí hậu đòi hỏi khả năng giải quyết vấn đề liên ngành giữa khoa học và chính sách.",
                  difficulty: "C1",
                  topic: "Education",
                },
              ],
            },
            {
              id: "m26-q15",
              number: 15,
              prompt: `Dear Ms. Hanh,
a. In addition to collecting over 300 kilograms of paper, our volunteers ran interactive workshops on composting for tenth-graders.
b. I am writing to share a brief update on the outcomes of our Green Week campaign, which concluded last Friday.
c. We would be deeply grateful if the school board could approve a permanent recycling station behind Building B next semester.
d. Thanks to the enthusiastic support of both teachers and students, the project exceeded our initial target by nearly 40 percent.
e. Please let me know a convenient time next week to present our full budget proposal in person.
Warm regards,
Quang Anh`,
              options: ["b-d-a-c-e", "b-a-d-e-c", "d-b-a-c-e", "b-d-c-a-e"],
              correctIndex: 0,
              explanationVi:
                "Bố cục lá thư trang trọng chuẩn: (b) Nêu mục đích viết thư báo cáo kết quả Green Week -> (d) Khái quát thành công vượt 40% mục tiêu -> (a) Chi tiết bổ sung ('In addition to collecting...') -> (c) Đề xuất xin duyệt trạm tái chế lâu dài cho học kỳ tới -> (e) Lời kết xin lịch hẹn trình bày kế hoạch ngân sách.",
              evidenceQuote: "b (mục đích thư) -> d (kết quả chung) -> a (bổ sung chi tiết) -> c (đề xuất) -> e (hẹn gặp kết thư)",
              distractorAnalysis: [
                "B. b-a-d-e-c: 'In addition to...' (a) phải đứng sau thông tin chính (d), và câu hẹn gặp (e) phải nằm cuối thư.",
                "C. d-b-a-c-e: Thư trang trọng luôn mở đầu bằng mục đích viết thư ('I am writing to...').",
                "D. b-d-c-a-e: Đưa đề xuất học kỳ sau (c) chen giữa hai câu báo cáo thành tích (d, a) làm loạn bố cục.",
              ],
              keyVocab: [
                {
                  expression: "exceed an initial target",
                  vietnamese_meaning: "vượt qua mục tiêu ban đầu",
                  english_definition: "to achieve more than the goal originally planned",
                  example_sentence: "The fundraising concert exceeded its initial target within two days.",
                  vietnamese_example: "Đêm nhạc gây quỹ đã vượt mục tiêu ban đầu chỉ sau hai ngày.",
                  difficulty: "B2+",
                  topic: "Economics",
                },
              ],
            },
            {
              id: "m26-q16",
              number: 16,
              prompt: `a. Consequently, many municipalities have begun converting underused concrete rooftops into community vegetable gardens.
b. Rapid urbanization has left residents in megacities with dwindling access to natural green spaces.
c. Beyond supplying fresh local produce, these elevated plots absorb rainwater and noticeably lower summer building temperatures.
d. As city populations continue to swell, integrating nature directly into urban architecture is no longer a luxury but an ecological necessity.
e. Research shows that prolonged disconnection from nature elevates stress hormones and undermines mental resilience.`,
              options: ["b-e-a-c-d", "b-a-e-c-d", "e-b-a-d-c", "b-e-c-a-d"],
              correctIndex: 0,
              explanationVi:
                "Mạch lập luận đoạn văn vấn đề - hệ quả - giải pháp - kết luận: (b) Nêu thực trạng đô thị hóa nhanh làm giảm mảng xanh -> (e) Hệ quả sức khỏe tinh thần khi mất kết nối thiên nhiên -> (a) Giải pháp ('Consequently' - chính quyền chuyển mái bê tông thành vườn rau) -> (c) Lợi ích của 'these elevated plots' (quy chiếu trực tiếp tới 'rooftops' ở câu a) -> (d) Kết luận khái quát.",
              evidenceQuote: "b (thực trạng) -> e (tác hại) -> a (giải pháp rooftops) -> c (these elevated plots) -> d (kết luận)",
              distractorAnalysis: [
                "B. b-a-e-c-d: Đặt (e) giữa (a) và (c) làm cắt rời cụm quy chiếu 'rooftops' (a) -> 'these elevated plots' (c).",
                "C. e-b-a-d-c: Mở đầu bằng hệ quả trước khi giới thiệu bối cảnh đô thị hóa (b).",
                "D. b-e-c-a-d: 'these elevated plots' ở (c) xuất hiện trước khi vườn trên mái được nhắc tới ở (a).",
              ],
              keyVocab: [
                {
                  expression: "undermine mental resilience",
                  vietnamese_meaning: "làm suy yếu sức bền tinh thần",
                  english_definition: "to gradually weaken a person's ability to cope with stress",
                  example_sentence: "Chronic sleep deprivation can severely undermine mental resilience.",
                  vietnamese_example: "Thiếu ngủ kéo dài có thể làm suy yếu nghiêm trọng sức bền tinh thần.",
                  difficulty: "C1",
                  topic: "Health",
                },
              ],
            },
            {
              id: "m26-q17",
              number: 17,
              prompt: `a. Yet this convenience comes with a subtle cognitive cost known as the "Google effect," where brains remember where to find facts rather than the facts themselves.
b. Instant search engines and generative assistants have transformed how students gather information for assignments.
c. Educators therefore recommend alternating between digital research and closed-book recall exercises to strengthen long-term memory.
d. Within seconds, learners can cross-check historical dates, synthesize academic articles, and visualize complex statistical trends.
e. Without deliberate recall practice, however, surface familiarity can easily masquerade as genuine mastery.`,
              options: ["b-d-a-e-c", "b-a-d-e-c", "d-b-a-c-e", "b-d-e-a-c"],
              correctIndex: 0,
              explanationVi:
                "Mạch đoạn văn: (b) Câu chủ đề về công cụ tìm kiếm & AI thay đổi cách tìm thông tin -> (d) Minh họa sự tiện lợi trong vài giây -> (a) Chuyển ý tương phản ('Yet this convenience...') nêu hiệu ứng Google -> (e) Triển khai sâu hệ lụy nếu thiếu tự gợi nhớ -> (c) Kết luận khuyến nghị ('therefore') của các nhà giáo dục.",
              evidenceQuote: "b (chủ đề) -> d (tiện lợi) -> a (Yet this convenience) -> e (hệ lụy) -> c (therefore khuyến nghị)",
              distractorAnalysis: [
                "B. b-a-d-e-c: 'this convenience' ở (a) chưa được mô tả cụ thể ở (d) trước đó.",
                "C. d-b-a-c-e: Câu (d) chi tiết minh họa không nên đứng trước câu chủ đề (b).",
                "D. b-d-e-a-c: Đưa 'recall practice' (e) trước khi giải thích 'Google effect' (a) làm hụt mạch nhân quả.",
              ],
              keyVocab: [
                {
                  expression: "masquerade as",
                  vietnamese_meaning: "ngụy trang thành, giả dạng như thể là",
                  english_definition: "to pretend to be something that one is not",
                  example_sentence: "Sponsored articles sometimes masquerade as independent journalism.",
                  vietnamese_example: "Các bài viết tài trợ đôi khi ngụy trang dưới vỏ bọc báo chí độc lập.",
                  difficulty: "C1+",
                  topic: "Advanced vocabulary",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "sec-3",
      partNumber: 3,
      partType: "cloze_long",
      title: "Phần 3: Điền câu / mệnh đề dài vào đoạn văn (Câu 18–22)",
      instructions:
        "Read the following passage about AI-assisted learning and mark the letter A, B, C, or D on your answer sheet to indicate the option that best fits each of the numbered blanks from 18 to 22.",
      passages: [
        {
          id: "p-3",
          label: "Đọc điền mệnh đề / câu (Câu 18–22)",
          title: "AI Tutors and the Renewal of Critical Thinking",
          content: `Over the past three years, conversational AI tutors have moved from experimental software labs into everyday classrooms around the world. Designed to adapt explanations in real time, (18) _______ without forcing faster classmates to wait. When used thoughtfully, these platforms free teachers from repetitive grading so they can devote more energy to mentoring and Socratic debate.

Nevertheless, educational psychologists warn that effortless answers can erode intellectual stamina. A 2025 longitudinal study of secondary students, (19) _______, found that learners who copied AI-drafted outlines struggled when asked to defend their arguments orally. In contrast, students who treated the software as a critical sparring partner—asking it to challenge their assumptions rather than write their essays—demonstrated measurable gains in reasoning quality.

(20) _______. Schools that ban digital tools outright often discover that students simply use them unsupervised at home, missing out on vital guidance about verification and citation. Conversely, classrooms that integrate transparent "AI-use logs" teach adolescents how to audit machine outputs for bias and factual hallucinations.

Equally crucial is how assessment itself evolves. Rather than awarding full marks solely for polished final drafts, (21) _______. Under this process-oriented model, students submit initial brainstorming notes, peer feedback, and brief oral reflections alongside their written work.

Ultimately, technology neither guarantees wisdom nor destroys it. (22) _______, cultivating habits of curiosity, skepticism, and original expression will remain the core mission of human education.`,
          questions: [
            {
              id: "m26-q18",
              number: 18,
              prompt: "Choose the best option for blank (18).",
              options: [
                "these systems can tailor practice exercises to each learner's exact pace",
                "each learner's exact pace can be tailored by these systems easily",
                "students are able to design the software algorithms for their own pace",
                "tailoring practice exercises to each learner's pace is what classrooms avoid",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng đầu câu 2 đoạn 1: 'Designed to adapt explanations in real time, (18) _______'. Mệnh đề phân từ quá khứ 'Designed to...' đòi hỏi chủ ngữ của mệnh đề chính phải là đối tượng 'được thiết kế' -> đó là 'these systems'. Đáp án A khớp tuyệt đối quy tắc đồng chủ ngữ (dangling modifier).",
              evidenceQuote: "Designed to adapt explanations in real time, (18) these systems can tailor practice exercises...",
              distractorAnalysis: [
                "B. each learner's exact pace...: lỗi treo chủ ngữ (dangling participle) vì 'pace' không phải thứ được thiết kế để thích ứng lời giải thích.",
                "C. students are able...: học sinh không phải đối tượng 'Designed to adapt explanations'.",
                "D. tailoring practice...: vừa sai đồng chủ ngữ vừa ngược nghĩa câu văn.",
              ],
              keyVocab: [
                {
                  expression: "tailor something to",
                  vietnamese_meaning: "điều chỉnh cái gì cho phù hợp riêng với nhu cầu cụ thể",
                  english_definition: "to customize or adapt something to meet specific needs",
                  example_sentence: "Adaptive platforms tailor revision schedules to each student's weak spots.",
                  vietnamese_example: "Các nền tảng thích ứng điều chỉnh lịch ôn tập theo đúng điểm yếu của từng học sinh.",
                  difficulty: "B2+",
                  topic: "Education",
                },
              ],
            },
            {
              id: "m26-q19",
              number: 19,
              prompt: "Choose the best option for blank (19).",
              options: [
                "that tracked over four thousand teenagers across twelve countries",
                "which tracked over four thousand teenagers across twelve countries",
                "tracking over four thousand teenagers across twelve countries was done",
                "it tracked over four thousand teenagers across twelve countries",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng câu 2 đoạn 2: 'A 2025 longitudinal study of secondary students, (19) _______, found that...'. Nằm giữa hai dấu phẩy để bổ nghĩa không xác định cho chủ ngữ 'A 2025 longitudinal study' -> bắt buộc dùng mệnh đề quan hệ không xác định với 'which'.",
              evidenceQuote: "A 2025 longitudinal study of secondary students, (19) which tracked over four thousand teenagers across twelve countries, found that",
              distractorAnalysis: [
                "A. that tracked...: không dùng 'that' trong mệnh đề quan hệ không xác định (sau dấu phẩy).",
                "C. tracking... was done: tạo thành mệnh đề độc lập gây lỗi nối câu (comma splice) và thừa động từ 'was done'.",
                "D. it tracked...: lỗi comma splice vì nối hai mệnh đề độc lập chỉ bằng dấu phẩy.",
              ],
              keyVocab: [
                {
                  expression: "erode intellectual stamina",
                  vietnamese_meaning: "làm xói mòn sức bền trí tuệ",
                  english_definition: "to gradually weaken the capacity for sustained mental effort",
                  example_sentence: "Over-reliance on instant summaries can erode intellectual stamina.",
                  vietnamese_example: "Quá phụ thuộc vào bản tóm tắt tức thì có thể làm xói mòn sức bền trí tuệ.",
                  difficulty: "C1",
                  topic: "Technology",
                },
              ],
            },
            {
              id: "m26-q20",
              number: 20,
              prompt: "Choose the best option for blank (20).",
              options: [
                "For this reason, outright prohibition rarely achieves the pedagogical outcome schools hope for",
                "Consequently, every high school has permanently replaced textbooks with chatbots",
                "However, citation rules have become irrelevant in contemporary university exams",
                "In addition, homework assignments are no longer checked for factual accuracy",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng câu tiếp theo trong đoạn 3: 'Schools that ban digital tools outright often discover that students simply use them unsupervised at home...'. Câu mở đoạn (20) phải đóng vai trò câu chủ đề dẫn vào ý 'cấm đoán hoàn toàn hiếm khi đạt hiệu quả sư phạm mong muốn'.",
              evidenceQuote: "(20) For this reason, outright prohibition rarely achieves... Schools that ban digital tools outright often discover...",
              distractorAnalysis: [
                "B. permanently replaced textbooks: trái ngược nội dung đoạn văn và quá cực đoan.",
                "C. citation rules have become irrelevant: sai ngược với 'vital guidance about verification and citation'.",
                "D. no longer checked for factual accuracy: trái ngược câu cuối đoạn về 'audit machine outputs for bias and factual hallucinations'.",
              ],
              keyVocab: [
                {
                  expression: "outright prohibition",
                  vietnamese_meaning: "sự cấm đoán hoàn toàn / triệt để",
                  english_definition: "a complete and unconditional ban on something",
                  example_sentence: "Outright prohibition without education rarely solves youth digital habits.",
                  vietnamese_example: "Sự cấm đoán triệt để mà thiếu giáo dục hiếm khi giải quyết được thói quen số của giới trẻ.",
                  difficulty: "C1",
                  topic: "Argumentation and opinion",
                },
              ],
            },
            {
              id: "m26-q21",
              number: 21,
              prompt: "Choose the best option for blank (21).",
              options: [
                "progressive departments now evaluate the visible journey of how an argument develops",
                "final drafts are graded strictly by automated software without human review",
                "oral reflections have been eliminated to save examination time",
                "students are forbidden from sharing peer feedback before submission",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng câu sau chỗ trống (21): 'Under this process-oriented model, students submit initial brainstorming notes, peer feedback, and brief oral reflections...'. Do đó chỗ trống (21) cần giới thiệu mô hình đánh giá theo quá trình ('evaluate the visible journey of how an argument develops').",
              evidenceQuote: "Rather than awarding full marks solely for polished final drafts, (21) progressive departments now evaluate the visible journey... Under this process-oriented model...",
              distractorAnalysis: [
                "B. graded strictly by automated software: không liên kết với 'process-oriented model'.",
                "C. oral reflections have been eliminated: mâu thuẫn trực tiếp câu sau ('submit... brief oral reflections').",
                "D. forbidden from sharing peer feedback: mâu thuẫn trực tiếp câu sau ('peer feedback').",
              ],
              keyVocab: [
                {
                  expression: "process-oriented model",
                  vietnamese_meaning: "mô hình đánh giá chú trọng quá trình",
                  english_definition: "an approach focusing on the stages of learning rather than only the final product",
                  example_sentence: "A process-oriented model rewards revision, reflection, and authentic effort.",
                  vietnamese_example: "Mô hình chú trọng quá trình ghi nhận sự chỉnh sửa, tự chiêm nghiệm và nỗ lực thực chất.",
                  difficulty: "C1",
                  topic: "Education",
                },
              ],
            },
            {
              id: "m26-q22",
              number: 22,
              prompt: "Choose the best option for blank (22).",
              options: [
                "No matter how sophisticated algorithmic assistants become in the decades ahead",
                "Because algorithmic assistants have already replaced every human mentor",
                "Unless curiosity and skepticism disappear from modern university curricula",
                "Had schools refused to purchase any computers in the twentieth century",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng câu kết đoạn 5: '(22) _______, cultivating habits of curiosity, skepticism, and original expression will remain the core mission of human education.' Cấu trúc nhượng bộ 'No matter how + adj + S + V' (dù các trợ lý thuật toán có tinh vi đến đâu đi nữa) kết nối hoàn hảo với vế 'sẽ vẫn là sứ mệnh cốt lõi'.",
              evidenceQuote: "(22) No matter how sophisticated algorithmic assistants become..., cultivating habits of curiosity... will remain the core mission",
              distractorAnalysis: [
                "B. Because... already replaced every human mentor: sai thực tế và sai logic kết bài.",
                "C. Unless curiosity... disappear: sai nghĩa hoàn toàn.",
                "D. Had schools refused...: câu điều kiện loại 3 trái quá khứ không khớp thì tương lai 'will remain'.",
              ],
              keyVocab: [
                {
                  expression: "cultivate habits of",
                  vietnamese_meaning: "nuôi dưỡng, rèn luyện thói quen...",
                  english_definition: "to deliberately develop and strengthen positive behaviors over time",
                  example_sentence: "Reading widely helps adolescents cultivate habits of empathy and inquiry.",
                  vietnamese_example: "Đọc rộng giúp thanh thiếu niên nuôi dưỡng thói quen thấu cảm và tìm tòi.",
                  difficulty: "B2+",
                  topic: "Academic verb phrases",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "sec-4",
      partNumber: 4,
      partType: "reading_comprehension",
      title: "Phần 4: Đọc hiểu phân hóa B2–C1 (Câu 23–40)",
      instructions:
        "Read the following two passages and mark the letter A, B, C, or D on your answer sheet to indicate the best answer to each of the following questions from 23 to 40.",
      passages: [
        {
          id: "p-4a",
          label: "Bài đọc hiểu 1 · 8 câu (Câu 23–30)",
          title: "Sponge Cities: Rethinking Urban Water in a Warming Climate",
          content: `Paragraph 1: For over a century, conventional urban engineering treated rainwater as a nuisance to be expelled as rapidly as possible. Cities blanketed riverbanks in asphalt and relied on vast underground concrete drains to funnel storms out to sea. Yet as climate change intensifies downpours, these rigid grey-infrastructure networks are increasingly overwhelmed, turning brief cloudbursts into destructive flash floods.

Paragraph 2: In response, landscape architects have championed the "sponge city" paradigm—a nature-based strategy that absorbs, filters, and stores rainwater where it falls. Instead of impermeable pavements, planners install porous brick walkways, sunken rain gardens, restored wetlands, and vegetated rooftops. During heavy rain, these features slow surface runoff and allow water to percolate naturally into underground aquifers. Later, during dry spells, the stored water can be drawn upon to irrigate municipal parks and cool overheated streets.

Paragraph 3: Pioneered on a large scale in Wuhan and Shenzhen, the approach has delivered tangible results. Pilot districts that converted drained floodplains into terraced wetland parks recorded up to a 70 percent drop in localized street flooding compared with neighboring concrete zones. Equally noteworthy is the financial upside: while retrofitting dense downtown corridors carries a substantial upfront price tag, wetland restoration typically costs a fraction of enlarging underground pipe networks and requires less maintenance over time.

Paragraph 4: Nevertheless, experts caution against viewing sponge design as a silver bullet. It excels at managing moderate-to-heavy seasonal storms, yet extreme once-in-a-century typhoons still surpass soil absorption limits. Therefore, the most resilient metropolises pair green sponge corridors with upgraded drainage tunnels and real-time flood sensors. Blending ecological wisdom with modern engineering, planners argue, offers cities their strongest shield against an unpredictable hydrological future.`,
          questions: [
            {
              id: "m26-q23",
              number: 23,
              prompt:
                "Which of the following is NOT mentioned in paragraph 2 as a feature of a sponge city?",
              options: [
                "porous brick walkways",
                "sunken rain gardens",
                "desalination plants",
                "vegetated rooftops",
              ],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng đoạn 2 câu 2: 'planners install porous brick walkways, sunken rain gardens, restored wetlands, and vegetated rooftops.' Nhà máy khử mặn ('desalination plants') hoàn toàn không được nhắc tới.",
              evidenceQuote: "porous brick walkways, sunken rain gardens, restored wetlands, and vegetated rooftops",
              distractorAnalysis: [
                "A. porous brick walkways: được liệt kê trực tiếp trong đoạn 2.",
                "B. sunken rain gardens: được liệt kê trực tiếp trong đoạn 2.",
                "D. vegetated rooftops: được liệt kê trực tiếp trong đoạn 2.",
              ],
              keyVocab: [
                {
                  expression: "nature-based strategy",
                  vietnamese_meaning: "chiến lược dựa vào tự nhiên",
                  english_definition: "a solution that uses natural ecosystems to address environmental challenges",
                  example_sentence: "Mangrove restoration is a cost-effective nature-based strategy against coastal erosion.",
                  vietnamese_example: "Phục hồi rừng ngập mặn là chiến lược dựa vào tự nhiên hiệu quả về chi phí để chống xói lở bờ biển.",
                  difficulty: "B2+",
                  topic: "Environment",
                },
              ],
            },
            {
              id: "m26-q24",
              number: 24,
              prompt:
                'The word "overwhelmed" in paragraph 1 is OPPOSITE in meaning to _______.',
              options: ["flooded", "underutilized", "strained", "damaged"],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng đoạn 1 câu cuối: 'these rigid grey-infrastructure networks are increasingly overwhelmed' (bị quá tải). Từ trái nghĩa trực tiếp nhất là 'underutilized' (chưa dùng hết công suất / còn dư tải).",
              evidenceQuote: "these rigid grey-infrastructure networks are increasingly overwhelmed",
              distractorAnalysis: [
                "A. flooded: gần nghĩa với tình trạng ngập lụt, không phải trái nghĩa.",
                "C. strained: gần nghĩa (bị căng thẳng/quá tải).",
                "D. damaged: mang sắc thái tiêu cực cùng chiều chứ không trái nghĩa.",
              ],
              keyVocab: [
                {
                  expression: "be overwhelmed by",
                  vietnamese_meaning: "bị quá tải, choáng ngợp bởi",
                  english_definition: "to be unable to cope with an excessive amount of something",
                  example_sentence: "Emergency rooms were overwhelmed by heatstroke cases during the heatwave.",
                  vietnamese_example: "Các phòng cấp cứu bị quá tải bởi các ca say nắng trong đợt nắng nóng.",
                  difficulty: "B2",
                  topic: "Cause and effect",
                },
              ],
            },
            {
              id: "m26-q25",
              number: 25,
              prompt: 'The word "It" in paragraph 4 refers to _______.',
              options: [
                "a silver bullet",
                "sponge design",
                "an extreme typhoon",
                "soil absorption",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng câu 1–2 đoạn 4: 'experts caution against viewing sponge design as a silver bullet. It excels at managing moderate-to-heavy seasonal storms...' Đại từ 'It' thay thế cho chủ thể chính đang được đánh giá là 'sponge design'.",
              evidenceQuote: "viewing sponge design as a silver bullet. It excels at managing moderate-to-heavy seasonal storms",
              distractorAnalysis: [
                "A. a silver bullet: chỉ là phép ẩn dụ ('liều thuốc vạn năng'), không phải thứ 'vượt trội trong quản lý bão mùa'.",
                "C. an extreme typhoon: xuất hiện ở vế sau câu 2.",
                "D. soil absorption: xuất hiện ở cuối câu 2.",
              ],
              keyVocab: [
                {
                  expression: "a silver bullet",
                  vietnamese_meaning: "giải pháp thần kỳ, liều thuốc vạn năng giải quyết mọi vấn đề",
                  english_definition: "a simple and seemingly magical solution to a complex problem",
                  example_sentence: "No single technology serves as a silver bullet for climate change.",
                  vietnamese_example: "Không có công nghệ đơn lẻ nào là liều thuốc vạn năng cho biến đổi khí hậu.",
                  difficulty: "C1",
                  topic: "Fixed expressions",
                },
              ],
            },
            {
              id: "m26-q26",
              number: 26,
              prompt:
                'The word "tangible" in paragraph 3 could be best replaced by _______.',
              options: ["measurable", "temporary", "theoretical", "hidden"],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng đoạn 3 câu 1–2: 'delivered tangible results. Pilot districts... recorded up to a 70 percent drop...'. 'tangible' nghĩa là rõ rệt, cụ thể, đo đếm được -> đồng nghĩa gần nhất là 'measurable'.",
              evidenceQuote: "the approach has delivered tangible results. Pilot districts... recorded up to a 70 percent drop",
              distractorAnalysis: [
                "B. temporary: tạm thời, sai nghĩa.",
                "C. theoretical: mang tính lý thuyết, trái nghĩa với 'tangible'.",
                "D. hidden: ẩn giấu, trái nghĩa.",
              ],
              keyVocab: [
                {
                  expression: "deliver tangible results",
                  vietnamese_meaning: "mang lại kết quả cụ thể, rõ rệt",
                  english_definition: "to produce real, clearly observable outcomes",
                  example_sentence: "Targeted tutoring delivered tangible results within a single semester.",
                  vietnamese_example: "Việc kèm cặp đúng trọng tâm đã mang lại kết quả rõ rệt chỉ trong một học kỳ.",
                  difficulty: "C1",
                  topic: "Academic verb phrases",
                },
              ],
            },
            {
              id: "m26-q27",
              number: 27,
              prompt:
                "Which of the following best paraphrases the sentence: 'while retrofitting dense downtown corridors carries a substantial upfront price tag, wetland restoration typically costs a fraction of enlarging underground pipe networks'?",
              options: [
                "Upgrading crowded city centers is costly at first, whereas restoring wetlands is usually far cheaper than expanding underground drains.",
                "Restoring urban wetlands is always more expensive initially than building larger underground concrete pipes.",
                "Dense downtown corridors cannot be upgraded because underground pipes cost too little to replace.",
                "Wetland restoration and underground pipe expansion require almost identical initial budgets.",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng câu cuối đoạn 3: 'retrofitting dense downtown corridors' = upgrading crowded city centers; 'carries a substantial upfront price tag' = is costly at first; 'costs a fraction of enlarging...' = is usually far cheaper than expanding...",
              evidenceQuote: "retrofitting dense downtown corridors carries a substantial upfront price tag, wetland restoration typically costs a fraction of enlarging underground pipe networks",
              distractorAnalysis: [
                "B. đảo ngược so sánh (nói phục hồi đất ngập nước đắt hơn).",
                "C. suy diễn sai ('cannot be upgraded').",
                "D. sai nghĩa ('identical budgets' trái với 'costs a fraction of').",
              ],
              keyVocab: [
                {
                  expression: "upfront price tag",
                  vietnamese_meaning: "chi phí đầu tư ban đầu",
                  english_definition: "the initial cost required before benefits are realized",
                  example_sentence: "Electric buses carry a higher upfront price tag but lower fuel expenses.",
                  vietnamese_example: "Xe buýt điện có chi phí đầu tư ban đầu cao hơn nhưng ít tốn nhiên liệu hơn.",
                  difficulty: "C1",
                  topic: "Economics",
                },
              ],
            },
            {
              id: "m26-q28",
              number: 28,
              prompt: "Which of the following is TRUE according to the passage?",
              options: [
                "Conventional concrete drainage completely prevents flooding during extreme downpours.",
                "Water stored by sponge features can later be reused during dry periods.",
                "Sponge cities have only been tested in rural agricultural villages so far.",
                "Wetland parks require significantly more ongoing maintenance than concrete pipes.",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng câu cuối đoạn 2: 'Later, during dry spells, the stored water can be drawn upon to irrigate municipal parks and cool overheated streets.' -> Nước tích trữ được tái sử dụng trong giai đoạn khô hạn.",
              evidenceQuote: "during dry spells, the stored water can be drawn upon to irrigate municipal parks and cool overheated streets",
              distractorAnalysis: [
                "A. sai vì đoạn 1 nói cống bê tông ngày càng quá tải gây lũ quét.",
                "C. sai vì đoạn 3 nêu ví dụ các đô thị lớn Wuhan và Shenzhen.",
                "D. sai vì đoạn 3 nói phục hồi đất ngập nước 'requires less maintenance over time'.",
              ],
              keyVocab: [
                {
                  expression: "draw upon",
                  vietnamese_meaning: "tận dụng, khai thác nguồn lực sẵn có",
                  english_definition: "to make use of a resource or supply that has been stored",
                  example_sentence: "Writers often draw upon personal memories to enrich their narratives.",
                  vietnamese_example: "Các nhà văn thường khai thác ký ức cá nhân để làm phong phú câu chuyện.",
                  difficulty: "C1",
                  topic: "Phrasal verbs",
                },
              ],
            },
            {
              id: "m26-q29",
              number: 29,
              prompt:
                "In which paragraph does the writer mention real-world cities that achieved a significant reduction in street flooding?",
              options: ["Paragraph 1", "Paragraph 2", "Paragraph 3", "Paragraph 4"],
              correctIndex: 2,
              explanationVi:
                "Dẫn chứng đoạn 3: 'Pioneered on a large scale in Wuhan and Shenzhen... recorded up to a 70 percent drop in localized street flooding'.",
              evidenceQuote: "Pioneered on a large scale in Wuhan and Shenzhen... recorded up to a 70 percent drop in localized street flooding",
              distractorAnalysis: [
                "A. Paragraph 1: chỉ nêu hạn chế của hạ tầng bê tông truyền thống.",
                "B. Paragraph 2: giải thích cơ chế hoạt động chung của thành phố bọt biển.",
                "D. Paragraph 4: nêu giới hạn và hướng kết hợp hạ tầng xanh - xám.",
              ],
              keyVocab: [
                {
                  expression: "surface runoff",
                  vietnamese_meaning: "dòng chảy bề mặt (nước mưa chảy tràn trên mặt đất)",
                  english_definition: "rainwater that flows over the ground surface rather than soaking into the soil",
                  example_sentence: "Permeable pavements slow surface runoff and replenish groundwater.",
                  vietnamese_example: "Vỉa hè thấm nước làm chậm dòng chảy bề mặt và bổ sung nước ngầm.",
                  difficulty: "B2+",
                  topic: "Environment",
                },
              ],
            },
            {
              id: "m26-q30",
              number: 30,
              prompt:
                "In which paragraph does the writer recommend combining green infrastructure with engineered drainage systems?",
              options: ["Paragraph 1", "Paragraph 2", "Paragraph 3", "Paragraph 4"],
              correctIndex: 3,
              explanationVi:
                "Dẫn chứng đoạn 4: 'the most resilient metropolises pair green sponge corridors with upgraded drainage tunnels and real-time flood sensors.'",
              evidenceQuote: "pair green sponge corridors with upgraded drainage tunnels and real-time flood sensors",
              distractorAnalysis: [
                "A. Paragraph 1: chỉ đề cập hạ tầng xám (grey-infrastructure).",
                "B. Paragraph 2: chỉ mô tả các giải pháp tự nhiên.",
                "C. Paragraph 3: đánh giá hiệu quả và chi phí ở các khu thí điểm.",
              ],
              keyVocab: [
                {
                  expression: "hydrological future",
                  vietnamese_meaning: "tương lai thủy văn / nguồn nước",
                  english_definition: "future patterns of water distribution, rainfall, and flooding",
                  example_sentence: "Coastal planners must prepare for an uncertain hydrological future.",
                  vietnamese_example: "Các nhà quy hoạch ven biển phải chuẩn bị cho một tương lai thủy văn khó lường.",
                  difficulty: "C1+",
                  topic: "Environment",
                },
              ],
            },
          ],
        },
        {
          id: "p-4b",
          label: "Bài đọc hiểu 2 · 10 câu phân hóa B2–C1 (Câu 31–40)",
          title: "Algorithmic Literacy and Human Agency in the Modern Workplace",
          content: `Paragraph 1: [I] Across hospitals, newsrooms, and logistics hubs, predictive algorithms now shoulder decisions that once belonged exclusively to seasoned professionals. [II] Software flags anomalous radiology scans, prioritizes customer complaints, and estimates quarterly supply-chain disruptions in milliseconds. [III] Proponents celebrate these systems for stripping away fatigue-induced errors and accelerating routine workflows. [IV] Yet behind the promise of frictionless efficiency lies a subtler organizational risk: when automated recommendations prove accurate most of the time, human operators quietly stop scrutinizing them.

Paragraph 2: Behavioral researchers term this tendency "automation complacency." In controlled workplace trials, analysts who received algorithmic suggestions were 34 percent more likely to endorse a flawed recommendation than peers who evaluated identical raw data independently. Crucially, the effect did not stem from laziness; rather, high baseline accuracy lulled experts into conserving mental effort. Over months of passive approval, tacit domain intuition—the hard-won ability to spot edge cases that violate historical patterns—begins to atrophy.

Paragraph 3: Addressing this vulnerability requires moving beyond basic software training toward what scholars call "algorithmic literacy." Rather than teaching every employee to code neural networks from scratch, forward-looking organizations train staff to interrogate how a model was trained, which populations might be underrepresented in its datasets, and under what conditions its confidence scores become unreliable. In aviation, for instance, pilots routinely practice manual simulator drills alongside automated flight decks so that technical proficiency stays sharp when unexpected sensor failures occur.

Paragraph 4: Equally vital is designing interfaces that preserve human agency rather than hiding uncertainty. Systems that display a single bold prediction invite blind obedience, whereas dashboards that surface confidence intervals and competing hypotheses encourage active judgment. Forward-thinking managers also reward employees who document well-reasoned overrides of machine suggestions, treating constructive dissent as a quality-control asset rather than an obstacle to speed. In an economy saturated with probabilistic tools, the most valuable workers will not be those who compete with machines at calculation, nor those who surrender to them, but those who know precisely when to question them.`,
          questions: [
            {
              id: "m26-q31",
              number: 31,
              prompt:
                "Where in paragraph 1 does the following sentence best fit?\n\"Such speed and consistency have persuaded executives to embed decision-support tools into nearly every department.\"",
              options: ["[I]", "[II]", "[III]", "[IV]"],
              correctIndex: 3,
              explanationVi:
                "Dẫn chứng đoạn 1: Câu ngay trước [IV] (sau [III]) nói về việc những người ủng hộ ca ngợi hệ thống vì loại bỏ lỗi do mệt mỏi và tăng tốc quy trình ('accelerating routine workflows'). Cụm 'Such speed and consistency' nối thẳng vào câu đó, trước khi câu sau [IV] chuyển ý tương phản bằng 'Yet behind the promise...'. Do đó vị trí [IV] là chuẩn xác nhất.",
              evidenceQuote: "[III] Proponents celebrate... accelerating routine workflows. [IV] (chèn câu) Yet behind the promise...",
              distractorAnalysis: [
                "A. [I]: đầu đoạn chưa hề nhắc đến 'speed and consistency'.",
                "B. [II]: câu 1 chưa nêu cụ thể về tốc độ xử lý mili-giây.",
                "C. [III]: nên để câu [III] giới thiệu ưu điểm chung rồi mới tổng kết sự thuyết phục ban lãnh đạo ngay trước bước ngoặt 'Yet'.",
              ],
              keyVocab: [
                {
                  expression: "shoulder a decision",
                  vietnamese_meaning: "đảm nhận, gánh vác trách nhiệm ra quyết định",
                  english_definition: "to take on the responsibility for making an important choice",
                  example_sentence: "Senior editors still shoulder the final decision on investigative stories.",
                  vietnamese_example: "Các biên tập viên cấp cao vẫn gánh vác quyết định cuối cùng cho các bài điều tra.",
                  difficulty: "C1",
                  topic: "Academic verb phrases",
                },
              ],
            },
            {
              id: "m26-q32",
              number: 32,
              prompt:
                'The phrase "stripping away" in paragraph 1 could be best replaced by _______.',
              options: ["eliminating", "concealing", "exaggerating", "postponing"],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng đoạn 1: 'celebrate these systems for stripping away fatigue-induced errors' (loại bỏ các sai sót do mệt mỏi). 'stripping away' đồng nghĩa gần nhất với 'eliminating'.",
              evidenceQuote: "stripping away fatigue-induced errors and accelerating routine workflows",
              distractorAnalysis: [
                "B. concealing: che giấu, sai sắc thái tích cực của 'Proponents celebrate'.",
                "C. exaggerating: phóng đại, sai nghĩa.",
                "D. postponing: trì hoãn, sai nghĩa.",
              ],
              keyVocab: [
                {
                  expression: "strip away",
                  vietnamese_meaning: "loại bỏ dần, tước bỏ yếu tố không cần thiết",
                  english_definition: "to remove layers, flaws, or unnecessary elements completely",
                  example_sentence: "Clear editing strips away jargon so readers grasp the core argument.",
                  vietnamese_example: "Biên tập rõ ràng giúp loại bỏ thuật ngữ rườm rà để người đọc nắm luận điểm chính.",
                  difficulty: "C1",
                  topic: "Phrasal verbs",
                },
              ],
            },
            {
              id: "m26-q33",
              number: 33,
              prompt: 'The word "them" in paragraph 1 refers to _______.',
              options: [
                "human operators",
                "automated recommendations",
                "routine workflows",
                "seasoned professionals",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng câu cuối đoạn 1: 'when automated recommendations prove accurate most of the time, human operators quietly stop scrutinizing them.' Người vận hành ngừng kiểm tra kỹ cái gì? Chính là 'automated recommendations'.",
              evidenceQuote: "when automated recommendations prove accurate most of the time, human operators quietly stop scrutinizing them",
              distractorAnalysis: [
                "A. human operators: là chủ ngữ của chính hành động 'stop scrutinizing', không dùng 'them' để chỉ chính mình (phải dùng 'themselves').",
                "C. routine workflows: nằm ở câu trước đó, xa về ngữ pháp và nghĩa.",
                "D. seasoned professionals: nằm ở câu đầu đoạn 1.",
              ],
              keyVocab: [
                {
                  expression: "scrutinize carefully",
                  vietnamese_meaning: "xem xét, thẩm định kỹ lưỡng từng chi tiết",
                  english_definition: "to examine something very carefully to detect flaws",
                  example_sentence: "Auditors must scrutinize financial disclosures before signing off.",
                  vietnamese_example: "Kiểm toán viên phải thẩm định kỹ các báo cáo tài chính trước khi ký duyệt.",
                  difficulty: "C1",
                  topic: "Academic synonyms",
                },
              ],
            },
            {
              id: "m26-q34",
              number: 34,
              prompt:
                "According to paragraph 2, why did experts fall into automation complacency during workplace trials?",
              options: [
                "They lacked basic computer skills to open the raw data.",
                "Consistent accuracy encouraged them to save cognitive effort.",
                "Managers forbade them from questioning software outputs.",
                "They intentionally ignored warnings out of laziness.",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng đoạn 2 câu 3: 'Crucially, the effect did not stem from laziness; rather, high baseline accuracy lulled experts into conserving mental effort.' -> Độ chính xác nền cao khiến chuyên gia tiết kiệm nỗ lực trí óc.",
              evidenceQuote: "high baseline accuracy lulled experts into conserving mental effort",
              distractorAnalysis: [
                "A. không được đề cập trong đoạn 2.",
                "C. trái ngược nội dung bài (đoạn 4 còn nói các nhà quản lý khuyến khích phản biện).",
                "D. mâu thuẫn trực tiếp câu 'did not stem from laziness'.",
              ],
              keyVocab: [
                {
                  expression: "stem from",
                  vietnamese_meaning: "bắt nguồn từ, xuất phát từ",
                  english_definition: "to be caused by or originate from something",
                  example_sentence: "Many workplace conflicts stem from unclear communication.",
                  vietnamese_example: "Nhiều xung đột nơi làm việc bắt nguồn từ giao tiếp thiếu rõ ràng.",
                  difficulty: "B2+",
                  topic: "Cause and effect",
                },
              ],
            },
            {
              id: "m26-q35",
              number: 35,
              prompt: "Which of the following best summarizes paragraph 3?",
              options: [
                "Every office worker must master neural-network programming to stay employed.",
                "Algorithmic literacy focuses on understanding model limits and maintaining hands-on human competence.",
                "Aviation simulators have completely eliminated the risk of sensor failure in modern flights.",
                "Employee training programs are too expensive for most organizations to maintain.",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng đoạn 3: Thay vì bắt mọi nhân viên tự lập trình ('Rather than teaching every employee to code...'), tổ chức dạy họ hiểu dữ liệu huấn luyện, giới hạn độ tin cậy của mô hình, kèm ví dụ phi công vẫn luyện lái thủ công để giữ kỹ năng sắc bén -> Tóm tắt đầy đủ nhất là phương án B.",
              evidenceQuote: "train staff to interrogate how a model was trained... pilots routinely practice manual simulator drills... so that technical proficiency stays sharp",
              distractorAnalysis: [
                "A. ngược hoàn toàn câu 'Rather than teaching every employee to code neural networks'.",
                "C. quá cực đoan ('completely eliminated'), bài chỉ nói giữ kỹ năng khi lỗi cảm biến xảy ra.",
                "D. chi phí đào tạo không được nhắc tới trong đoạn 3.",
              ],
              keyVocab: [
                {
                  expression: "technical proficiency",
                  vietnamese_meaning: "năng lực thành thạo về chuyên môn/kỹ thuật",
                  english_definition: "a high degree of skill and competence in a specialized field",
                  example_sentence: "Regular drills preserve technical proficiency even in automated environments.",
                  vietnamese_example: "Các buổi diễn tập định kỳ duy trì năng lực kỹ thuật ngay cả trong môi trường tự động hóa.",
                  difficulty: "C1",
                  topic: "Technology",
                },
              ],
            },
            {
              id: "m26-q36",
              number: 36,
              prompt: 'The word "atrophy" in paragraph 2 is OPPOSITE in meaning to _______.',
              options: ["weaken", "flourish", "shrink", "hesitate"],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng cuối đoạn 2: 'Over months of passive approval, tacit domain intuition... begins to atrophy.' ('atrophy' = teo đi, mai một dần vì không được sử dụng). Trái nghĩa trực tiếp là 'flourish' (phát triển mạnh mẽ, sắc bén lên).",
              evidenceQuote: "tacit domain intuition... begins to atrophy",
              distractorAnalysis: [
                "A. weaken: đồng nghĩa với atrophy.",
                "C. shrink: gần nghĩa (co lại, suy giảm).",
                "D. hesitate: do dự, không phải cặp trái nghĩa.",
              ],
              keyVocab: [
                {
                  expression: "tacit intuition",
                  vietnamese_meaning: "trực giác nghề nghiệp ngầm (tích lũy qua kinh nghiệm)",
                  english_definition: "unspoken practical judgment developed through extensive experience",
                  example_sentence: "Experienced doctors rely on both lab data and tacit clinical intuition.",
                  vietnamese_example: "Các bác sĩ giàu kinh nghiệm dựa vào cả dữ liệu xét nghiệm lẫn trực giác lâm sàng.",
                  difficulty: "C1+",
                  topic: "Advanced vocabulary",
                },
              ],
            },
            {
              id: "m26-q37",
              number: 37,
              prompt: "Which of the following is TRUE according to paragraph 4?",
              options: [
                "Showing a single bold prediction helps employees question uncertain outputs.",
                "Displaying confidence intervals encourages workers to exercise active judgment.",
                "Constructive dissent slows companies down and should be penalized by managers.",
                "Workers should try to outcalculate machines to secure top salaries.",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng câu 2 đoạn 4: 'dashboards that surface confidence intervals and competing hypotheses encourage active judgment.'",
              evidenceQuote: "dashboards that surface confidence intervals and competing hypotheses encourage active judgment",
              distractorAnalysis: [
                "A. sai vì bài nói 'single bold prediction invite blind obedience' (gây tuân theo mù quáng).",
                "C. sai vì bài nói lãnh đạo tiến bộ 'reward employees... treating constructive dissent as a quality-control asset'.",
                "D. sai vì câu cuối nói người giá trị nhất 'will not be those who compete with machines at calculation'.",
              ],
              keyVocab: [
                {
                  expression: "constructive dissent",
                  vietnamese_meaning: "ý kiến phản biện mang tính xây dựng",
                  english_definition: "thoughtful disagreement aimed at improving decisions or quality",
                  example_sentence: "Healthy teams welcome constructive dissent before launching major products.",
                  vietnamese_example: "Những tập thể lành mạnh luôn chào đón ý kiến phản biện xây dựng trước khi ra mắt sản phẩm lớn.",
                  difficulty: "C1+",
                  topic: "Argumentation and opinion",
                },
              ],
            },
            {
              id: "m26-q38",
              number: 38,
              prompt:
                "Which of the following best paraphrases the sentence: 'Systems that display a single bold prediction invite blind obedience'?",
              options: [
                "Interfaces showing only one confident answer tend to make users accept it without questioning.",
                "Software tools that show multiple predictions confuse workers into ignoring instructions.",
                "Bold visual typography helps analysts spot hidden algorithmic bias more quickly.",
                "Employees who blindly obey software always produce bold business results.",
              ],
              correctIndex: 0,
              explanationVi:
                "Dẫn chứng câu 2 đoạn 4: 'display a single bold prediction' = showing only one confident answer; 'invite blind obedience' = tend to make users accept it without questioning.",
              evidenceQuote: "Systems that display a single bold prediction invite blind obedience",
              distractorAnalysis: [
                "B. nói ngược sang 'multiple predictions'.",
                "C. bẫy từ vựng với từ 'bold' (đánh tráo sang kiểu chữ in đậm).",
                "D. bóp méo hoàn toàn ý nghĩa câu gốc.",
              ],
              keyVocab: [
                {
                  expression: "blind obedience",
                  vietnamese_meaning: "sự tuân theo mù quáng, không kiểm chứng",
                  english_definition: "following orders or outputs without critical thought or verification",
                  example_sentence: "Critical literacy protects citizens from blind obedience to viral claims.",
                  vietnamese_example: "Năng lực đọc phản biện bảo vệ công dân khỏi sự tin theo mù quáng các tin lan truyền.",
                  difficulty: "C1",
                  topic: "Society",
                },
              ],
            },
            {
              id: "m26-q39",
              number: 39,
              prompt: "What can be inferred from the passage about future high-performing employees?",
              options: [
                "They will avoid probabilistic software altogether to protect their intuition.",
                "They will combine domain expertise with disciplined skepticism toward automated outputs.",
                "They will spend most of their workday manually recalculating routine spreadsheets.",
                "They will rely exclusively on aviation-style regulations in every industry.",
              ],
              correctIndex: 1,
              explanationVi:
                "Dẫn chứng câu cuối đoạn 4 kết hợp đoạn 2–3: Người lao động giá trị nhất không cạnh tranh tính toán với máy, cũng không đầu hàng mù quáng trước máy, mà biết chính xác khi nào cần đặt câu hỏi phản biện -> kết hợp chuyên môn ngành với sự hoài nghi khoa học.",
              evidenceQuote: "not be those who compete with machines at calculation, nor those who surrender to them, but those who know precisely when to question them",
              distractorAnalysis: [
                "A. sai vì bài không khuyên tẩy chay phần mềm xác suất.",
                "C. trái ngược ý 'not be those who compete with machines at calculation'.",
                "D. hàng không chỉ là một ví dụ minh họa ở đoạn 3, không phải quy định cho mọi ngành.",
              ],
              keyVocab: [
                {
                  expression: "preserve human agency",
                  vietnamese_meaning: "giữ vững quyền chủ động của con người",
                  english_definition: "to protect people's capacity to make independent, meaningful choices",
                  example_sentence: "Ethical AI interfaces should preserve human agency in medical diagnoses.",
                  vietnamese_example: "Giao diện AI có đạo đức cần giữ vững quyền chủ động của con người trong chẩn đoán y khoa.",
                  difficulty: "C1+",
                  topic: "Technology",
                },
              ],
            },
            {
              id: "m26-q40",
              number: 40,
              prompt: "Which of the following best summarizes the entire passage?",
              options: [
                "Predictive algorithms are unreliable and should be banned from hospitals and logistics.",
                "Because highly accurate algorithms can dull human vigilance, organizations must cultivate algorithmic literacy, transparent interfaces, and constructive oversight.",
                "Workplace automation primarily threatens entry-level analysts who refuse to learn programming.",
                "Aviation safety drills prove that human intuition is always superior to data-driven models.",
              ],
              correctIndex: 1,
              explanationVi:
                "Bao quát đủ cả 4 đoạn: Đoạn 1–2 nêu rủi ro 'automation complacency' khi thuật toán chính xác cao làm mòn cảnh giác; Đoạn 3 nêu giải pháp 'algorithmic literacy'; Đoạn 4 nêu giao diện minh bạch & văn hóa phản biện xây dựng.",
              evidenceQuote: "Tổng hợp 4 đoạn: automation complacency (1-2) + algorithmic literacy (3) + transparent dashboards & human agency (4)",
              distractorAnalysis: [
                "A. quá cực đoan ('should be banned'), trái lập trường cân bằng của tác giả.",
                "C. trái với đoạn 3 (khẳng định không cần bắt mọi nhân viên học lập trình).",
                "D. thu hẹp quá mức chỉ vào ví dụ hàng không và khẳng định cực đoan 'always superior'.",
              ],
              keyVocab: [
                {
                  expression: "well-reasoned override",
                  vietnamese_meaning: "quyết định điều chỉnh/phủ quyết có căn cứ vững chắc",
                  english_definition: "a justified human decision to reject an automated recommendation",
                  example_sentence: "Managers rewarded analysts who logged well-reasoned overrides of pricing errors.",
                  vietnamese_example: "Quản lý khen thưởng các chuyên viên ghi nhận những lần phủ quyết lỗi định giá có căn cứ.",
                  difficulty: "C1+",
                  topic: "Economics",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
