export type Difficulty = "B2" | "B2+" | "C1" | "C1+";

export type TopicId =
  | "Academic verb phrases"
  | "Verb + preposition combinations"
  | "Fixed expressions"
  | "Phrasal verbs"
  | "Academic synonyms"
  | "Cause and effect"
  | "Argumentation and opinion"
  | "Environment"
  | "Education"
  | "Technology"
  | "Society"
  | "Health"
  | "Economics"
  | "Advanced vocabulary"
  | "Relative pronouns"
  | "Connectors";

export interface Collocation {
  id: string;
  user_id: string | null;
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
  is_custom: boolean;
}

export interface TopicInfo {
  id: TopicId;
  labelVi: string;
  shortVi: string;
}

export const TOPICS: TopicInfo[] = [
  { id: "Academic verb phrases", labelVi: "Cụm động từ học thuật", shortVi: "Động từ học thuật" },
  { id: "Verb + preposition combinations", labelVi: "Động từ + giới từ", shortVi: "Động từ + giới từ" },
  { id: "Fixed expressions", labelVi: "Cụm từ & thành ngữ cố định", shortVi: "Cụm cố định" },
  { id: "Phrasal verbs", labelVi: "Cụm động từ (Phrasal Verbs)", shortVi: "Phrasal Verbs" },
  { id: "Academic synonyms", labelVi: "Từ đồng nghĩa học thuật", shortVi: "Đồng nghĩa học thuật" },
  { id: "Cause and effect", labelVi: "Nguyên nhân & kết quả", shortVi: "Nguyên nhân - Kết quả" },
  { id: "Argumentation and opinion", labelVi: "Lập luận & quan điểm", shortVi: "Lập luận - Quan điểm" },
  { id: "Environment", labelVi: "Môi trường", shortVi: "Môi trường" },
  { id: "Education", labelVi: "Giáo dục", shortVi: "Giáo dục" },
  { id: "Technology", labelVi: "Công nghệ", shortVi: "Công nghệ" },
  { id: "Society", labelVi: "Xã hội", shortVi: "Xã hội" },
  { id: "Health", labelVi: "Sức khỏe", shortVi: "Sức khỏe" },
  { id: "Economics", labelVi: "Kinh tế", shortVi: "Kinh tế" },
  { id: "Advanced vocabulary", labelVi: "Từ vựng nâng cao", shortVi: "Từ vựng nâng cao" },
  { id: "Relative pronouns", labelVi: "Đại từ quan hệ (Relative Pronouns)", shortVi: "Đại từ quan hệ" },
  { id: "Connectors", labelVi: "Từ nối (Connectors)", shortVi: "Từ nối" },
];

export const TOPIC_LABELS: Record<string, string> = TOPICS.reduce<Record<string, string>>(
  (acc, item) => {
    acc[item.id] = item.labelVi;
    return acc;
  },
  {},
);

export const DIFFICULTIES: Difficulty[] = ["B2", "B2+", "C1", "C1+"];

export interface LearningPathLevel {
  level: number;
  titleVi: string;
  subtitleEn: string;
  descriptionVi: string;
  badge: string;
}

export const LEARNING_PATH_LEVELS: LearningPathLevel[] = [
  {
    level: 1,
    titleVi: "Cấp độ 1: Cụm từ nền tảng B2",
    subtitleEn: "Core B2 Expressions",
    descriptionVi: "Xây dựng nền tảng collocation xuất hiện thường xuyên nhất trong đề đọc hiểu & điền từ THPTQG.",
    badge: "B2 Cốt lõi",
  },
  {
    level: 2,
    titleVi: "Cấp độ 2: Collocation B2 nâng cao",
    subtitleEn: "Advanced B2 Collocations",
    descriptionVi: "Mở rộng thành ngữ học thuật, cụm động từ và cách diễn đạt tự nhiên đạt mức 8+ điểm.",
    badge: "B2+ Mở rộng",
  },
  {
    level: 3,
    titleVi: "Cấp độ 3: Diễn đạt học thuật C1",
    subtitleEn: "C1 Academic Expressions",
    descriptionVi: "Nâng cấp vốn từ vựng học thuật cho các chủ đề Xã hội, Kinh tế, Môi trường và Công nghệ.",
    badge: "C1 Học thuật",
  },
  {
    level: 4,
    titleVi: "Cấp độ 4: Bẫy đồng nghĩa THPTQG",
    subtitleEn: "THPTQG Synonym Traps",
    descriptionVi: "Phân biệt chuẩn xác các cặp từ hay gây nhầm lẫn và cụm đồng nghĩa ăn điểm tuyệt đối 9+.",
    badge: "Bẫy THPTQG",
  },
  {
    level: 5,
    titleVi: "Cấp độ 5: Vận dụng ngữ cảnh nâng cao",
    subtitleEn: "Advanced Contextual Usage",
    descriptionVi: "Chinh phục những cụm từ C1+ tinh tế trong bài đọc suy luận và viết luận học thuật chuyên sâu.",
    badge: "C1+ Chinh phục",
  },
];

type RawTuple = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string[],
  string[],
  Difficulty,
  TopicId,
  string,
  number,
];

function hydrateTuple(t: RawTuple): Collocation {
  return {
    id: t[0],
    user_id: null,
    expression: t[1],
    vietnamese_meaning: t[2],
    english_definition: t[3],
    example_sentence: t[4],
    vietnamese_example: t[5],
    example_blank: t[6],
    synonyms: [...t[7]],
    commonly_confused: [...t[8]],
    difficulty: t[9],
    topic: t[10],
    word_type: t[11],
    level: t[12],
    is_custom: false,
  };
}

const RAW_COLLOCATIONS: RawTuple[] = [
  [
    "col-001",
    "conduct research",
    "tiến hành nghiên cứu",
    "to carry out a systematic investigation into a subject",
    "Scientists are conducting research into renewable battery storage.",
    "Các nhà khoa học đang tiến hành nghiên cứu về công nghệ lưu trữ pin tái tạo.",
    "Scientists are _____ into renewable battery storage.",
    [
      "carry out a study",
      "undertake research"
    ],
    [
      "make research",
      "do a research"
    ],
    "B2",
    "Academic verb phrases",
    "Verb + Noun",
    1
  ],
  [
    "col-002",
    "draw a conclusion",
    "rút ra kết luận",
    "to reach a judgment after considering the evidence",
    "It is too early to draw a conclusion from these preliminary figures.",
    "Còn quá sớm để rút ra kết luận từ những số liệu sơ bộ này.",
    "It is too early to _____ from these preliminary figures.",
    [
      "reach a verdict",
      "infer"
    ],
    [
      "make a conclusion",
      "pull a conclusion"
    ],
    "B2",
    "Academic verb phrases",
    "Verb + Noun",
    1
  ],
  [
    "col-003",
    "shed light on",
    "làm sáng tỏ",
    "to clarify or explain something that was previously unclear",
    "New archaeological findings shed light on ancient trade routes.",
    "Những phát hiện khảo cổ mới giúp làm sáng tỏ các tuyến giao thương cổ đại.",
    "New archaeological findings _____ ancient trade routes.",
    [
      "clarify",
      "elucidate"
    ],
    [
      "throw lamp on",
      "give light to"
    ],
    "B2+",
    "Academic verb phrases",
    "Verb Phrase",
    2
  ],
  [
    "col-004",
    "make use of",
    "tận dụng, sử dụng",
    "to utilize something effectively for a particular purpose",
    "Students should make use of the school library during exam revision.",
    "Học sinh nên tận dụng thư viện trường trong thời gian ôn thi.",
    "Students should _____ the school library during exam revision.",
    [
      "utilize",
      "take advantage of"
    ],
    [
      "do use of",
      "take use of"
    ],
    "B2",
    "Academic verb phrases",
    "Verb Phrase",
    1
  ],
  [
    "col-005",
    "take into account",
    "xem xét, tính đến",
    "to consider a particular fact when making a judgment",
    "Examiners take into account both grammar accuracy and vocabulary range.",
    "Giám khảo xem xét cả độ chính xác ngữ pháp lẫn vốn từ vựng.",
    "Examiners _____ both grammar accuracy and vocabulary range.",
    [
      "consider",
      "factor in"
    ],
    [
      "bring into account",
      "make into account"
    ],
    "B2",
    "Academic verb phrases",
    "Verb Phrase",
    1
  ],
  [
    "col-006",
    "put forward a proposal",
    "đưa ra đề xuất",
    "to suggest an idea or plan formally for discussion",
    "The committee put forward a proposal to modernize rural schools.",
    "Ủy ban đã đưa ra đề xuất hiện đại hóa các trường học vùng nông thôn.",
    "The committee _____ to modernize rural schools.",
    [
      "submit a plan",
      "propose"
    ],
    [
      "give forward a proposal",
      "say a proposal"
    ],
    "B2+",
    "Academic verb phrases",
    "Verb Phrase",
    2
  ],
  [
    "col-007",
    "raise awareness of",
    "nâng cao nhận thức về",
    "to increase public knowledge and understanding of an issue",
    "The campaign aims to raise awareness of cyberbullying among teenagers.",
    "Chiến dịch nhằm nâng cao nhận thức về bắt nạt trực tuyến ở thanh thiếu niên.",
    "The campaign aims to _____ cyberbullying among teenagers.",
    [
      "promote understanding of",
      "highlight"
    ],
    [
      "rise awareness of",
      "lift awareness of"
    ],
    "B2",
    "Academic verb phrases",
    "Verb + Noun",
    1
  ],
  [
    "col-008",
    "play a pivotal role in",
    "đóng vai trò then chốt trong",
    "to be extremely important in influencing a situation or outcome",
    "Teachers play a pivotal role in shaping students' critical thinking.",
    "Giáo viên đóng vai trò then chốt trong việc hình thành tư duy phản biện của học sinh.",
    "Teachers _____ shaping students' critical thinking.",
    [
      "be instrumental in",
      "serve a vital function"
    ],
    [
      "do a pivotal role",
      "make a key role"
    ],
    "C1",
    "Academic verb phrases",
    "Verb + Noun",
    3
  ],
  [
    "col-009",
    "exert pressure on",
    "gây áp lực lên",
    "to apply force or strong influence on someone or something",
    "High expectations can exert pressure on final-year high school students.",
    "Kỳ vọng cao có thể gây áp lực lên học sinh cuối cấp THPT.",
    "High expectations can _____ final-year high school students.",
    [
      "put strain on",
      "pressurize"
    ],
    [
      "make pressure on",
      "do pressure to"
    ],
    "C1",
    "Academic verb phrases",
    "Verb + Noun",
    3
  ],
  [
    "col-010",
    "yield positive results",
    "mang lại kết quả tích cực",
    "to produce successful or beneficial outcomes",
    "Consistent daily revision will inevitably yield positive results.",
    "Việc ôn tập đều đặn mỗi ngày chắc chắn sẽ mang lại kết quả tích cực.",
    "Consistent daily revision will inevitably _____.",
    [
      "produce favorable outcomes",
      "bear fruit"
    ],
    [
      "give positive results",
      "do positive results"
    ],
    "C1",
    "Academic verb phrases",
    "Verb + Noun",
    3
  ],
  [
    "col-011",
    "lay the foundation for",
    "đặt nền móng cho",
    "to establish the essential basis for future development",
    "Early literacy programs lay the foundation for lifelong learning.",
    "Các chương trình đọc viết sớm đặt nền móng cho việc học tập suốt đời.",
    "Early literacy programs _____ lifelong learning.",
    [
      "pave the way for",
      "establish the groundwork for"
    ],
    [
      "lie the foundation for",
      "put the base for"
    ],
    "B2+",
    "Academic verb phrases",
    "Verb Phrase",
    2
  ],
  [
    "col-012",
    "pose a threat to",
    "gây ra mối đe dọa cho",
    "to create a potential danger or serious risk for someone or something",
    "Rising sea levels pose a threat to coastal communities in Vietnam.",
    "Mực nước biển dâng cao gây ra mối đe dọa cho các cộng đồng ven biển Việt Nam.",
    "Rising sea levels _____ coastal communities in Vietnam.",
    [
      "endanger",
      "jeopardize"
    ],
    [
      "make a threat to",
      "do a threat for"
    ],
    "B2+",
    "Academic verb phrases",
    "Verb + Noun",
    2
  ],
  [
    "col-013",
    "bridge the gap",
    "thu hẹp khoảng cách",
    "to reduce differences or connect two separate groups or levels",
    "Scholarships help bridge the gap between urban and rural students.",
    "Học bổng giúp thu hẹp khoảng cách giữa học sinh thành thị và nông thôn.",
    "Scholarships help _____ between urban and rural students.",
    [
      "narrow the divide",
      "close the disparity"
    ],
    [
      "cross the gap",
      "fill the hole"
    ],
    "B2+",
    "Academic verb phrases",
    "Verb + Noun",
    2
  ],
  [
    "col-014",
    "take measures to",
    "thực hiện các biện pháp để",
    "to take deliberate official actions to achieve a goal or solve a problem",
    "Authorities must take measures to curb air pollution in megacities.",
    "Chính quyền phải thực hiện các biện pháp để kiềm chế ô nhiễm không khí ở các siêu đô thị.",
    "Authorities must _____ curb air pollution in megacities.",
    [
      "implement steps to",
      "adopt policies to"
    ],
    [
      "make measures to",
      "do measures to"
    ],
    "B2",
    "Academic verb phrases",
    "Verb + Noun",
    1
  ],
  [
    "col-015",
    "bear responsibility for",
    "chịu trách nhiệm về",
    "to accept duty or accountability for something",
    "Corporations must bear responsibility for their industrial waste.",
    "Các tập đoàn phải chịu trách nhiệm về chất thải công nghiệp của mình.",
    "Corporations must _____ their industrial waste.",
    [
      "be accountable for",
      "shoulder the blame for"
    ],
    [
      "carry responsibility of",
      "hold blame to"
    ],
    "C1",
    "Academic verb phrases",
    "Verb + Noun",
    3
  ],
  [
    "col-016",
    "strike a balance between",
    "đạt được sự cân bằng giữa",
    "to find a fair and sensible compromise between two opposing things",
    "Teenagers need to strike a balance between academics and rest.",
    "Thanh thiếu niên cần đạt được sự cân bằng giữa việc học và nghỉ ngơi.",
    "Teenagers need to _____ academics and rest.",
    [
      "find a middle ground",
      "harmonize"
    ],
    [
      "hit a balance between",
      "make a balance of"
    ],
    "B2+",
    "Academic verb phrases",
    "Verb + Noun",
    2
  ],
  [
    "col-017",
    "gain insight into",
    "có cái nhìn sâu sắc về",
    "to achieve a deep and clear understanding of a complex matter",
    "Internships allow students to gain insight into real workplace culture.",
    "Các kỳ thực tập giúp sinh viên có cái nhìn sâu sắc về văn hóa công sở thực tế.",
    "Internships allow students to _____ real workplace culture.",
    [
      "comprehend deeply",
      "understand thoroughly"
    ],
    [
      "win insight into",
      "get sight of"
    ],
    "C1",
    "Academic verb phrases",
    "Verb + Noun",
    3
  ],
  [
    "col-018",
    "allocate resources to",
    "phân bổ nguồn lực cho",
    "to distribute money, time, or staff for a specific purpose",
    "The ministry decided to allocate resources to STEM laboratories.",
    "Bộ quyết định phân bổ nguồn lực cho các phòng thí nghiệm STEM.",
    "The ministry decided to _____ STEM laboratories.",
    [
      "earmark funds for",
      "assign assets to"
    ],
    [
      "divide resources to",
      "share resources for"
    ],
    "C1",
    "Academic verb phrases",
    "Verb + Noun",
    3
  ],
  [
    "col-019",
    "undergo a transformation",
    "trải qua sự chuyển mình mạnh mẽ",
    "to experience a thorough and dramatic change",
    "Vietnamese education has undergone a transformation toward digital learning.",
    "Giáo dục Việt Nam đã trải qua sự chuyển mình mạnh mẽ theo hướng học tập số.",
    "Vietnamese education has _____ toward digital learning.",
    [
      "experience a shift",
      "be overhauled"
    ],
    [
      "go under a transformation",
      "pass a change"
    ],
    "C1+",
    "Academic verb phrases",
    "Verb + Noun",
    5
  ],
  [
    "col-020",
    "comply with",
    "tuân thủ theo",
    "to obey a rule, regulation, or formal request",
    "All candidates must comply with the examination room regulations.",
    "Tất cả thí sinh phải tuân thủ các quy định phòng thi.",
    "All candidates must _____ the examination room regulations.",
    [
      "abide by",
      "adhere to"
    ],
    [
      "comply to",
      "obey with"
    ],
    "B2+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    2
  ],
  [
    "col-021",
    "adhere to",
    "tuân theo nghiêm ngặt",
    "to stick firmly to a rule, belief, or standard",
    "Researchers should adhere to strict ethical guidelines.",
    "Các nhà nghiên cứu nên tuân theo nghiêm ngặt các nguyên tắc đạo đức.",
    "Researchers should _____ strict ethical guidelines.",
    [
      "stick to",
      "observe"
    ],
    [
      "adhere with",
      "adhere on"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    3
  ],
  [
    "col-022",
    "attribute A to B",
    "cho rằng A là do B",
    "to regard something as being caused by a particular factor",
    "She attributed her high exam score to disciplined note-taking.",
    "Cô ấy cho rằng điểm thi cao của mình là nhờ việc ghi chép kỷ luật.",
    "She _____ her high exam score _____ disciplined note-taking.",
    [
      "ascribe to",
      "credit to"
    ],
    [
      "contribute A to B",
      "distribute A to B"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    4
  ],
  [
    "col-023",
    "contribute to",
    "đóng góp vào, góp phần gây ra",
    "to help cause or bring about a result",
    "Excessive screen time can contribute to sleep deprivation.",
    "Thời gian nhìn màn hình quá mức có thể góp phần gây ra tình trạng thiếu ngủ.",
    "Excessive screen time can _____ sleep deprivation.",
    [
      "lead to",
      "play a part in"
    ],
    [
      "attribute to",
      "contribute for"
    ],
    "B2",
    "Verb + preposition combinations",
    "Verb + Preposition",
    1
  ],
  [
    "col-024",
    "refrain from",
    "kiềm chế, tránh làm gì",
    "to stop oneself deliberately from doing something",
    "Visitors are asked to refrain from taking flash photographs.",
    "Khách tham quan được yêu cầu tránh chụp ảnh có đèn flash.",
    "Visitors are asked to _____ taking flash photographs.",
    [
      "abstain from",
      "desist from"
    ],
    [
      "refrain of",
      "prevent from"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    3
  ],
  [
    "col-025",
    "deprive someone of",
    "tước đoạt của ai cái gì",
    "to prevent someone from having something essential",
    "Poverty can deprive children of quality healthcare and schooling.",
    "Nghèo đói có thể tước đi của trẻ em quyền tiếp cận y tế và giáo dục chất lượng.",
    "Poverty can _____ children _____ quality healthcare and schooling.",
    [
      "strip of",
      "deny"
    ],
    [
      "deprive from",
      "rob from"
    ],
    "B2+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    2
  ],
  [
    "col-026",
    "cope with",
    "đối phó, xoay xở với",
    "to deal effectively with a difficult situation or stress",
    "Mindfulness techniques help learners cope with pre-exam anxiety.",
    "Các kỹ thuật chánh niệm giúp người học đối phó với lo âu trước kỳ thi.",
    "Mindfulness techniques help learners _____ pre-exam anxiety.",
    [
      "handle",
      "manage"
    ],
    [
      "cope up with",
      "deal about"
    ],
    "B2",
    "Verb + preposition combinations",
    "Verb + Preposition",
    1
  ],
  [
    "col-027",
    "abstain from",
    "kiêng, bỏ phiếu trắng, tránh làm",
    "to choose not to do or consume something",
    "Athletes usually abstain from sugary beverages before competitions.",
    "Vận động viên thường kiêng đồ uống có đường trước các cuộc thi đấu.",
    "Athletes usually _____ sugary beverages before competitions.",
    [
      "refrain from",
      "avoid"
    ],
    [
      "abstain of",
      "keep out of"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    3
  ],
  [
    "col-028",
    "resort to",
    "phải dùng đến (biện pháp bất đắc dĩ)",
    "to turn to an extreme or undesirable course of action when other options fail",
    "Without proper guidance, some students resort to rote memorization.",
    "Nếu không có hướng dẫn đúng cách, một số học sinh phải dùng đến việc học vẹt.",
    "Without proper guidance, some students _____ rote memorization.",
    [
      "fall back on",
      "turn to"
    ],
    [
      "result to",
      "revert on"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    3
  ],
  [
    "col-029",
    "stem from",
    "bắt nguồn từ",
    "to originate in or be caused by something",
    "Many misunderstandings stem from a lack of open communication.",
    "Nhiều hiểu lầm bắt nguồn từ việc thiếu giao tiếp cởi mở.",
    "Many misunderstandings _____ a lack of open communication.",
    [
      "arise from",
      "originate from"
    ],
    [
      "root to",
      "come by"
    ],
    "B2+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    2
  ],
  [
    "col-030",
    "account for",
    "chiếm (tỉ lệ), giải thích cho",
    "to form a particular proportion or explain the reason for something",
    "Renewable energy now accounts for over thirty percent of electricity output.",
    "Năng lượng tái tạo hiện chiếm hơn ba mươi phần trăm sản lượng điện.",
    "Renewable energy now _____ over thirty percent of electricity output.",
    [
      "constitute",
      "explain"
    ],
    [
      "count for",
      "make for"
    ],
    "B2+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    2
  ],
  [
    "col-031",
    "insist on",
    "khăng khăng đòi, nhấn mạnh",
    "to demand something firmly and refuse to accept refusal",
    "The professor insisted on citing every primary source accurately.",
    "Giáo sư khăng khăng yêu cầu trích dẫn chính xác mọi nguồn tài liệu gốc.",
    "The professor _____ citing every primary source accurately.",
    [
      "demand",
      "persist in"
    ],
    [
      "insist to",
      "insist for"
    ],
    "B2",
    "Verb + preposition combinations",
    "Verb + Preposition",
    1
  ],
  [
    "col-032",
    "specialize in",
    "chuyên về",
    "to concentrate on and become expert in a particular subject",
    "This university specializes in biomedical engineering and genomics.",
    "Trường đại học này chuyên về kỹ thuật y sinh và hệ gen.",
    "This university _____ biomedical engineering and genomics.",
    [
      "focus on",
      "major in"
    ],
    [
      "specialize on",
      "specialize at"
    ],
    "B2",
    "Verb + preposition combinations",
    "Verb + Preposition",
    1
  ],
  [
    "col-033",
    "confide in",
    "tâm sự, tin tưởng chia sẻ với",
    "to tell someone personal secrets because you trust them",
    "Adolescents often prefer to confide in close peers rather than adults.",
    "Thanh thiếu niên thường thích tâm sự với bạn thân hơn là người lớn.",
    "Adolescents often prefer to _____ close peers rather than adults.",
    [
      "trust with secrets",
      "open up to"
    ],
    [
      "confide to",
      "confide with"
    ],
    "B2+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    2
  ],
  [
    "col-034",
    "succumb to",
    "khuất phục trước, không cưỡng lại được",
    "to fail to resist pressure, temptation, or an illness",
    "Small independent shops struggled not to succumb to economic pressure.",
    "Các cửa hàng độc lập nhỏ chật vật để không khuất phục trước áp lực kinh tế.",
    "Small independent shops struggled not to _____ economic pressure.",
    [
      "give in to",
      "yield to"
    ],
    [
      "succumb with",
      "surrender at"
    ],
    "C1+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    5
  ],
  [
    "col-035",
    "embark on",
    "bắt đầu (một hành trình/dự án lớn)",
    "to begin a major new project, career, or journey",
    "After graduation, Minh embarked on a promising career in data science.",
    "Sau khi tốt nghiệp, Minh bắt đầu sự nghiệp đầy triển vọng trong ngành khoa học dữ liệu.",
    "After graduation, Minh _____ a promising career in data science.",
    [
      "commence",
      "set out on"
    ],
    [
      "embark in",
      "start on"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    3
  ],
  [
    "col-036",
    "deter someone from",
    "ngăn cản, răn đe ai làm gì",
    "to discourage someone from doing something through fear of consequences",
    "Heavy fines help deter drivers from ignoring traffic lights.",
    "Mức phạt nặng giúp ngăn cản tài xế phớt lờ đèn giao thông.",
    "Heavy fines help _____ drivers _____ ignoring traffic lights.",
    [
      "discourage from",
      "dissuade from"
    ],
    [
      "deter to",
      "forbid from"
    ],
    "C1",
    "Verb + preposition combinations",
    "Verb + Preposition",
    3
  ],
  [
    "col-037",
    "excel at",
    "xuất sắc về",
    "to be exceptionally good at doing something",
    "She excels at synthesizing complex arguments into concise essays.",
    "Cô ấy xuất sắc trong việc tổng hợp các lập luận phức tạp thành bài luận súc tích.",
    "She _____ synthesizing complex arguments into concise essays.",
    [
      "shine at",
      "be proficient in"
    ],
    [
      "excel on",
      "exceed at"
    ],
    "B2+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    2
  ],
  [
    "col-038",
    "hinge on",
    "phụ thuộc hoàn toàn vào",
    "to depend entirely on a specific condition or factor",
    "The success of the policy hinges on transparent local implementation.",
    "Sự thành công của chính sách phụ thuộc hoàn toàn vào việc triển khai minh bạch ở địa phương.",
    "The success of the policy _____ transparent local implementation.",
    [
      "depend entirely on",
      "rest on"
    ],
    [
      "hang with",
      "rely at"
    ],
    "C1+",
    "Verb + preposition combinations",
    "Verb + Preposition",
    5
  ],
  [
    "col-039",
    "bear in mind",
    "ghi nhớ, lưu ý rằng",
    "to remember a piece of information when thinking or deciding",
    "Bear in mind that time management is decisive in reading tests.",
    "Hãy ghi nhớ rằng quản lý thời gian mang tính quyết định trong bài đọc hiểu.",
    "_____ that time management is decisive in reading tests.",
    [
      "keep in mind",
      "remember"
    ],
    [
      "bring in mind",
      "hold in head"
    ],
    "B2",
    "Fixed expressions",
    "Fixed Expression",
    1
  ],
  [
    "col-040",
    "turn a blind eye to",
    "làm ngơ trước",
    "to deliberately ignore something bad or illegal",
    "Schools must not turn a blind eye to classroom bullying.",
    "Nhà trường không được làm ngơ trước nạn bắt nạt học đường.",
    "Schools must not _____ classroom bullying.",
    [
      "overlook",
      "ignore deliberately"
    ],
    [
      "close an eye to",
      "shut a blind eye"
    ],
    "B2+",
    "Fixed expressions",
    "Idiom / Fixed",
    2
  ],
  [
    "col-041",
    "make ends meet",
    "xoay xở đủ sống",
    "to earn just enough money to pay for basic living expenses",
    "Rising inflation has made it harder for low-income families to make ends meet.",
    "Lạm phát tăng khiến các gia đình thu nhập thấp khó xoay xở đủ sống hơn.",
    "Rising inflation has made it harder for low-income families to _____.",
    [
      "get by financially",
      "cover basic costs"
    ],
    [
      "make both ends touch",
      "do ends meet"
    ],
    "B2",
    "Fixed expressions",
    "Idiom / Fixed",
    1
  ],
  [
    "col-042",
    "take for granted",
    "coi là điều hiển nhiên",
    "to fail to appreciate someone or something because it seems always available",
    "People often take clean drinking water for granted until drought hits.",
    "Con người thường coi nước sạch là điều hiển nhiên cho đến khi hạn hán ập đến.",
    "People often _____ clean drinking water _____ until drought hits.",
    [
      "undervalue",
      "assume permanently available"
    ],
    [
      "take as granted",
      "make for granted"
    ],
    "B2",
    "Fixed expressions",
    "Fixed Expression",
    1
  ],
  [
    "col-043",
    "by and large",
    "nhìn chung, nói chung",
    "on the whole; considering everything generally",
    "By and large, the new curriculum has been welcomed by educators.",
    "Nhìn chung, chương trình giảng dạy mới đã được các nhà giáo dục đón nhận.",
    "_____, the new curriculum has been welcomed by educators.",
    [
      "on the whole",
      "generally speaking"
    ],
    [
      "by and big",
      "in and large"
    ],
    "B2+",
    "Fixed expressions",
    "Fixed Expression",
    2
  ],
  [
    "col-044",
    "at the expense of",
    "đánh đổi bằng, gây thiệt hại cho",
    "achieved by causing harm or loss to something else",
    "Economic growth should not come at the expense of natural ecosystems.",
    "Tăng trưởng kinh tế không nên đánh đổi bằng các hệ sinh thái tự nhiên.",
    "Economic growth should not come _____ natural ecosystems.",
    [
      "to the detriment of",
      "sacrificing"
    ],
    [
      "at the cost for",
      "in the expense of"
    ],
    "C1",
    "Fixed expressions",
    "Prepositional Phrase",
    3
  ],
  [
    "col-045",
    "in the wake of",
    "ngay sau khi, kéo theo sau",
    "happening immediately after and often as a consequence of an event",
    "Stricter safety codes were enacted in the wake of the factory fire.",
    "Các quy chuẩn an toàn nghiêm ngặt hơn đã được ban hành ngay sau vụ cháy nhà máy.",
    "Stricter safety codes were enacted _____ the factory fire.",
    [
      "following",
      "in the aftermath of"
    ],
    [
      "in the wave of",
      "on the wake of"
    ],
    "C1",
    "Fixed expressions",
    "Prepositional Phrase",
    3
  ],
  [
    "col-046",
    "on the verge of",
    "trên bờ vực của, sắp sửa",
    "very close to experiencing or doing something",
    "Several endemic bird species are currently on the verge of extinction.",
    "Nhiều loài chim đặc hữu hiện đang trên bờ vực tuyệt chủng.",
    "Several endemic bird species are currently _____ extinction.",
    [
      "on the brink of",
      "about to"
    ],
    [
      "in the verge of",
      "at the edge to"
    ],
    "B2+",
    "Fixed expressions",
    "Prepositional Phrase",
    2
  ],
  [
    "col-047",
    "to a certain extent",
    "ở một mức độ nhất định",
    "partly, though not completely",
    "To a certain extent, standardized exams reflect analytical ability.",
    "Ở một mức độ nhất định, các kỳ thi chuẩn hóa phản ánh năng lực phân tích.",
    "_____, standardized exams reflect analytical ability.",
    [
      "to some degree",
      "in part"
    ],
    [
      "in a certain extent",
      "at some extent"
    ],
    "B2",
    "Fixed expressions",
    "Fixed Expression",
    1
  ],
  [
    "col-048",
    "in light of",
    "xét theo, căn cứ vào",
    "considering or taking into account new facts",
    "In light of recent data, the city revised its flood prevention plan.",
    "Căn cứ vào dữ liệu gần đây, thành phố đã điều chỉnh kế hoạch phòng chống lũ.",
    "_____ recent data, the city revised its flood prevention plan.",
    [
      "given",
      "in view of"
    ],
    [
      "under light of",
      "by light of"
    ],
    "C1",
    "Fixed expressions",
    "Prepositional Phrase",
    3
  ],
  [
    "col-049",
    "out of the question",
    "không thể xảy ra, bất khả thi",
    "completely impossible or unacceptable",
    "Canceling the national exam at such short notice is out of the question.",
    "Việc hủy kỳ thi quốc gia trong thời gian gấp gáp như vậy là hoàn toàn bất khả thi.",
    "Canceling the national exam at such short notice is _____.",
    [
      "impossible",
      "ruled out"
    ],
    [
      "out of question",
      "outside the question"
    ],
    "B2",
    "Fixed expressions",
    "Fixed Expression",
    1
  ],
  [
    "col-050",
    "under no circumstances",
    "trong bất kỳ hoàn cảnh nào cũng không",
    "never; not for any reason whatsoever",
    "Under no circumstances should personal passwords be shared online.",
    "Trong bất kỳ hoàn cảnh nào cũng không được chia sẻ mật khẩu cá nhân trực tuyến.",
    "_____ should personal passwords be shared online.",
    [
      "never",
      "on no account"
    ],
    [
      "in no circumstances",
      "under any circumstances not"
    ],
    "C1",
    "Fixed expressions",
    "Fixed Expression",
    3
  ],
  [
    "col-051",
    "a double-edged sword",
    "con dao hai lưỡi",
    "something that has both favorable and unfavorable consequences",
    "Generative AI is a double-edged sword for modern education.",
    "AI tạo sinh là một con dao hai lưỡi đối với giáo dục hiện đại.",
    "Generative AI is _____ for modern education.",
    [
      "a mixed blessing",
      "both beneficial and risky"
    ],
    [
      "a two-side knife",
      "a double sword"
    ],
    "B2+",
    "Fixed expressions",
    "Noun Phrase",
    2
  ],
  [
    "col-052",
    "go hand in hand with",
    "đi đôi với, gắn liền với",
    "to be closely connected and happen together",
    "Academic freedom must go hand in hand with intellectual integrity.",
    "Tự do học thuật phải đi đôi với sự liêm chính trí tuệ.",
    "Academic freedom must _____ intellectual integrity.",
    [
      "be closely linked with",
      "accompany"
    ],
    [
      "walk hand to hand with",
      "go arm in arm to"
    ],
    "B2+",
    "Fixed expressions",
    "Fixed Expression",
    2
  ],
  [
    "col-053",
    "at stake",
    "đang bị đe dọa, trong tình thế lâm nguy",
    "at risk of being lost or harmed",
    "Thousands of coastal livelihoods are at stake due to saltwater intrusion.",
    "Hàng nghìn sinh kế ven biển đang bị đe dọa do xâm nhập mặn.",
    "Thousands of coastal livelihoods are _____ due to saltwater intrusion.",
    [
      "in jeopardy",
      "at risk"
    ],
    [
      "in stake",
      "on stake"
    ],
    "C1",
    "Fixed expressions",
    "Prepositional Phrase",
    3
  ],
  [
    "col-054",
    "for the sake of",
    "vì lợi ích của",
    "in order to help, preserve, or benefit someone or something",
    "We must conserve wetlands for the sake of future generations.",
    "Chúng ta phải bảo tồn vùng đất ngập nước vì lợi ích của các thế hệ tương lai.",
    "We must conserve wetlands _____ future generations.",
    [
      "for the benefit of",
      "in the interest of"
    ],
    [
      "for the purpose of",
      "by the sake of"
    ],
    "B2",
    "Fixed expressions",
    "Prepositional Phrase",
    1
  ],
  [
    "col-055",
    "in the long run",
    "về lâu dài",
    "over a long period of time in the future",
    "Investing in clean transit saves money in the long run.",
    "Đầu tư vào giao thông sạch giúp tiết kiệm tiền về lâu dài.",
    "Investing in clean transit saves money _____.",
    [
      "eventually",
      "over the long term"
    ],
    [
      "in the long road",
      "at the long run"
    ],
    "B2",
    "Fixed expressions",
    "Fixed Expression",
    1
  ],
  [
    "col-056",
    "a blessing in disguise",
    "trong cái rủi có cái may",
    "an apparent misfortune that eventually has good results",
    "Missing the first internship turned out to be a blessing in disguise.",
    "Việc lỡ kỳ thực tập đầu tiên hóa ra lại là trong cái rủi có cái may.",
    "Missing the first internship turned out to be _____.",
    [
      "a hidden advantage",
      "unexpected good fortune"
    ],
    [
      "a luck in disguise",
      "a disguised gift"
    ],
    "B2+",
    "Fixed expressions",
    "Idiom / Fixed",
    2
  ],
  [
    "col-057",
    "leave much to be desired",
    "còn nhiều điều chưa đạt yêu cầu",
    "to be far from satisfactory in quality or standard",
    "Public transport punctuality in the suburb leaves much to be desired.",
    "Độ đúng giờ của giao thông công cộng ở vùng ngoại ô còn nhiều điều chưa đạt yêu cầu.",
    "Public transport punctuality in the suburb _____.",
    [
      "be unsatisfactory",
      "fall short"
    ],
    [
      "leave a lot to desire",
      "miss much to be wanted"
    ],
    "C1+",
    "Fixed expressions",
    "Fixed Expression",
    5
  ],
  [
    "col-058",
    "put up with",
    "chịu đựng",
    "to tolerate an unpleasant situation or person without complaining",
    "Residents refuse to put up with constant noise from illegal construction.",
    "Người dân từ chối chịu đựng tiếng ồn liên tục từ công trình xây dựng trái phép.",
    "Residents refuse to _____ constant noise from illegal construction.",
    [
      "tolerate",
      "endure"
    ],
    [
      "put on with",
      "stand up with"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-059",
    "fall short of",
    "không đạt được (kỳ vọng/mục tiêu)",
    "to fail to reach an expected standard or target",
    "Carbon reductions this year fell short of international commitments.",
    "Mức cắt giảm khí thải carbon năm nay không đạt được các cam kết quốc tế.",
    "Carbon reductions this year _____ international commitments.",
    [
      "fail to meet",
      "not live up to"
    ],
    [
      "drop short of",
      "fall below of"
    ],
    "B2+",
    "Phrasal verbs",
    "Phrasal Verb",
    2
  ],
  [
    "col-060",
    "come up with",
    "nghĩ ra, đề xuất ra",
    "to produce an idea, solution, or plan",
    "The robotics team came up with an affordable water-filtering prototype.",
    "Đội chế tạo robot đã nghĩ ra một mẫu máy lọc nước giá rẻ.",
    "The robotics team _____ an affordable water-filtering prototype.",
    [
      "devise",
      "invent"
    ],
    [
      "come out with",
      "go up with"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-061",
    "bring about",
    "mang lại, gây ra (thay đổi)",
    "to cause something significant to happen",
    "Digital banking has brought about a major shift in consumer habits.",
    "Ngân hàng số đã mang lại sự thay đổi lớn trong thói quen tiêu dùng.",
    "Digital banking has _____ a major shift in consumer habits.",
    [
      "trigger",
      "give rise to"
    ],
    [
      "bring up",
      "take about"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-062",
    "carry out",
    "thực hiện, tiến hành",
    "to perform or complete a task, survey, or experiment",
    "Health officials carried out random inspections at local markets.",
    "Cán bộ y tế đã tiến hành kiểm tra ngẫu nhiên tại các chợ địa phương.",
    "Health officials _____ random inspections at local markets.",
    [
      "conduct",
      "execute"
    ],
    [
      "carry on",
      "bring out"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-063",
    "do away with",
    "loại bỏ, bãi bỏ",
    "to abolish or get rid of a rule, system, or practice",
    "Many schools plan to do away with single-use plastic cups.",
    "Nhiều trường học dự định loại bỏ hoàn toàn cốc nhựa dùng một lần.",
    "Many schools plan to _____ single-use plastic cups.",
    [
      "abolish",
      "eliminate"
    ],
    [
      "do off with",
      "make away with"
    ],
    "B2+",
    "Phrasal verbs",
    "Phrasal Verb",
    2
  ],
  [
    "col-064",
    "live up to",
    "đáp ứng xứng đáng với (kỳ vọng)",
    "to be as good as what was expected or promised",
    "The newly renovated museum truly lived up to visitors' expectations.",
    "Bảo tàng mới được tu sửa thực sự đáp ứng xứng đáng kỳ vọng của du khách.",
    "The newly renovated museum truly _____ visitors' expectations.",
    [
      "meet expectations",
      "fulfill"
    ],
    [
      "live on to",
      "keep up with"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-065",
    "cut down on",
    "cắt giảm",
    "to reduce the amount or frequency of something consumed",
    "Doctors advise patients to cut down on sodium and refined sugar.",
    "Bác sĩ khuyên bệnh nhân cắt giảm lượng natri và đường tinh luyện.",
    "Doctors advise patients to _____ sodium and refined sugar.",
    [
      "reduce",
      "curtail"
    ],
    [
      "cut off on",
      "cut out of"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-066",
    "keep pace with",
    "bắt kịp với",
    "to move or develop at the same speed as something else",
    "Training programs must keep pace with rapid advances in automation.",
    "Các chương trình đào tạo phải bắt kịp với những tiến bộ nhanh chóng của tự động hóa.",
    "Training programs must _____ rapid advances in automation.",
    [
      "keep up with",
      "stay abreast of"
    ],
    [
      "keep step with",
      "follow pace to"
    ],
    "B2+",
    "Phrasal verbs",
    "Phrasal Verb",
    2
  ],
  [
    "col-067",
    "phase out",
    "loại bỏ dần dần",
    "to gradually stop using or producing something",
    "Several nations have pledged to phase out coal-fired power plants.",
    "Nhiều quốc gia đã cam kết loại bỏ dần các nhà máy nhiệt điện than.",
    "Several nations have pledged to _____ coal-fired power plants.",
    [
      "gradually discontinue",
      "wind down"
    ],
    [
      "fade out",
      "turn out"
    ],
    "C1",
    "Phrasal verbs",
    "Phrasal Verb",
    3
  ],
  [
    "col-068",
    "clamp down on",
    "siết chặt, trấn áp",
    "to take strict official action to stop an illegal or harmful activity",
    "Regulators vowed to clamp down on misleading online advertisements.",
    "Cơ quan quản lý cam kết siết chặt quản lý các quảng cáo trực tuyến sai sự thật.",
    "Regulators vowed to _____ misleading online advertisements.",
    [
      "crack down on",
      "suppress strictly"
    ],
    [
      "press down on",
      "close down on"
    ],
    "C1",
    "Phrasal verbs",
    "Phrasal Verb",
    3
  ],
  [
    "col-069",
    "rule out",
    "loại trừ khả năng",
    "to decide that something is impossible or not worth considering",
    "Meteorologists cannot rule out heavier rainfall later this week.",
    "Các nhà khí tượng không thể loại trừ khả năng mưa lớn hơn vào cuối tuần này.",
    "Meteorologists cannot _____ heavier rainfall later this week.",
    [
      "exclude",
      "eliminate as a possibility"
    ],
    [
      "cross out",
      "take out"
    ],
    "B2+",
    "Phrasal verbs",
    "Phrasal Verb",
    2
  ],
  [
    "col-070",
    "make up for",
    "bù đắp cho",
    "to compensate for something lost, missed, or deficient",
    "Extra weekend tutorials helped her make up for missed classes.",
    "Các buổi phụ đạo cuối tuần giúp cô ấy bù đắp cho những tiết học đã lỡ.",
    "Extra weekend tutorials helped her _____ missed classes.",
    [
      "compensate for",
      "offset"
    ],
    [
      "make out for",
      "do up for"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-071",
    "fall back on",
    "phải nhờ cậy đến (phương án dự phòng)",
    "to rely on something saved or secondary when primary options fail",
    "Having vocational skills gives graduates something solid to fall back on.",
    "Có kỹ năng nghề giúp sinh viên tốt nghiệp có chỗ dựa vững chắc khi cần.",
    "Having vocational skills gives graduates something solid to _____.",
    [
      "rely on as backup",
      "turn to"
    ],
    [
      "fall behind on",
      "go back on"
    ],
    "C1",
    "Phrasal verbs",
    "Phrasal Verb",
    3
  ],
  [
    "col-072",
    "narrow down",
    "thu hẹp lại (danh sách/phạm vi)",
    "to reduce the number of possibilities or choices",
    "We narrowed down our essay topic to urban green spaces.",
    "Chúng tôi đã thu hẹp chủ đề bài luận lại thành không gian xanh đô thị.",
    "We _____ our essay topic to urban green spaces.",
    [
      "whittle down",
      "limit"
    ],
    [
      "shorten down",
      "close down"
    ],
    "B2",
    "Phrasal verbs",
    "Phrasal Verb",
    1
  ],
  [
    "col-073",
    "stumble upon",
    "tình cờ phát hiện ra",
    "to discover something unexpectedly by chance",
    "While researching folklore, he stumbled upon a rare nineteenth-century manuscript.",
    "Khi nghiên cứu văn hóa dân gian, anh tình cờ phát hiện một bản thảo thế kỷ 19 quý hiếm.",
    "While researching folklore, he _____ a rare nineteenth-century manuscript.",
    [
      "come across",
      "discover by chance"
    ],
    [
      "trip on",
      "run into"
    ],
    "C1",
    "Phrasal verbs",
    "Phrasal Verb",
    3
  ],
  [
    "col-074",
    "iron out",
    "giải quyết êm đẹp (vấn đề nhỏ)",
    "to resolve minor difficulties or disagreements",
    "The partners met to iron out the remaining details of the exchange program.",
    "Các đối tác đã gặp nhau để giải quyết những chi tiết còn vướng mắc của chương trình trao đổi.",
    "The partners met to _____ the remaining details of the exchange program.",
    [
      "smooth out",
      "resolve"
    ],
    [
      "press out",
      "clean out"
    ],
    "C1",
    "Phrasal verbs",
    "Phrasal Verb",
    4
  ],
  [
    "col-075",
    "scale back",
    "thu hẹp quy mô, cắt giảm kế hoạch",
    "to reduce the size, scope, or spending of something",
    "Due to budget constraints, the city had to scale back its festival plans.",
    "Do hạn chế ngân sách, thành phố phải thu hẹp quy mô kế hoạch lễ hội.",
    "Due to budget constraints, the city had to _____ its festival plans.",
    [
      "downsize",
      "cut back"
    ],
    [
      "scale down to",
      "pull back"
    ],
    "C1",
    "Phrasal verbs",
    "Phrasal Verb",
    3
  ],
  [
    "col-076",
    "ward off",
    "ngăn ngừa, đẩy lùi (bệnh tật/nguy hiểm)",
    "to prevent something unpleasant or dangerous from harming you",
    "A diet rich in vitamin C helps ward off seasonal colds.",
    "Chế độ ăn giàu vitamin C giúp ngăn ngừa cảm lạnh theo mùa.",
    "A diet rich in vitamin C helps _____ seasonal colds.",
    [
      "fend off",
      "keep at bay"
    ],
    [
      "keep off",
      "push away"
    ],
    "C1+",
    "Phrasal verbs",
    "Phrasal Verb",
    5
  ],
  [
    "col-077",
    "alleviate poverty",
    "xóa đói giảm nghèo, giảm bớt nghèo khó",
    "to make poverty less severe",
    "Microfinance schemes aim to alleviate poverty in remote highlands.",
    "Các chương trình tài chính vi mô nhằm giảm bớt tình trạng nghèo đói ở vùng cao hẻo lánh.",
    "Microfinance schemes aim to _____ in remote highlands.",
    [
      "mitigate poverty",
      "ease hardship"
    ],
    [
      "cure poverty",
      "soften poverty"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-078",
    "mitigate the impact",
    "giảm nhẹ tác động",
    "to make the negative effects of something less serious",
    "Mangrove forests help mitigate the impact of tropical typhoons.",
    "Rừng ngập mặn giúp giảm nhẹ tác động của các cơn bão nhiệt đới.",
    "Mangrove forests help _____ of tropical typhoons.",
    [
      "lessen the effect",
      "cushion the blow"
    ],
    [
      "migrate the impact",
      "reduce down the impact"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-079",
    "exacerbate a problem",
    "làm trầm trọng thêm vấn đề",
    "to make an existing bad situation even worse",
    "Unplanned urbanization can exacerbate traffic congestion.",
    "Đô thị hóa thiếu quy hoạch có thể làm trầm trọng thêm tình trạng ùn tắc giao thông.",
    "Unplanned urbanization can _____ traffic congestion.",
    [
      "aggravate",
      "worsen"
    ],
    [
      "exaggerate a problem",
      "accelerate a problem"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-080",
    "foster innovation",
    "thúc đẩy đổi mới sáng tạo",
    "to encourage the development of creative new ideas",
    "Collaborative labs foster innovation among engineering undergraduates.",
    "Các phòng thí nghiệm hợp tác thúc đẩy đổi mới sáng tạo ở sinh viên kỹ thuật.",
    "Collaborative labs _____ among engineering undergraduates.",
    [
      "cultivate creativity",
      "nurture innovation"
    ],
    [
      "grow innovation",
      "feed innovation"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-081",
    "curb emissions",
    "kiềm chế lượng khí thải",
    "to control or limit harmful gas releases",
    "Electric public buses are essential to curb emissions in Hanoi.",
    "Xe buýt điện công cộng rất cần thiết để kiềm chế lượng khí thải ở Hà Nội.",
    "Electric public buses are essential to _____ in Hanoi.",
    [
      "restrain emissions",
      "check pollution"
    ],
    [
      "bend emissions",
      "stop off emissions"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-082",
    "bolster confidence",
    "củng cố sự tự tin / niềm tin",
    "to strengthen or support confidence or morale",
    "Mock exams help bolster confidence before the national test.",
    "Các kỳ thi thử giúp củng cố sự tự tin trước kỳ thi quốc gia.",
    "Mock exams help _____ before the national test.",
    [
      "boost morale",
      "reinforce trust"
    ],
    [
      "push confidence",
      "add confidence"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-083",
    "eradicate illiteracy",
    "xóa bỏ nạn mù chữ",
    "to completely eliminate the inability to read and write",
    "Community night classes helped eradicate illiteracy in the province.",
    "Các lớp học buổi tối cộng đồng đã giúp xóa bỏ nạn mù chữ trong tỉnh.",
    "Community night classes helped _____ in the province.",
    [
      "wipe out illiteracy",
      "eliminate completely"
    ],
    [
      "remove illiteracy",
      "erase reading"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-084",
    "scrutinize evidence",
    "xem xét kỹ lưỡng bằng chứng",
    "to examine data or proof very carefully and critically",
    "Journalists must scrutinize evidence before publishing breaking stories.",
    "Nhà báo phải xem xét kỹ lưỡng bằng chứng trước khi đăng tải tin nóng.",
    "Journalists must _____ before publishing breaking stories.",
    [
      "inspect closely",
      "examine rigorously"
    ],
    [
      "look evidence",
      "watch carefully evidence"
    ],
    "C1+",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-085",
    "disseminate information",
    "phổ biến, lan truyền thông tin",
    "to spread knowledge or news widely to the public",
    "Public broadcasters disseminate information rapidly during emergencies.",
    "Các đài phát thanh công cộng phổ biến thông tin nhanh chóng trong tình huống khẩn cấp.",
    "Public broadcasters _____ rapidly during emergencies.",
    [
      "circulate news",
      "spread knowledge"
    ],
    [
      "scatter information",
      "divide information"
    ],
    "C1+",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-086",
    "ameliorate living conditions",
    "cải thiện điều kiện sống",
    "to make poor or unsatisfactory conditions better",
    "Clean water pipelines ameliorate living conditions in rural communes.",
    "Đường ống nước sạch cải thiện điều kiện sống ở các xã nông thôn.",
    "Clean water pipelines _____ in rural communes.",
    [
      "improve standards",
      "enhance welfare"
    ],
    [
      "better conditions",
      "mend living"
    ],
    "C1+",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-087",
    "jeopardize public safety",
    "gây nguy hiểm cho an toàn công cộng",
    "to put the safety of people in serious danger",
    "Faulty electrical wiring can jeopardize public safety in crowded buildings.",
    "Hệ thống dây điện lỗi có thể gây nguy hiểm cho an toàn công cộng ở các tòa nhà đông người.",
    "Faulty electrical wiring can _____ in crowded buildings.",
    [
      "endanger",
      "imperil"
    ],
    [
      "risk up safety",
      "harm to safety"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-088",
    "substantiate a claim",
    "chứng minh, củng cố một nhận định",
    "to provide solid evidence proving the truth of a statement",
    "You need peer-reviewed statistics to substantiate your claim.",
    "Bạn cần số liệu được bình duyệt để chứng minh nhận định của mình.",
    "You need peer-reviewed statistics to _____.",
    [
      "corroborate",
      "back up an argument"
    ],
    [
      "prove out a claim",
      "solidify a say"
    ],
    "C1+",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-089",
    "curtail spending",
    "cắt giảm chi tiêu",
    "to reduce or restrict expenditure",
    "Households often curtail spending on luxury items during recessions.",
    "Các hộ gia đình thường cắt giảm chi tiêu cho hàng xa xỉ trong giai đoạn suy thoái.",
    "Households often _____ on luxury items during recessions.",
    [
      "trim expenditure",
      "cut back costs"
    ],
    [
      "short spending",
      "slice spending"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-090",
    "hamper progress",
    "cản trở sự tiến bộ",
    "to slow down or impede development",
    "Outdated infrastructure can hamper progress in regional logistics.",
    "Cơ sở hạ tầng lạc hậu có thể cản trở sự tiến bộ trong logistics khu vực.",
    "Outdated infrastructure can _____ in regional logistics.",
    [
      "impede development",
      "hinder advancement"
    ],
    [
      "stop progress",
      "block up growth"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-091",
    "cultivate critical thinking",
    "nuôi dưỡng tư duy phản biện",
    "to deliberately develop analytical and evaluative skills",
    "Debate clubs cultivate critical thinking and persuasive speaking.",
    "Các câu lạc bộ tranh biện nuôi dưỡng tư duy phản biện và kỹ năng nói thuyết phục.",
    "Debate clubs _____ and persuasive speaking.",
    [
      "nurture analytical skills",
      "foster reasoning"
    ],
    [
      "plant critical thinking",
      "farm thinking"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-092",
    "reconcile differences",
    "hòa giải những bất đồng",
    "to find a way for conflicting views or parties to coexist peacefully",
    "Open dialogue helped the two departments reconcile their differences.",
    "Đối thoại cởi mở đã giúp hai phòng ban hòa giải những bất đồng.",
    "Open dialogue helped the two departments _____.",
    [
      "resolve disputes",
      "bridge disagreements"
    ],
    [
      "repair differences",
      "join differences"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-093",
    "augment income",
    "tăng thêm thu nhập",
    "to increase earnings by adding extra sources",
    "Farmers adopted agritourism to augment their seasonal income.",
    "Nông dân áp dụng du lịch nông nghiệp để tăng thêm thu nhập theo mùa.",
    "Farmers adopted agritourism to _____.",
    [
      "supplement earnings",
      "boost revenue"
    ],
    [
      "grow up income",
      "widen income"
    ],
    "C1+",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-094",
    "undermine credibility",
    "làm suy yếu uy tín / độ tin cậy",
    "to gradually weaken trust in someone or something",
    "Plagiarism can permanently undermine a scholar's credibility.",
    "Đạo văn có thể làm suy yếu vĩnh viễn uy tín của một học giả.",
    "Plagiarism can permanently _____.",
    [
      "erode trust",
      "weaken reliability"
    ],
    [
      "underneath credibility",
      "break credibility"
    ],
    "C1",
    "Academic synonyms",
    "Verb + Noun",
    4
  ],
  [
    "col-095",
    "precipitate a crisis",
    "đẩy nhanh / châm ngòi cho một cuộc khủng hoảng",
    "to cause a sudden and serious crisis to happen sooner than expected",
    "A sudden bank collapse could precipitate a financial crisis.",
    "Sự sụp đổ đột ngột của một ngân hàng có thể châm ngòi cho khủng hoảng tài chính.",
    "A sudden bank collapse could _____.",
    [
      "spark a crisis",
      "trigger turmoil"
    ],
    [
      "rain a crisis",
      "fall a crisis"
    ],
    "C1+",
    "Academic synonyms",
    "Verb + Noun",
    5
  ],
  [
    "col-096",
    "give rise to",
    "gây ra, làm nảy sinh",
    "to cause a situation, event, or feeling to occur",
    "Rapid urban migration has given rise to housing shortages.",
    "Di cư đô thị nhanh chóng đã làm nảy sinh tình trạng thiếu nhà ở.",
    "Rapid urban migration has _____ housing shortages.",
    [
      "cause",
      "provoke"
    ],
    [
      "give birth to",
      "make rise to"
    ],
    "B2+",
    "Cause and effect",
    "Verb Phrase",
    2
  ],
  [
    "col-097",
    "trigger a chain reaction",
    "gây ra phản ứng dây chuyền",
    "to start a series of connected events where each causes the next",
    "A port shutdown can trigger a chain reaction across global supply chains.",
    "Việc đóng cửa cảng biển có thể gây ra phản ứng dây chuyền trên toàn chuỗi cung ứng toàn cầu.",
    "A port shutdown can _____ across global supply chains.",
    [
      "set off a domino effect",
      "spark successive events"
    ],
    [
      "pull a chain reaction",
      "shoot a chain"
    ],
    "C1",
    "Cause and effect",
    "Verb + Noun",
    3
  ],
  [
    "col-098",
    "have a profound impact on",
    "có tác động sâu sắc đến",
    "to strongly and deeply influence someone or something",
    "Mentorship has a profound impact on a student's career trajectory.",
    "Sự cố vấn có tác động sâu sắc đến định hướng nghề nghiệp của học sinh.",
    "Mentorship _____ a student's career trajectory.",
    [
      "exert deep influence on",
      "deeply affect"
    ],
    [
      "do a profound impact on",
      "make strong impact to"
    ],
    "B2+",
    "Cause and effect",
    "Verb + Noun",
    2
  ],
  [
    "col-099",
    "pave the way for",
    "mở đường cho",
    "to create conditions that make future progress or events possible",
    "High-speed fiber internet paved the way for remote telemedicine.",
    "Internet cáp quang tốc độ cao đã mở đường cho khám chữa bệnh từ xa.",
    "High-speed fiber internet _____ remote telemedicine.",
    [
      "clear the path for",
      "facilitate"
    ],
    [
      "build the road to",
      "make the way to"
    ],
    "B2+",
    "Cause and effect",
    "Verb Phrase",
    2
  ],
  [
    "col-100",
    "result in",
    "dẫn đến (kết quả)",
    "to cause a particular outcome or situation to happen",
    "Neglecting regular maintenance can result in costly equipment failure.",
    "Bỏ qua việc bảo trì định kỳ có thể dẫn đến hỏng hóc thiết bị tốn kém.",
    "Neglecting regular maintenance can _____ costly equipment failure.",
    [
      "lead to",
      "culminate in"
    ],
    [
      "result from",
      "result to"
    ],
    "B2",
    "Cause and effect",
    "Verb + Preposition",
    1
  ],
  [
    "col-101",
    "stem directly from",
    "bắt nguồn trực tiếp từ",
    "to be a direct result or consequence of a specific cause",
    "Much of the burnout stems directly from unrealistic workloads.",
    "Phần lớn tình trạng kiệt sức bắt nguồn trực tiếp từ khối lượng công việc phi thực tế.",
    "Much of the burnout _____ unrealistic workloads.",
    [
      "be rooted in",
      "derive from"
    ],
    [
      "grow directly from",
      "branch from"
    ],
    "C1",
    "Cause and effect",
    "Verb Phrase",
    3
  ],
  [
    "col-102",
    "have far-reaching consequences",
    "để lại những hệ lụy sâu rộng",
    "to cause major effects that influence many areas over a long time",
    "Deforestation in upstream basins has far-reaching consequences for agriculture.",
    "Nạn phá rừng ở lưu vực thượng nguồn để lại những hệ lụy sâu rộng cho nông nghiệp.",
    "Deforestation in upstream basins _____ for agriculture.",
    [
      "produce widespread repercussions",
      "create long-term effects"
    ],
    [
      "have long-reaching results",
      "do wide consequences"
    ],
    "C1",
    "Cause and effect",
    "Verb + Noun",
    3
  ],
  [
    "col-103",
    "bring to light",
    "đưa ra ánh sáng, phơi bày",
    "to reveal previously hidden facts or evidence",
    "Investigative reporting brought to light serious food safety violations.",
    "Báo chí điều tra đã đưa ra ánh sáng những vi phạm an toàn thực phẩm nghiêm trọng.",
    "Investigative reporting _____ serious food safety violations.",
    [
      "uncover",
      "expose"
    ],
    [
      "bring to sun",
      "show to light"
    ],
    "B2+",
    "Cause and effect",
    "Verb Phrase",
    2
  ],
  [
    "col-104",
    "set in motion",
    "khởi động, kích hoạt một tiến trình",
    "to start a process or series of events that continues afterward",
    "The treaty set in motion decades of regional trade cooperation.",
    "Hiệp ước đã khởi động nhiều thập kỷ hợp tác thương mại khu vực.",
    "The treaty _____ decades of regional trade cooperation.",
    [
      "initiate",
      "launch"
    ],
    [
      "put in moving",
      "start in motion"
    ],
    "C1",
    "Cause and effect",
    "Verb Phrase",
    3
  ],
  [
    "col-105",
    "reap the benefits of",
    "gặt hái lợi ích từ",
    "to receive positive rewards as a result of earlier effort or investment",
    "Students who read daily soon reap the benefits of richer vocabulary.",
    "Học sinh đọc sách mỗi ngày sẽ sớm gặt hái lợi ích từ vốn từ phong phú hơn.",
    "Students who read daily soon _____ richer vocabulary.",
    [
      "harvest rewards from",
      "profit from"
    ],
    [
      "collect the benefits from",
      "win benefits of"
    ],
    "B2+",
    "Cause and effect",
    "Verb + Noun",
    2
  ],
  [
    "col-106",
    "suffer the consequences of",
    "gánh chịu hậu quả của",
    "to experience the unpleasant results of a mistake or action",
    "Coastal towns may suffer the consequences of unchecked sand mining.",
    "Các thị trấn ven biển có thể gánh chịu hậu quả của việc khai thác cát bừa bãi.",
    "Coastal towns may _____ unchecked sand mining.",
    [
      "bear the brunt of",
      "pay the price for"
    ],
    [
      "get the consequences of",
      "take the results of"
    ],
    "B2",
    "Cause and effect",
    "Verb + Noun",
    1
  ],
  [
    "col-107",
    "bear the brunt of",
    "hứng chịu phần nặng nề nhất của",
    "to suffer the worst part of an unpleasant force or event",
    "Smallholder farmers often bear the brunt of severe droughts.",
    "Nông dân sản xuất nhỏ thường hứng chịu phần nặng nề nhất của hạn hán khắc nghiệt.",
    "Smallholder farmers often _____ severe droughts.",
    [
      "take the hardest hit from",
      "endure the worst of"
    ],
    [
      "carry the heavy of",
      "hold the brunt of"
    ],
    "C1+",
    "Cause and effect",
    "Verb Phrase",
    5
  ],
  [
    "col-108",
    "spark a heated debate",
    "châm ngòi cho cuộc tranh luận gay gắt",
    "to provoke intense public discussion and disagreement",
    "The proposal to ban smartphones at school sparked a heated debate.",
    "Đề xuất cấm điện thoại thông minh ở trường đã châm ngòi cho cuộc tranh luận gay gắt.",
    "The proposal to ban smartphones at school _____.",
    [
      "ignite controversy",
      "provoke fierce discussion"
    ],
    [
      "fire a hot debate",
      "make a warm debate"
    ],
    "B2+",
    "Cause and effect",
    "Verb + Noun",
    2
  ],
  [
    "col-109",
    "snowball effect",
    "hiệu ứng quả cầu tuyết (càng lúc càng lớn)",
    "a situation that grows rapidly in size or seriousness once started",
    "A small delay at one junction created a snowball effect across the highway.",
    "Một sự chậm trễ nhỏ ở một giao lộ đã tạo ra hiệu ứng quả cầu tuyết trên cả tuyến cao tốc.",
    "A small delay at one junction created a _____ across the highway.",
    [
      "compounding impact",
      "escalating chain"
    ],
    [
      "iceball effect",
      "rolling snow impact"
    ],
    "B2+",
    "Cause and effect",
    "Noun Phrase",
    2
  ],
  [
    "col-110",
    "act as a catalyst for",
    "đóng vai trò chất xúc tác cho",
    "to speed up or trigger significant change or progress",
    "The scholarship festival acted as a catalyst for youth volunteerism.",
    "Ngày hội học bổng đóng vai trò chất xúc tác cho phong trào tình nguyện trẻ.",
    "The scholarship festival _____ youth volunteerism.",
    [
      "accelerate",
      "spur"
    ],
    [
      "work as a catalyst to",
      "do a catalyst for"
    ],
    "C1",
    "Cause and effect",
    "Verb Phrase",
    3
  ],
  [
    "col-111",
    "backfire on",
    "phản tác dụng đối với",
    "to have the opposite and undesirable effect to what was intended",
    "Harsh punishment can backfire on parents trying to build trust.",
    "Hình phạt khắc nghiệt có thể phản tác dụng đối với cha mẹ đang muốn xây dựng lòng tin.",
    "Harsh punishment can _____ parents trying to build trust.",
    [
      "rebound negatively on",
      "boomerang"
    ],
    [
      "fire back to",
      "return bad on"
    ],
    "C1",
    "Cause and effect",
    "Phrasal Verb",
    3
  ],
  [
    "col-112",
    "culminate in",
    "lên đến đỉnh điểm ở, kết thúc bằng",
    "to reach the highest point or final result after a long process",
    "Months of preparation culminated in an impressive science fair.",
    "Nhiều tháng chuẩn bị đã kết thúc bằng một hội chợ khoa học đầy ấn tượng.",
    "Months of preparation _____ an impressive science fair.",
    [
      "climax in",
      "end up in"
    ],
    [
      "finish into",
      "peak to"
    ],
    "C1+",
    "Cause and effect",
    "Verb + Preposition",
    5
  ],
  [
    "col-113",
    "be attributed to",
    "được quy cho là do",
    "to be regarded as caused by a specific factor",
    "The rise in asthma cases is largely attributed to fine dust.",
    "Sự gia tăng các ca hen suyễn phần lớn được quy cho là do bụi mịn.",
    "The rise in asthma cases _____ fine dust.",
    [
      "be ascribed to",
      "be put down to"
    ],
    [
      "be contributed to",
      "be distributed to"
    ],
    "B2+",
    "Cause and effect",
    "Passive Phrase",
    4
  ],
  [
    "col-114",
    "hold the view that",
    "giữ quan điểm rằng",
    "to believe or maintain a particular opinion firmly",
    "Many educators hold the view that arts belong in every curriculum.",
    "Nhiều nhà giáo dục giữ quan điểm rằng nghệ thuật cần có trong mọi chương trình học.",
    "Many educators _____ arts belong in every curriculum.",
    [
      "maintain that",
      "contend that"
    ],
    [
      "keep the view that",
      "catch the opinion that"
    ],
    "B2",
    "Argumentation and opinion",
    "Verb + Noun",
    1
  ],
  [
    "col-115",
    "reach a consensus",
    "đạt được sự đồng thuận",
    "to arrive at general agreement among all members of a group",
    "After three hours of discussion, the panel reached a consensus.",
    "Sau ba giờ thảo luận, hội đồng đã đạt được sự đồng thuận.",
    "After three hours of discussion, the panel _____.",
    [
      "come to an agreement",
      "agree unanimously"
    ],
    [
      "get a consensus",
      "arrive a consensus"
    ],
    "C1",
    "Argumentation and opinion",
    "Verb + Noun",
    3
  ],
  [
    "col-116",
    "voice one's concern",
    "bày tỏ mối quan ngại của mình",
    "to express worry or dissatisfaction openly",
    "Parents voiced their concern over overcrowded classrooms.",
    "Phụ huynh đã bày tỏ mối quan ngại về tình trạng lớp học quá tải.",
    "Parents _____ over overcrowded classrooms.",
    [
      "express apprehension",
      "speak out about worries"
    ],
    [
      "sound one's concern",
      "talk concern"
    ],
    "B2+",
    "Argumentation and opinion",
    "Verb + Noun",
    2
  ],
  [
    "col-117",
    "cast doubt on",
    "làm dấy lên nghi ngờ về",
    "to make people feel uncertain about the truth or value of something",
    "Conflicting witness reports cast doubt on the original timeline.",
    "Các lời khai nhân chứng mâu thuẫn làm dấy lên nghi ngờ về mốc thời gian ban đầu.",
    "Conflicting witness reports _____ the original timeline.",
    [
      "call into question",
      "throw suspicion on"
    ],
    [
      "throw doubt to",
      "drop doubt on"
    ],
    "C1",
    "Argumentation and opinion",
    "Verb + Noun",
    3
  ],
  [
    "col-118",
    "put forward an argument",
    "đưa ra một lập luận",
    "to present a reasoned claim during a debate or essay",
    "She put forward a compelling argument for public bike lanes.",
    "Cô ấy đưa ra một lập luận thuyết phục cho làn đường xe đạp công cộng.",
    "She _____ a compelling _____ for public bike lanes.",
    [
      "advance a thesis",
      "present a case"
    ],
    [
      "give forward an argument",
      "say an argument"
    ],
    "B2+",
    "Argumentation and opinion",
    "Verb Phrase",
    2
  ],
  [
    "col-119",
    "weigh up the pros and cons",
    "cân nhắc mặt lợi và mặt hại",
    "to carefully compare the advantages and disadvantages before deciding",
    "Applicants should weigh up the pros and cons of studying abroad.",
    "Ứng viên nên cân nhắc mặt lợi và mặt hại của việc du học.",
    "Applicants should _____ of studying abroad.",
    [
      "evaluate merits and drawbacks",
      "assess both sides"
    ],
    [
      "measure pros and cons",
      "count up pros and cons"
    ],
    "B2",
    "Argumentation and opinion",
    "Verb Phrase",
    1
  ],
  [
    "col-120",
    "take a firm stance on",
    "giữ lập trường kiên quyết về",
    "to adopt a strong, clear position on a controversial issue",
    "The school board took a firm stance on academic dishonesty.",
    "Ban giám hiệu nhà trường giữ lập trường kiên quyết về gian lận học thuật.",
    "The school board _____ academic dishonesty.",
    [
      "adopt a tough position on",
      "stand firmly on"
    ],
    [
      "make a hard stance on",
      "do a firm stand on"
    ],
    "C1",
    "Argumentation and opinion",
    "Verb + Noun",
    3
  ],
  [
    "col-121",
    "be at odds with",
    "mâu thuẫn, bất đồng với",
    "to be in conflict or disagreement with someone or something",
    "His latest remarks are at odds with the committee's published findings.",
    "Phát biểu mới nhất của ông mâu thuẫn với kết quả đã công bố của ủy ban.",
    "His latest remarks _____ the committee's published findings.",
    [
      "conflict with",
      "clash with"
    ],
    [
      "be in odds with",
      "be on odd with"
    ],
    "C1",
    "Argumentation and opinion",
    "Fixed Expression",
    3
  ],
  [
    "col-122",
    "beg to differ",
    "xin phép không đồng tình (lịch sự)",
    "to politely disagree with someone's statement or opinion",
    "While some say exams stifle creativity, I beg to differ.",
    "Dù một số người nói thi cử kìm hãm sáng tạo, tôi xin phép không đồng tình.",
    "While some say exams stifle creativity, I _____.",
    [
      "politely disagree",
      "hold a contrary view"
    ],
    [
      "ask to differ",
      "pray to disagree"
    ],
    "B2+",
    "Argumentation and opinion",
    "Fixed Expression",
    2
  ],
  [
    "col-123",
    "lend weight to",
    "củng cố thêm sức nặng cho (lập luận)",
    "to provide extra support or credibility to an idea or theory",
    "Longitudinal studies lend weight to the benefits of bilingualism.",
    "Các nghiên cứu dài hạn củng cố thêm sức nặng cho lợi ích của song ngữ.",
    "Longitudinal studies _____ the benefits of bilingualism.",
    [
      "reinforce",
      "bolster"
    ],
    [
      "borrow weight to",
      "give heavy to"
    ],
    "C1+",
    "Argumentation and opinion",
    "Verb Phrase",
    5
  ],
  [
    "col-124",
    "refute an allegation",
    "bác bỏ một cáo buộc",
    "to prove that a formal accusation is false or mistaken",
    "The company released audited accounts to refute the allegation.",
    "Công ty đã công bố báo cáo kiểm toán để bác bỏ cáo buộc.",
    "The company released audited accounts to _____.",
    [
      "disprove a charge",
      "rebut a claim"
    ],
    [
      "refuse an allegation",
      "deny out a claim"
    ],
    "C1+",
    "Argumentation and opinion",
    "Verb + Noun",
    4
  ],
  [
    "col-125",
    "jump to conclusions",
    "vội vàng kết luận",
    "to form an opinion hastily without having all the facts",
    "Readers should verify headlines instead of jumping to conclusions.",
    "Người đọc nên kiểm chứng tiêu đề thay vì vội vàng kết luận.",
    "Readers should verify headlines instead of _____.",
    [
      "make hasty judgments",
      "rush to judgment"
    ],
    [
      "leap to endings",
      "run to conclusions"
    ],
    "B2",
    "Argumentation and opinion",
    "Verb Phrase",
    1
  ],
  [
    "col-126",
    "make a compelling case for",
    "đưa ra lý lẽ thuyết phục cho",
    "to present strong, persuasive evidence supporting a point of view",
    "The report makes a compelling case for expanding early childhood care.",
    "Báo cáo đưa ra lý lẽ thuyết phục cho việc mở rộng chăm sóc giáo dục mầm non.",
    "The report _____ expanding early childhood care.",
    [
      "argue persuasively for",
      "present strong justification"
    ],
    [
      "do a compelling case for",
      "build a winning box"
    ],
    "C1",
    "Argumentation and opinion",
    "Verb + Noun",
    3
  ],
  [
    "col-127",
    "sit on the fence",
    "đứng giữa, không chọn phe nào",
    "to avoid making a clear decision or taking a side in a dispute",
    "On climate policy, leaders can no longer afford to sit on the fence.",
    "Về chính sách khí hậu, các nhà lãnh đạo không thể tiếp tục đứng giữa chần chừ.",
    "On climate policy, leaders can no longer afford to _____.",
    [
      "remain undecided",
      "avoid taking sides"
    ],
    [
      "stand on the wall",
      "stay on the gate"
    ],
    "B2+",
    "Argumentation and opinion",
    "Idiom / Fixed",
    2
  ],
  [
    "col-128",
    "concede a point",
    "thừa nhận một luận điểm (của đối phương)",
    "to admit that a point made by someone else is valid",
    "Even critics had to concede the point that solar costs have plunged.",
    "Ngay cả những người chỉ trích cũng phải thừa nhận rằng chi phí điện mặt trời đã giảm mạnh.",
    "Even critics had to _____ that solar costs have plunged.",
    [
      "acknowledge a point",
      "grant a claim"
    ],
    [
      "give up a dot",
      "accept a mark"
    ],
    "C1",
    "Argumentation and opinion",
    "Verb + Noun",
    3
  ],
  [
    "col-129",
    "draw a distinction between",
    "phân biệt rạch ròi giữa",
    "to identify a clear difference between two similar things",
    "Essays should draw a distinction between correlation and causation.",
    "Bài luận nên phân biệt rạch ròi giữa mối tương quan và quan hệ nhân quả.",
    "Essays should _____ correlation and causation.",
    [
      "differentiate between",
      "distinguish between"
    ],
    [
      "make a distinct between",
      "pull a difference"
    ],
    "C1",
    "Argumentation and opinion",
    "Verb + Noun",
    3
  ],
  [
    "col-130",
    "stand one's ground",
    "giữ vững lập trường",
    "to refuse to retreat or change one's opinion under pressure",
    "During the Q&A session, she stood her ground with calm evidence.",
    "Trong phiên hỏi đáp, cô ấy giữ vững lập trường bằng dẫn chứng điềm tĩnh.",
    "During the Q&A session, she _____ with calm evidence.",
    [
      "hold firm",
      "not back down"
    ],
    [
      "keep one's floor",
      "stay one's earth"
    ],
    "B2+",
    "Argumentation and opinion",
    "Fixed Expression",
    2
  ],
  [
    "col-131",
    "food for thought",
    "điều đáng để suy ngẫm",
    "an idea or fact that deserves serious reflection",
    "The documentary on fast fashion gave students plenty of food for thought.",
    "Bộ phim tài liệu về thời trang nhanh mang đến cho học sinh nhiều điều đáng suy ngẫm.",
    "The documentary on fast fashion gave students plenty of _____.",
    [
      "something to ponder",
      "matter for reflection"
    ],
    [
      "meal for thinking",
      "snack for mind"
    ],
    "B2",
    "Argumentation and opinion",
    "Noun Phrase",
    1
  ],
  [
    "col-132",
    "carbon footprint",
    "dấu chân carbon (lượng khí thải CO2)",
    "the total amount of greenhouse gases generated by actions or products",
    "Switching to trains significantly shrinks a traveler's carbon footprint.",
    "Chuyển sang đi tàu hỏa giúp giảm đáng kể dấu chân carbon của du khách.",
    "Switching to trains significantly shrinks a traveler's _____.",
    [
      "greenhouse emission impact",
      "carbon output"
    ],
    [
      "carbon step",
      "carbon mark"
    ],
    "B2",
    "Environment",
    "Noun + Noun",
    1
  ],
  [
    "col-133",
    "renewable energy sources",
    "các nguồn năng lượng tái tạo",
    "energy obtained from naturally replenished resources like wind or sun",
    "Vietnam is investing heavily in renewable energy sources such as offshore wind.",
    "Việt Nam đang đầu tư mạnh vào các nguồn năng lượng tái tạo như điện gió ngoài khơi.",
    "Vietnam is investing heavily in _____ such as offshore wind.",
    [
      "clean energy",
      "sustainable power"
    ],
    [
      "repeating energy sources",
      "newable energy"
    ],
    "B2",
    "Environment",
    "Adj + Noun",
    1
  ],
  [
    "col-134",
    "irreversible damage",
    "thiệt hại không thể đảo ngược",
    "harm that is permanent and cannot be repaired",
    "Coral bleaching could inflict irreversible damage on marine biodiversity.",
    "Hiện tượng tẩy trắng san hô có thể gây ra thiệt hại không thể đảo ngược cho đa dạng sinh học biển.",
    "Coral bleaching could inflict _____ on marine biodiversity.",
    [
      "permanent harm",
      "irreparable destruction"
    ],
    [
      "unreturnable damage",
      "irrevocable hurt"
    ],
    "C1",
    "Environment",
    "Adj + Noun",
    3
  ],
  [
    "col-135",
    "deplete natural resources",
    "làm cạn kiệt tài nguyên thiên nhiên",
    "to consume natural materials faster than they can be replenished",
    "Overfishing and illegal logging rapidly deplete natural resources.",
    "Đánh bắt quá mức và khai thác gỗ trái phép làm cạn kiệt nhanh chóng tài nguyên thiên nhiên.",
    "Overfishing and illegal logging rapidly _____.",
    [
      "exhaust raw materials",
      "drain ecological reserves"
    ],
    [
      "empty nature resources",
      "finish natural supplies"
    ],
    "B2+",
    "Environment",
    "Verb + Noun",
    2
  ],
  [
    "col-136",
    "preserve biodiversity",
    "bảo tồn đa dạng sinh học",
    "to protect the variety of plant and animal life in habitats",
    "National parks play a vital role in preserving biodiversity.",
    "Các vườn quốc gia đóng vai trò sống còn trong việc bảo tồn đa dạng sinh học.",
    "National parks play a vital role in _____.",
    [
      "safeguard ecosystems",
      "conserve wildlife variety"
    ],
    [
      "save biology",
      "keep biodiversity"
    ],
    "B2+",
    "Environment",
    "Verb + Noun",
    2
  ],
  [
    "col-137",
    "tackle climate change",
    "ứng phó / giải quyết biến đổi khí hậu",
    "to make determined efforts to deal with global warming",
    "Global cooperation is indispensable to tackle climate change effectively.",
    "Hợp tác toàn cầu là không thể thiếu để ứng phó hiệu quả với biến đổi khí hậu.",
    "Global cooperation is indispensable to _____ effectively.",
    [
      "combat global warming",
      "address climate crisis"
    ],
    [
      "solve climate change",
      "fight with climate"
    ],
    "B2",
    "Environment",
    "Verb + Noun",
    1
  ],
  [
    "col-138",
    "biodegradable packaging",
    "bao bì phân hủy sinh học",
    "packaging capable of breaking down naturally without polluting",
    "Supermarkets are replacing foam trays with biodegradable packaging.",
    "Các siêu thị đang thay thế khay xốp bằng bao bì phân hủy sinh học.",
    "Supermarkets are replacing foam trays with _____.",
    [
      "compostable wrapping",
      "eco-degradable materials"
    ],
    [
      "bio-broken packaging",
      "natural melting pack"
    ],
    "B2+",
    "Environment",
    "Adj + Noun",
    2
  ],
  [
    "col-139",
    "ecological balance",
    "cân bằng sinh thái",
    "a stable state in which species and environments coexist harmoniously",
    "Introducing invasive species can severely disrupt the local ecological balance.",
    "Đưa các loài ngoại lai xâm hại vào có thể phá vỡ nghiêm trọng cân bằng sinh thái địa phương.",
    "Introducing invasive species can severely disrupt the local _____.",
    [
      "ecosystem equilibrium",
      "natural harmony"
    ],
    [
      "ecology equal",
      "nature balance"
    ],
    "B2+",
    "Environment",
    "Adj + Noun",
    2
  ],
  [
    "col-140",
    "endangered species",
    "các loài có nguy cơ tuyệt chủng",
    "animals or plants at serious risk of disappearing forever",
    "Strict anti-poaching patrols protect endangered species in Cuc Phuong.",
    "Các đợt tuần tra chống săn trộm nghiêm ngặt bảo vệ các loài có nguy cơ tuyệt chủng ở Cúc Phương.",
    "Strict anti-poaching patrols protect _____ in Cuc Phuong.",
    [
      "threatened wildlife",
      "at-risk fauna"
    ],
    [
      "dangerous species",
      "dying animals"
    ],
    "B2",
    "Environment",
    "Adj + Noun",
    1
  ],
  [
    "col-141",
    "sustainable development",
    "phát triển bền vững",
    "economic progress that meets present needs without harming future generations",
    "Green urban planning is a cornerstone of sustainable development.",
    "Quy hoạch đô thị xanh là nền tảng của phát triển bền vững.",
    "Green urban planning is a cornerstone of _____.",
    [
      "eco-friendly growth",
      "long-term viability"
    ],
    [
      "durable development",
      "lasting progress"
    ],
    "B2",
    "Environment",
    "Adj + Noun",
    1
  ],
  [
    "col-142",
    "toxic waste disposal",
    "xử lý chất thải độc hại",
    "the safe removal and treatment of hazardous industrial refuse",
    "Improper toxic waste disposal contaminates groundwater for decades.",
    "Việc xử lý chất thải độc hại không đúng quy chuẩn làm ô nhiễm nguồn nước ngầm nhiều thập kỷ.",
    "Improper _____ contaminates groundwater for decades.",
    [
      "hazardous refuse treatment",
      "chemical waste management"
    ],
    [
      "poison rubbish throwing",
      "toxic trash clear"
    ],
    "C1",
    "Environment",
    "Noun Phrase",
    3
  ],
  [
    "col-143",
    "extreme weather events",
    "các hiện tượng thời tiết cực đoan",
    "unusually severe storms, floods, heatwaves, or droughts",
    "Climatologists warn that extreme weather events are becoming more frequent.",
    "Các nhà khí hậu học cảnh báo các hiện tượng thời tiết cực đoan đang xảy ra thường xuyên hơn.",
    "Climatologists warn that _____ are becoming more frequent.",
    [
      "severe climatic phenomena",
      "intense weather episodes"
    ],
    [
      "hard weather accidents",
      "strong weather cases"
    ],
    "B2",
    "Environment",
    "Noun Phrase",
    1
  ],
  [
    "col-144",
    "coastal erosion",
    "xói lở bờ biển",
    "the wearing away of coastal land by waves and rising tides",
    "Replanting casuarina trees slows down coastal erosion in Central Vietnam.",
    "Trồng lại rừng phi lao giúp làm chậm quá trình xói lở bờ biển ở miền Trung Việt Nam.",
    "Replanting casuarina trees slows down _____ in Central Vietnam.",
    [
      "shoreline degradation",
      "beach wear"
    ],
    [
      "coast breaking",
      "seaside melting"
    ],
    "C1",
    "Environment",
    "Adj + Noun",
    3
  ],
  [
    "col-145",
    "greenhouse gas emissions",
    "phát thải khí nhà kính",
    "the release of heat-trapping gases into the atmosphere",
    "Transitioning to solar power cuts greenhouse gas emissions substantially.",
    "Chuyển sang điện mặt trời cắt giảm đáng kể lượng phát thải khí nhà kính.",
    "Transitioning to solar power cuts _____ substantially.",
    [
      "carbon releases",
      "heat-trapping exhaust"
    ],
    [
      "greenhouse air outputs",
      "warm gas smoke"
    ],
    "B2",
    "Environment",
    "Noun Phrase",
    1
  ],
  [
    "col-146",
    "habitat destruction",
    "sự phá hủy môi trường sống",
    "the process by which natural habitats are rendered unable to support wildlife",
    "Habitat destruction remains the leading driver of wildlife decline.",
    "Sự phá hủy môi trường sống vẫn là nguyên nhân hàng đầu khiến động vật hoang dã suy giảm.",
    "_____ remains the leading driver of wildlife decline.",
    [
      "loss of natural homes",
      "ecosystem ruin"
    ],
    [
      "living place damage",
      "habitat break"
    ],
    "B2+",
    "Environment",
    "Noun + Noun",
    2
  ],
  [
    "col-147",
    "circular economy",
    "kinh tế tuần hoàn",
    "an economic model focused on reusing, repairing, and recycling materials",
    "A circular economy turns agricultural by-products into clean biofuel.",
    "Kinh tế tuần hoàn biến phụ phẩm nông nghiệp thành nhiên liệu sinh học sạch.",
    "A _____ turns agricultural by-products into clean biofuel.",
    [
      "closed-loop model",
      "zero-waste economy"
    ],
    [
      "round economy",
      "circle market"
    ],
    "C1",
    "Environment",
    "Adj + Noun",
    3
  ],
  [
    "col-148",
    "environmental degradation",
    "suy thoái môi trường",
    "the deterioration of the environment through pollution and resource loss",
    "Community ecotourism helps reverse environmental degradation.",
    "Du lịch sinh thái cộng đồng giúp đảo ngược tình trạng suy thoái môi trường.",
    "Community ecotourism helps reverse _____.",
    [
      "ecological decline",
      "nature deterioration"
    ],
    [
      "environment down-grade",
      "nature fall"
    ],
    "C1",
    "Environment",
    "Adj + Noun",
    3
  ],
  [
    "col-149",
    "carbon neutrality",
    "trung hòa carbon (phát thải ròng bằng 0)",
    "achieving net-zero carbon dioxide emissions by balancing release and removal",
    "Vietnam committed to achieving carbon neutrality by 2050.",
    "Việt Nam đã cam kết đạt mức trung hòa carbon vào năm 2050.",
    "Vietnam committed to achieving _____ by 2050.",
    [
      "net-zero emissions",
      "zero carbon balance"
    ],
    [
      "carbon equality",
      "neutral smoke"
    ],
    "C1+",
    "Environment",
    "Noun Phrase",
    5
  ],
  [
    "col-150",
    "lifelong learning",
    "học tập suốt đời",
    "the ongoing, voluntary pursuit of knowledge throughout life",
    "In a fast-changing job market, lifelong learning is no longer optional.",
    "Trong thị trường lao động biến đổi nhanh, học tập suốt đời không còn là lựa chọn phụ.",
    "In a fast-changing job market, _____ is no longer optional.",
    [
      "continuous education",
      "ongoing self-improvement"
    ],
    [
      "all-life study",
      "forever learning"
    ],
    "B2",
    "Education",
    "Adj + Noun",
    1
  ],
  [
    "col-151",
    "rote learning",
    "học vẹt, học thuộc lòng máy móc",
    "memorizing facts through repetition without deep understanding",
    "Modern exams are shifting away from rote learning toward problem-solving.",
    "Các kỳ thi hiện đại đang chuyển dịch từ học vẹt sang giải quyết vấn đề.",
    "Modern exams are shifting away from _____ toward problem-solving.",
    [
      "mechanical memorization",
      "cramming by heart"
    ],
    [
      "parrot learning",
      "repeat study"
    ],
    "B2+",
    "Education",
    "Noun Phrase",
    2
  ],
  [
    "col-152",
    "vocational training",
    "đào tạo nghề",
    "practical instruction that prepares learners for specific trades or crafts",
    "High-quality vocational training opens lucrative paths for non-university graduates.",
    "Đào tạo nghề chất lượng cao mở ra con đường thu nhập tốt cho học sinh không học đại học.",
    "High-quality _____ opens lucrative paths for non-university graduates.",
    [
      "technical schooling",
      "career apprenticeship"
    ],
    [
      "job training",
      "profession study"
    ],
    "B2",
    "Education",
    "Adj + Noun",
    1
  ],
  [
    "col-153",
    "extracurricular activities",
    "các hoạt động ngoại khóa",
    "clubs, sports, or volunteer work done outside regular school lessons",
    "Extracurricular activities nurture teamwork and leadership beyond textbooks.",
    "Các hoạt động ngoại khóa nuôi dưỡng tinh thần đồng đội và khả năng lãnh đạo ngoài sách giáo khoa.",
    "_____ nurture teamwork and leadership beyond textbooks.",
    [
      "after-school clubs",
      "co-curricular pursuits"
    ],
    [
      "outside-class works",
      "extra lesson games"
    ],
    "B2",
    "Education",
    "Adj + Noun",
    1
  ],
  [
    "col-154",
    "academic achievement",
    "thành tích học tập",
    "measurable success in educational studies and examinations",
    "Consistent sleep habits correlate closely with higher academic achievement.",
    "Thói quen ngủ đều đặn có mối tương quan chặt chẽ với thành tích học tập cao hơn.",
    "Consistent sleep habits correlate closely with higher _____.",
    [
      "scholastic attainment",
      "educational excellence"
    ],
    [
      "study winning",
      "school success"
    ],
    "B2",
    "Education",
    "Adj + Noun",
    1
  ],
  [
    "col-155",
    "acquire practical skills",
    "tiếp thu kỹ năng thực tiễn",
    "to gain hands-on abilities useful in real-world situations",
    "Project-based courses help learners acquire practical skills early.",
    "Các khóa học theo dự án giúp người học tiếp thu kỹ năng thực tiễn từ sớm.",
    "Project-based courses help learners _____ early.",
    [
      "develop hands-on competencies",
      "gain applied abilities"
    ],
    [
      "receive real skills",
      "buy practical skills"
    ],
    "B2",
    "Education",
    "Verb + Noun",
    1
  ],
  [
    "col-156",
    "tuition fees",
    "học phí",
    "money charged by schools or universities for instruction",
    "Merit scholarships cover full tuition fees for outstanding freshmen.",
    "Học bổng khuyến khích tài năng chi trả toàn bộ học phí cho tân sinh viên xuất sắc.",
    "Merit scholarships cover full _____ for outstanding freshmen.",
    [
      "schooling charges",
      "enrollment costs"
    ],
    [
      "study money",
      "learning fares"
    ],
    "B2",
    "Education",
    "Noun + Noun",
    1
  ],
  [
    "col-157",
    "drop out of school",
    "bỏ học giữa chừng",
    "to leave school or university before completing a course",
    "Financial aid prevents disadvantaged teenagers from dropping out of school.",
    "Hỗ trợ tài chính ngăn thanh thiếu niên có hoàn cảnh khó khăn phải bỏ học giữa chừng.",
    "Financial aid prevents disadvantaged teenagers from _____.",
    [
      "leave education prematurely",
      "quit schooling"
    ],
    [
      "fall out of school",
      "jump out of school"
    ],
    "B2",
    "Education",
    "Phrasal Verb",
    1
  ],
  [
    "col-158",
    "broaden one's horizons",
    "mở mang tầm nhìn / kiến thức",
    "to expand one's range of knowledge, experience, and perspectives",
    "Cultural exchange programs broaden students' horizons immeasurably.",
    "Các chương trình giao lưu văn hóa mở mang tầm nhìn của học sinh vô cùng lớn.",
    "Cultural exchange programs _____ immeasurably.",
    [
      "expand one's worldview",
      "widen perspectives"
    ],
    [
      "open one's sky",
      "enlarge one's horizon"
    ],
    "B2+",
    "Education",
    "Verb + Noun",
    2
  ],
  [
    "col-159",
    "meet entry requirements",
    "đáp ứng điều kiện đầu vào",
    "to satisfy the academic grades or criteria needed for admission",
    "Candidates must meet entry requirements in both math and English.",
    "Thí sinh phải đáp ứng điều kiện đầu vào ở cả môn Toán và tiếng Anh.",
    "Candidates must _____ in both math and English.",
    [
      "satisfy admission criteria",
      "qualify for enrollment"
    ],
    [
      "reach entering rules",
      "pass gate needs"
    ],
    "B2+",
    "Education",
    "Verb + Noun",
    2
  ],
  [
    "col-160",
    "holistic education",
    "giáo dục toàn diện",
    "an approach that develops intellectual, emotional, social, and physical growth",
    "Holistic education values emotional resilience alongside exam grades.",
    "Giáo dục toàn diện coi trọng sức bền cảm xúc song hành cùng điểm số thi cử.",
    "_____ values emotional resilience alongside exam grades.",
    [
      "well-rounded schooling",
      "comprehensive development"
    ],
    [
      "whole-body study",
      "full-circle education"
    ],
    "C1",
    "Education",
    "Adj + Noun",
    3
  ],
  [
    "col-161",
    "pedagogical approach",
    "phương pháp sư phạm",
    "the method and practice of teaching a subject",
    "Flipped classrooms represent an interactive pedagogical approach.",
    "Lớp học đảo ngược đại diện cho một phương pháp sư phạm tương tác.",
    "Flipped classrooms represent an interactive _____.",
    [
      "teaching methodology",
      "instructional style"
    ],
    [
      "teacher style",
      "educate method"
    ],
    "C1+",
    "Education",
    "Adj + Noun",
    5
  ],
  [
    "col-162",
    "pass with flying colors",
    "vượt qua kỳ thi một cách xuất sắc",
    "to succeed in an examination with remarkably high marks",
    "After months of disciplined practice, Linh passed the exam with flying colors.",
    "Sau nhiều tháng ôn luyện kỷ luật, Linh đã vượt qua kỳ thi một cách xuất sắc.",
    "After months of disciplined practice, Linh _____.",
    [
      "excel effortlessly",
      "ace with distinction"
    ],
    [
      "pass with bright colors",
      "win with high flags"
    ],
    "B2+",
    "Education",
    "Idiom / Fixed",
    2
  ],
  [
    "col-163",
    "curriculum reform",
    "cải cách chương trình giảng dạy",
    "systematic revision of the subjects and content taught in schools",
    "The recent curriculum reform emphasizes competency over memorization.",
    "Đợt cải cách chương trình giảng dạy gần đây nhấn mạnh năng lực thay vì học thuộc.",
    "The recent _____ emphasizes competency over memorization.",
    [
      "syllabus overhaul",
      "educational restructuring"
    ],
    [
      "lesson change",
      "textbook reform"
    ],
    "C1",
    "Education",
    "Noun + Noun",
    3
  ],
  [
    "col-164",
    "peer pressure",
    "áp lực đồng trang lứa",
    "social influence from people of the same age group",
    "Healthy mentorship helps students resist negative peer pressure.",
    "Sự định hướng lành mạnh giúp học sinh chống lại áp lực đồng trang lứa tiêu cực.",
    "Healthy mentorship helps students resist negative _____.",
    [
      "social conformity stress",
      "group influence"
    ],
    [
      "friend stress",
      "classmate force"
    ],
    "B2",
    "Education",
    "Noun + Noun",
    1
  ],
  [
    "col-165",
    "educational attainment",
    "trình độ học vấn đạt được",
    "the highest level of schooling a person has successfully completed",
    "Higher educational attainment is strongly linked to long-term income stability.",
    "Trình độ học vấn cao hơn gắn bó chặt chẽ với sự ổn định thu nhập dài hạn.",
    "Higher _____ is strongly linked to long-term income stability.",
    [
      "academic qualification",
      "schooling level"
    ],
    [
      "education getting",
      "study achievement level"
    ],
    "C1",
    "Education",
    "Adj + Noun",
    3
  ],
  [
    "col-166",
    "burn the midnight oil",
    "thức khuya học tập / làm việc chăm chỉ",
    "to study or work very late into the night",
    "Try to review steadily instead of burning the midnight oil before exams.",
    "Hãy cố gắng ôn tập đều đặn thay vì thức trắng đêm sát ngày thi.",
    "Try to review steadily instead of _____ before exams.",
    [
      "stay up late studying",
      "pull an all-nighter"
    ],
    [
      "burn night lamp",
      "light midnight oil"
    ],
    "B2+",
    "Education",
    "Idiom / Fixed",
    2
  ],
  [
    "col-167",
    "bridge the digital divide",
    "thu hẹp khoảng cách số",
    "to close the gap between those who have digital access and those who do not",
    "Donated tablets help bridge the digital divide in mountainous schools.",
    "Những chiếc máy tính bảng được trao tặng giúp thu hẹp khoảng cách số ở trường vùng cao.",
    "Donated tablets help _____ in mountainous schools.",
    [
      "equalize tech access",
      "narrow online disparity"
    ],
    [
      "cross the digital gap",
      "join tech split"
    ],
    "C1",
    "Education",
    "Verb + Noun",
    3
  ],
  [
    "col-168",
    "intellectual curiosity",
    "sự ham hiểu biết, trí tò mò học thuật",
    "a strong desire to explore ideas, ask questions, and learn deeply",
    "Great teachers spark intellectual curiosity that lasts beyond graduation.",
    "Những người thầy giỏi khơi dậy trí tò mò học thuật kéo dài cả sau khi tốt nghiệp.",
    "Great teachers spark _____ that lasts beyond graduation.",
    [
      "thirst for knowledge",
      "inquisitive mindset"
    ],
    [
      "brain curiosity",
      "smart wonder"
    ],
    "C1",
    "Education",
    "Adj + Noun",
    3
  ],
  [
    "col-169",
    "cutting-edge technology",
    "công nghệ tiên tiến bậc nhất",
    "the most modern and advanced technological developments",
    "Hospitals are adopting cutting-edge technology for non-invasive surgery.",
    "Các bệnh viện đang áp dụng công nghệ tiên tiến bậc nhất cho phẫu thuật không xâm lấn.",
    "Hospitals are adopting _____ for non-invasive surgery.",
    [
      "state-of-the-art tech",
      "pioneering innovation"
    ],
    [
      "sharp-edge technology",
      "top-cut tech"
    ],
    "B2+",
    "Technology",
    "Adj + Noun",
    2
  ],
  [
    "col-170",
    "artificial intelligence",
    "trí tuệ nhân tạo",
    "computer systems able to perform tasks requiring human intelligence",
    "Artificial intelligence can personalize vocabulary drills for each learner.",
    "Trí tuệ nhân tạo có thể cá nhân hóa bài tập từ vựng cho từng người học.",
    "_____ can personalize vocabulary drills for each learner.",
    [
      "machine intelligence",
      "AI systems"
    ],
    [
      "fake intelligence",
      "man-made smart"
    ],
    "B2",
    "Technology",
    "Adj + Noun",
    1
  ],
  [
    "col-171",
    "data privacy breach",
    "vi phạm bảo mật dữ liệu",
    "an incident where confidential digital information is accessed unlawfully",
    "A major data privacy breach can erode customer trust overnight.",
    "Một vụ vi phạm bảo mật dữ liệu lớn có thể làm xói mòn niềm tin khách hàng chỉ sau một đêm.",
    "A major _____ can erode customer trust overnight.",
    [
      "information leak",
      "cybersecurity violation"
    ],
    [
      "data secret break",
      "privacy crack"
    ],
    "C1",
    "Technology",
    "Noun Phrase",
    3
  ],
  [
    "col-172",
    "digital literacy",
    "năng lực số, kỹ năng sử dụng công nghệ số",
    "the ability to find, evaluate, and communicate information using digital platforms",
    "Digital literacy enables teens to distinguish credible news from hoaxes.",
    "Năng lực số giúp thanh thiếu niên phân biệt tin tức đáng tin cậy với tin giả.",
    "_____ enables teens to distinguish credible news from hoaxes.",
    [
      "tech competence",
      "online fluency"
    ],
    [
      "computer reading",
      "digital writing"
    ],
    "B2+",
    "Technology",
    "Adj + Noun",
    2
  ],
  [
    "col-173",
    "become obsolete",
    "trở nên lỗi thời",
    "to fall out of use because something newer and better exists",
    "Floppy disks quickly became obsolete once cloud storage arrived.",
    "Đĩa mềm nhanh chóng trở nên lỗi thời khi lưu trữ đám mây xuất hiện.",
    "Floppy disks quickly _____ once cloud storage arrived.",
    [
      "grow outdated",
      "fall into disuse"
    ],
    [
      "become ancient",
      "turn expired"
    ],
    "C1",
    "Technology",
    "Verb + Adj",
    3
  ],
  [
    "col-174",
    "streamline operations",
    "tinh gọn, tối ưu hóa quy trình vận hành",
    "to make a system or process simpler, faster, and more efficient",
    "Automated scheduling software helped the clinic streamline operations.",
    "Phần mềm đặt lịch tự động giúp phòng khám tối ưu hóa quy trình vận hành.",
    "Automated scheduling software helped the clinic _____.",
    [
      "optimize workflows",
      "simplify processes"
    ],
    [
      "straighten operations",
      "line up works"
    ],
    "C1",
    "Technology",
    "Verb + Noun",
    3
  ],
  [
    "col-175",
    "cybersecurity threat",
    "mối đe dọa an ninh mạng",
    "a potential malicious attack targeting digital networks or devices",
    "Phishing emails remain the most common cybersecurity threat for students.",
    "Email lừa đảo vẫn là mối đe dọa an ninh mạng phổ biến nhất đối với học sinh.",
    "Phishing emails remain the most common _____ for students.",
    [
      "online security risk",
      "digital attack vector"
    ],
    [
      "internet danger",
      "cyber harm"
    ],
    "B2+",
    "Technology",
    "Noun Phrase",
    2
  ],
  [
    "col-176",
    "breakthrough innovation",
    "đột phá sáng tạo",
    "a sudden, major technological discovery that transforms an industry",
    "Solid-state batteries could be a breakthrough innovation for electric cars.",
    "Pin thể rắn có thể là một đột phá sáng tạo cho xe điện.",
    "Solid-state batteries could be a _____ for electric cars.",
    [
      "game-changing invention",
      "landmark discovery"
    ],
    [
      "breaking innovation",
      "open-through invention"
    ],
    "C1",
    "Technology",
    "Adj + Noun",
    3
  ],
  [
    "col-177",
    "information overload",
    "quá tải thông tin",
    "exposure to too much information to process or evaluate effectively",
    "Constant social media alerts often lead to mental fatigue and information overload.",
    "Thông báo mạng xã hội liên tục thường dẫn đến mệt mỏi tinh thần và quá tải thông tin.",
    "Constant social media alerts often lead to mental fatigue and _____.",
    [
      "data saturation",
      "excessive input"
    ],
    [
      "news overflow",
      "info too much"
    ],
    "B2",
    "Technology",
    "Noun + Noun",
    1
  ],
  [
    "col-178",
    "tech-savvy generation",
    "thế hệ am hiểu công nghệ",
    "young people who are naturally skilled with modern digital tools",
    "The tech-savvy generation adapts effortlessly to collaborative cloud apps.",
    "Thế hệ am hiểu công nghệ thích nghi dễ dàng với các ứng dụng đám mây cộng tác.",
    "The _____ adapts effortlessly to collaborative cloud apps.",
    [
      "digitally native youth",
      "technology-literate cohort"
    ],
    [
      "tech-smart people",
      "device-clever youth"
    ],
    "B2+",
    "Technology",
    "Adj + Noun",
    2
  ],
  [
    "col-179",
    "automate repetitive tasks",
    "tự động hóa các tác vụ lặp đi lặp lại",
    "to use machines or software to perform routine jobs automatically",
    "Software bots automate repetitive tasks so employees can focus on creativity.",
    "Phần mềm tự động hóa các tác vụ lặp đi lặp lại để nhân viên tập trung vào sáng tạo.",
    "Software bots _____ so employees can focus on creativity.",
    [
      "mechanize routine work",
      "delegate mundane chores"
    ],
    [
      "auto-do repeated jobs",
      "machine same tasks"
    ],
    "B2+",
    "Technology",
    "Verb + Noun",
    2
  ],
  [
    "col-180",
    "spread misinformation",
    "lan truyền thông tin sai lệch",
    "to share false or inaccurate information widely, often online",
    "Unverified reposts can spread misinformation during public health alerts.",
    "Việc chia sẻ lại chưa kiểm chứng có thể lan truyền thông tin sai lệch trong cảnh báo y tế.",
    "Unverified reposts can _____ during public health alerts.",
    [
      "circulate falsehoods",
      "propagate fake news"
    ],
    [
      "distribute wrong news",
      "expand fake facts"
    ],
    "B2+",
    "Technology",
    "Verb + Noun",
    2
  ],
  [
    "col-181",
    "algorithmic bias",
    "thiên kiến thuật toán",
    "systematic unfairness produced by flawed training data in software",
    "Engineers audit hiring models carefully to eliminate algorithmic bias.",
    "Các kỹ sư kiểm tra kỹ mô hình tuyển dụng để loại bỏ thiên kiến thuật toán.",
    "Engineers audit hiring models carefully to eliminate _____.",
    [
      "automated prejudice",
      "skewed AI output"
    ],
    [
      "code unfairness",
      "math bias"
    ],
    "C1+",
    "Technology",
    "Adj + Noun",
    5
  ],
  [
    "col-182",
    "user-friendly interface",
    "giao diện thân thiện với người dùng",
    "software design that is intuitive and easy to navigate",
    "A user-friendly interface lowers barriers for elderly citizens using e-government.",
    "Giao diện thân thiện với người dùng giúp người cao tuổi dễ tiếp cận dịch vụ công trực tuyến hơn.",
    "A _____ lowers barriers for elderly citizens using e-government.",
    [
      "intuitive layout",
      "accessible design"
    ],
    [
      "easy-use screen",
      "kind-user face"
    ],
    "B2",
    "Technology",
    "Adj + Noun",
    1
  ],
  [
    "col-183",
    "harness the power of",
    "khai thác sức mạnh của",
    "to control and use a powerful resource effectively for a good purpose",
    "Educators are learning to harness the power of interactive simulations.",
    "Các nhà giáo dục đang học cách khai thác sức mạnh của mô phỏng tương tác.",
    "Educators are learning to _____ interactive simulations.",
    [
      "leverage",
      "tap into"
    ],
    [
      "catch the strength of",
      "drive the power of"
    ],
    "C1",
    "Technology",
    "Verb Phrase",
    3
  ],
  [
    "col-184",
    "screen addiction",
    "nghiện màn hình / thiết bị điện tử",
    "compulsive and excessive use of smartphones, tablets, or computers",
    "Setting device-free dinner hours helps curb screen addiction at home.",
    "Quy định giờ ăn tối không thiết bị điện tử giúp kiềm chế chứng nghiện màn hình tại nhà.",
    "Setting device-free dinner hours helps curb _____ at home.",
    [
      "digital dependency",
      "compulsive device use"
    ],
    [
      "monitor habit",
      "phone illness"
    ],
    "B2",
    "Technology",
    "Noun + Noun",
    1
  ],
  [
    "col-185",
    "virtual reality",
    "thực tế ảo",
    "computer-generated three-dimensional environments users can interact with",
    "Virtual reality lets history students walk through ancient imperial citadels.",
    "Thực tế ảo cho phép học sinh môn Lịch sử bước đi trong các hoàng thành cổ đại.",
    "_____ lets history students walk through ancient imperial citadels.",
    [
      "simulated 3D world",
      "VR environment"
    ],
    [
      "fake reality",
      "unreal world"
    ],
    "B2",
    "Technology",
    "Adj + Noun",
    1
  ],
  [
    "col-186",
    "ethical implications",
    "những hệ lụy về mặt đạo đức",
    "the moral consequences and responsibilities arising from an action or tech",
    "Lawmakers are debating the ethical implications of autonomous vehicles.",
    "Các nhà lập pháp đang tranh luận về những hệ lụy đạo đức của xe tự hành.",
    "Lawmakers are debating the _____ of autonomous vehicles.",
    [
      "moral ramifications",
      "ethical consequences"
    ],
    [
      "moral meanings",
      "ethic results"
    ],
    "C1",
    "Technology",
    "Adj + Noun",
    3
  ],
  [
    "col-187",
    "social cohesion",
    "sự gắn kết xã hội",
    "the strength of relationships and sense of solidarity among community members",
    "Neighborhood libraries strengthen social cohesion across generations.",
    "Các thư viện khu dân cư củng cố sự gắn kết xã hội giữa các thế hệ.",
    "Neighborhood libraries strengthen _____ across generations.",
    [
      "community solidarity",
      "civic unity"
    ],
    [
      "society glue",
      "social stick"
    ],
    "C1",
    "Society",
    "Adj + Noun",
    3
  ],
  [
    "col-188",
    "generation gap",
    "khoảng cách thế hệ",
    "differences in values and attitudes between older and younger people",
    "Open family conversations gradually narrow the generation gap.",
    "Những cuộc trò chuyện cởi mở trong gia đình dần thu hẹp khoảng cách thế hệ.",
    "Open family conversations gradually narrow the _____.",
    [
      "intergenerational divide",
      "age-group rift"
    ],
    [
      "age hole",
      "generation distance"
    ],
    "B2",
    "Society",
    "Noun + Noun",
    1
  ],
  [
    "col-189",
    "cultural heritage",
    "di sản văn hóa",
    "traditions, monuments, and arts passed down from previous generations",
    "Hoi An's ancient lantern streets are a treasured cultural heritage.",
    "Những con phố đèn lồng cổ ở Hội An là một di sản văn hóa quý giá.",
    "Hoi An's ancient lantern streets are a treasured _____.",
    [
      "ancestral legacy",
      "historical patrimony"
    ],
    [
      "culture inheritance",
      "tradition property"
    ],
    "B2",
    "Society",
    "Adj + Noun",
    1
  ],
  [
    "col-190",
    "gender equality",
    "bình đẳng giới",
    "equal rights, opportunities, and treatment regardless of gender",
    "Promoting women in STEM accelerates progress toward gender equality.",
    "Thúc đẩy phụ nữ trong lĩnh vực STEM đẩy nhanh tiến trình hướng tới bình đẳng giới.",
    "Promoting women in STEM accelerates progress toward _____.",
    [
      "gender parity",
      "equal opportunity"
    ],
    [
      "sex sameness",
      "gender balance level"
    ],
    "B2",
    "Society",
    "Noun + Noun",
    1
  ],
  [
    "col-191",
    "aging population",
    "dân số già hóa",
    "a demographic shift toward a higher proportion of elderly citizens",
    "Healthcare planners are preparing for Vietnam's rapidly aging population.",
    "Các nhà hoạch định y tế đang chuẩn bị cho tốc độ già hóa dân số nhanh ở Việt Nam.",
    "Healthcare planners are preparing for Vietnam's rapidly _____.",
    [
      "graying demographics",
      "older citizenry"
    ],
    [
      "old people growing",
      "aged citizen"
    ],
    "B2+",
    "Society",
    "Adj + Noun",
    2
  ],
  [
    "col-192",
    "social mobility",
    "dịch chuyển xã hội (cơ hội vươn lên)",
    "the ability of individuals to move up or down the socioeconomic ladder",
    "Accessible public universities are a powerful engine of social mobility.",
    "Các trường đại học công lập dễ tiếp cận là động lực mạnh mẽ cho dịch chuyển xã hội.",
    "Accessible public universities are a powerful engine of _____.",
    [
      "upward advancement",
      "socioeconomic progress"
    ],
    [
      "society moving",
      "class transport"
    ],
    "C1",
    "Society",
    "Adj + Noun",
    3
  ],
  [
    "col-193",
    "marginalized communities",
    "các cộng đồng yếu thế / bị gạt ra bên lề",
    "groups excluded from mainstream social, economic, or educational opportunities",
    "Mobile clinics deliver vaccines to marginalized communities in remote areas.",
    "Các phòng khám lưu động đưa vắc-xin đến các cộng đồng yếu thế ở vùng sâu vùng xa.",
    "Mobile clinics deliver vaccines to _____ in remote areas.",
    [
      "underserved groups",
      "disadvantaged populations"
    ],
    [
      "side communities",
      "edge people"
    ],
    "C1",
    "Society",
    "Adj + Noun",
    3
  ],
  [
    "col-194",
    "civic engagement",
    "sự tham gia các hoạt động cộng đồng / công dân",
    "active participation in community life and public affairs",
    "Youth clean-up drives inspire lasting civic engagement.",
    "Các chiến dịch dọn sạch môi trường của thanh niên truyền cảm hứng cho sự tham gia cộng đồng bền vững.",
    "Youth clean-up drives inspire lasting _____.",
    [
      "community participation",
      "public involvement"
    ],
    [
      "citizen joining",
      "city activity"
    ],
    "C1",
    "Society",
    "Adj + Noun",
    3
  ],
  [
    "col-195",
    "wealth disparity",
    "chênh lệch giàu nghèo",
    "a wide and unequal gap in income and assets between groups",
    "Progressive taxation aims to reduce extreme wealth disparity.",
    "Thuế lũy tiến nhằm giảm thiểu tình trạng chênh lệch giàu nghèo cực đoan.",
    "Progressive taxation aims to reduce extreme _____.",
    [
      "income inequality",
      "economic divide"
    ],
    [
      "rich-poor difference",
      "money gap"
    ],
    "C1",
    "Society",
    "Noun + Noun",
    3
  ],
  [
    "col-196",
    "cultural assimilation",
    "sự đồng hóa văn hóa",
    "the process by which a minority group adopts the customs of a dominant culture",
    "Preserving mother tongues helps resist total cultural assimilation.",
    "Gìn giữ tiếng mẹ đẻ giúp chống lại sự đồng hóa văn hóa hoàn toàn.",
    "Preserving mother tongues helps resist total _____.",
    [
      "cultural absorption",
      "loss of distinct identity"
    ],
    [
      "culture mixing",
      "tradition copying"
    ],
    "C1+",
    "Society",
    "Adj + Noun",
    5
  ],
  [
    "col-197",
    "urban sprawl",
    "đô thị hóa lan tràn thiếu quy hoạch",
    "the uncontrolled expansion of cities into surrounding rural land",
    "Compact transit-oriented districts help curb urban sprawl.",
    "Các khu đô thị nén gắn với giao thông công cộng giúp kiềm chế tình trạng đô thị hóa lan tràn.",
    "Compact transit-oriented districts help curb _____.",
    [
      "unchecked city expansion",
      "suburban spread"
    ],
    [
      "city stretch",
      "urban wide"
    ],
    "C1",
    "Society",
    "Adj + Noun",
    3
  ],
  [
    "col-198",
    "nuclear family",
    "gia đình hạt nhân (cha mẹ và con cái)",
    "a family unit consisting solely of parents and their children",
    "Rapid urbanization has made the nuclear family more common in big cities.",
    "Đô thị hóa nhanh khiến mô hình gia đình hạt nhân phổ biến hơn ở các thành phố lớn.",
    "Rapid urbanization has made the _____ more common in big cities.",
    [
      "two-generation household",
      "immediate family"
    ],
    [
      "atom family",
      "small core family"
    ],
    "B2",
    "Society",
    "Adj + Noun",
    1
  ],
  [
    "col-199",
    "break down stereotypes",
    "phá vỡ các định kiến khuôn mẫu",
    "to challenge and eliminate oversimplified generalizations about groups",
    "Inclusive storytelling helps break down stereotypes in mainstream media.",
    "Cách kể chuyện đa dạng giúp phá vỡ các định kiến khuôn mẫu trên truyền thông đại chúng.",
    "Inclusive storytelling helps _____ in mainstream media.",
    [
      "dismantle prejudices",
      "challenge clichés"
    ],
    [
      "destroy types",
      "cut down fixed ideas"
    ],
    "B2+",
    "Society",
    "Verb + Noun",
    2
  ],
  [
    "col-200",
    "grassroots movement",
    "phong trào quần chúng tự phát từ cơ sở",
    "a collective campaign organized by ordinary local citizens",
    "A grassroots movement persuaded the town to turn an empty lot into a park.",
    "Một phong trào cộng đồng từ cơ sở đã thuyết phục thị trấn biến khu đất trống thành công viên.",
    "A _____ persuaded the town to turn an empty lot into a park.",
    [
      "community-led initiative",
      "bottom-up campaign"
    ],
    [
      "local grass action",
      "ground-root group"
    ],
    "C1",
    "Society",
    "Noun Phrase",
    3
  ],
  [
    "col-201",
    "sense of belonging",
    "cảm giác thuộc về (một cộng đồng)",
    "a feeling of being accepted, valued, and connected within a group",
    "School clubs foster a strong sense of belonging among transfer students.",
    "Các câu lạc bộ trường học nuôi dưỡng cảm giác thuộc về mạnh mẽ ở học sinh chuyển trường.",
    "School clubs foster a strong _____ among transfer students.",
    [
      "feeling of inclusion",
      "community connection"
    ],
    [
      "sense of owning",
      "feeling of staying"
    ],
    "B2",
    "Society",
    "Noun Phrase",
    1
  ],
  [
    "col-202",
    "volunteer work",
    "công việc tình nguyện",
    "unpaid service done willingly to help others or society",
    "Summer volunteer work builds empathy and practical organizational skills.",
    "Công việc tình nguyện mùa hè rèn luyện sự đồng cảm và kỹ năng tổ chức thực tế.",
    "Summer _____ builds empathy and practical organizational skills.",
    [
      "community service",
      "unpaid civic aid"
    ],
    [
      "voluntary job",
      "free working"
    ],
    "B2",
    "Society",
    "Noun + Noun",
    1
  ],
  [
    "col-203",
    "public outcry",
    "làn sóng phản đối dữ dội từ dư luận",
    "a strong expression of anger and protest from the general public",
    "Plans to cut down century-old trees triggered an immediate public outcry.",
    "Kế hoạch chặt hạ hàng cây trăm tuổi đã châm ngòi cho làn sóng phản đối dữ dội từ dư luận.",
    "Plans to cut down century-old trees triggered an immediate _____.",
    [
      "widespread protest",
      "popular uproar"
    ],
    [
      "people shouting",
      "public loud cry"
    ],
    "C1",
    "Society",
    "Adj + Noun",
    3
  ],
  [
    "col-204",
    "social safety net",
    "mạng lưới an sinh xã hội",
    "government programs supporting citizens facing poverty, illness, or job loss",
    "Unemployment insurance forms a crucial part of the social safety net.",
    "Bảo hiểm thất nghiệp tạo thành phần thiết yếu của mạng lưới an sinh xã hội.",
    "Unemployment insurance forms a crucial part of the _____.",
    [
      "welfare cushion",
      "public protection system"
    ],
    [
      "society safe web",
      "social secure net"
    ],
    "C1",
    "Society",
    "Noun Phrase",
    3
  ],
  [
    "col-205",
    "foster mutual respect",
    "nuôi dưỡng sự tôn trọng lẫn nhau",
    "to actively encourage reciprocal appreciation between different people",
    "Cross-cultural classrooms foster mutual respect from an early age.",
    "Các lớp học đa văn hóa nuôi dưỡng sự tôn trọng lẫn nhau ngay từ nhỏ.",
    "Cross-cultural classrooms _____ from an early age.",
    [
      "cultivate reciprocal regard",
      "promote understanding"
    ],
    [
      "grow each-other respect",
      "feed same respect"
    ],
    "B2+",
    "Society",
    "Verb + Noun",
    2
  ],
  [
    "col-206",
    "sedentary lifestyle",
    "lối sống ít vận động",
    "a way of living involving prolonged sitting and minimal physical activity",
    "A sedentary lifestyle significantly raises the risk of cardiovascular disease.",
    "Lối sống ít vận động làm tăng đáng kể nguy cơ mắc bệnh tim mạch.",
    "A _____ significantly raises the risk of cardiovascular disease.",
    [
      "inactive routine",
      "desk-bound living"
    ],
    [
      "sitting lifestyle",
      "lazy life style"
    ],
    "B2+",
    "Health",
    "Adj + Noun",
    2
  ],
  [
    "col-207",
    "mental well-being",
    "sức khỏe tinh thần",
    "a state of emotional, psychological, and social wellness",
    "Regular outdoor walks are proven to boost teenagers' mental well-being.",
    "Đi bộ ngoài trời thường xuyên được chứng minh giúp cải thiện sức khỏe tinh thần của thanh thiếu niên.",
    "Regular outdoor walks are proven to boost teenagers' _____.",
    [
      "psychological health",
      "emotional wellness"
    ],
    [
      "mind good-being",
      "mental wealth"
    ],
    "B2",
    "Health",
    "Adj + Noun",
    1
  ],
  [
    "col-208",
    "balanced diet",
    "chế độ ăn cân bằng",
    "eating appropriate proportions of nutrients to stay healthy",
    "A balanced diet rich in leafy greens supports sustained concentration.",
    "Chế độ ăn cân bằng giàu rau xanh giúp duy trì khả năng tập trung bền bỉ.",
    "A _____ rich in leafy greens supports sustained concentration.",
    [
      "nutritious regimen",
      "wholesome eating"
    ],
    [
      "equal diet",
      "fair meal"
    ],
    "B2",
    "Health",
    "Adj + Noun",
    1
  ],
  [
    "col-209",
    "sleep deprivation",
    "tình trạng thiếu ngủ kéo dài",
    "the condition of not getting enough restorative sleep",
    "Chronic sleep deprivation impairs memory consolidation and reaction speed.",
    "Tình trạng thiếu ngủ kéo dài làm suy giảm khả năng củng cố trí nhớ và tốc độ phản xạ.",
    "Chronic _____ impairs memory consolidation and reaction speed.",
    [
      "lack of sleep",
      "chronic sleeplessness"
    ],
    [
      "sleep lossage",
      "sleep stealing"
    ],
    "B2+",
    "Health",
    "Noun + Noun",
    2
  ],
  [
    "col-210",
    "preventive healthcare",
    "y tế dự phòng",
    "medical measures taken to stop diseases before they develop",
    "Investing in preventive healthcare lowers long-term hospital overcrowding.",
    "Đầu tư vào y tế dự phòng giúp giảm tình trạng quá tải bệnh viện về lâu dài.",
    "Investing in _____ lowers long-term hospital overcrowding.",
    [
      "proactive medicine",
      "disease prevention"
    ],
    [
      "stopping health care",
      "blocking medicine"
    ],
    "C1",
    "Health",
    "Adj + Noun",
    3
  ],
  [
    "col-211",
    "boost the immune system",
    "tăng cường hệ miễn dịch",
    "to strengthen the body's natural defense against infections",
    "Adequate sleep and moderate exercise naturally boost the immune system.",
    "Ngủ đủ giấc và vận động vừa phải giúp tăng cường hệ miễn dịch một cách tự nhiên.",
    "Adequate sleep and moderate exercise naturally _____.",
    [
      "fortify immunity",
      "strengthen body defenses"
    ],
    [
      "push immune system",
      "raise immunity body"
    ],
    "B2",
    "Health",
    "Verb + Noun",
    1
  ],
  [
    "col-212",
    "chronic illness",
    "bệnh mãn tính",
    "a long-lasting medical condition that requires ongoing management",
    "Early screening helps patients manage chronic illness effectively.",
    "Tầm soát sớm giúp bệnh nhân kiểm soát hiệu quả các bệnh mãn tính.",
    "Early screening helps patients manage _____ effectively.",
    [
      "long-term condition",
      "persistent disease"
    ],
    [
      "old illness",
      "forever sickness"
    ],
    "B2+",
    "Health",
    "Adj + Noun",
    2
  ],
  [
    "col-213",
    "alleviate stress",
    "giảm bớt căng thẳng",
    "to make mental tension or anxiety less intense",
    "Deep breathing exercises can alleviate stress within minutes.",
    "Các bài tập hít thở sâu có thể giảm bớt căng thẳng chỉ trong vài phút.",
    "Deep breathing exercises can _____ within minutes.",
    [
      "relieve tension",
      "ease anxiety"
    ],
    [
      "cure stress",
      "drop stress"
    ],
    "B2+",
    "Health",
    "Verb + Noun",
    2
  ],
  [
    "col-214",
    "life expectancy",
    "tuổi thọ trung bình",
    "the average number of years a person is expected to live",
    "Advances in sanitation and vaccines have raised global life expectancy.",
    "Tiến bộ về vệ sinh và vắc-xin đã nâng cao tuổi thọ trung bình toàn cầu.",
    "Advances in sanitation and vaccines have raised global _____.",
    [
      "average lifespan",
      "longevity"
    ],
    [
      "life waiting",
      "living age length"
    ],
    "B2",
    "Health",
    "Noun + Noun",
    1
  ],
  [
    "col-215",
    "pose a health hazard",
    "gây nguy hại cho sức khỏe",
    "to present a serious risk to physical well-being",
    "Prolonged exposure to fine particulate matter poses a health hazard.",
    "Tiếp xúc kéo dài với bụi mịn gây nguy hại nghiêm trọng cho sức khỏe.",
    "Prolonged exposure to fine particulate matter _____.",
    [
      "endanger health",
      "create medical risk"
    ],
    [
      "make a health danger",
      "do health hazard"
    ],
    "C1",
    "Health",
    "Verb + Noun",
    3
  ],
  [
    "col-216",
    "public health campaign",
    "chiến dịch y tế cộng đồng",
    "an organized effort to educate citizens and improve population health",
    "The public health campaign encouraged annual dental check-ups for children.",
    "Chiến dịch y tế cộng đồng khuyến khích kiểm tra răng miệng hằng năm cho trẻ em.",
    "The _____ encouraged annual dental check-ups for children.",
    [
      "health awareness drive",
      "civic wellness initiative"
    ],
    [
      "people health war",
      "public medicine event"
    ],
    "B2",
    "Health",
    "Noun Phrase",
    1
  ],
  [
    "col-217",
    "take a toll on",
    "gây tổn hại nặng nề lên",
    "to have a serious negative effect on someone's health or well-being",
    "Working double shifts eventually took a toll on his eyesight and mood.",
    "Làm hai ca liên tiếp cuối cùng đã gây tổn hại nặng nề lên thị lực và tâm trạng của anh ấy.",
    "Working double shifts eventually _____ his eyesight and mood.",
    [
      "exact a heavy cost on",
      "wear down"
    ],
    [
      "take a tax on",
      "pay a toll to"
    ],
    "C1",
    "Health",
    "Verb Phrase",
    3
  ],
  [
    "col-218",
    "nutritional value",
    "giá trị dinh dưỡng",
    "the measure of essential vitamins, minerals, and energy in food",
    "Ultra-processed snacks are high in calories yet low in nutritional value.",
    "Đồ ăn vặt siêu chế biến chứa nhiều calo nhưng có giá trị dinh dưỡng thấp.",
    "Ultra-processed snacks are high in calories yet low in _____.",
    [
      "dietary benefit",
      "nutrient density"
    ],
    [
      "food price",
      "nutrition worth"
    ],
    "B2",
    "Health",
    "Adj + Noun",
    1
  ],
  [
    "col-219",
    "recover from an ailment",
    "hồi phục sau một cơn bệnh",
    "to regain full health after an illness or minor disorder",
    "Rest and hydration helped her quickly recover from the seasonal ailment.",
    "Nghỉ ngơi và uống đủ nước giúp cô ấy nhanh chóng hồi phục sau cơn bệnh theo mùa.",
    "Rest and hydration helped her quickly _____.",
    [
      "recuperate from illness",
      "get over a sickness"
    ],
    [
      "heal out an ailment",
      "cure from disease"
    ],
    "C1",
    "Health",
    "Verb Phrase",
    3
  ],
  [
    "col-220",
    "work-life balance",
    "sự cân bằng giữa công việc và cuộc sống",
    "healthy division of time between professional duties and personal life",
    "Flexible schedules allow young parents to maintain a healthy work-life balance.",
    "Lịch làm việc linh hoạt giúp các bậc cha mẹ trẻ duy trì cân bằng công việc và cuộc sống.",
    "Flexible schedules allow young parents to maintain a healthy _____.",
    [
      "career-personal harmony",
      "healthy routine"
    ],
    [
      "job-living equal",
      "work-home scale"
    ],
    "B2",
    "Health",
    "Noun Phrase",
    1
  ],
  [
    "col-221",
    "medical breakthrough",
    "bước đột phá y học",
    "an important new discovery that dramatically improves treatment",
    "mRNA vaccines were hailed as a landmark medical breakthrough.",
    "Vắc-xin mRNA được ca ngợi là một bước đột phá y học mang tính cột mốc.",
    "mRNA vaccines were hailed as a landmark _____.",
    [
      "clinical milestone",
      "biomedical discovery"
    ],
    [
      "medicine open-break",
      "doctor breakthrough"
    ],
    "B2+",
    "Health",
    "Adj + Noun",
    2
  ],
  [
    "col-222",
    "strenuous exercise",
    "vận động / tập luyện cường độ cao",
    "physical activity requiring great effort and energy",
    "Beginners should warm up thoroughly before engaging in strenuous exercise.",
    "Người mới tập nên khởi động kỹ trước khi tham gia tập luyện cường độ cao.",
    "Beginners should warm up thoroughly before engaging in _____.",
    [
      "vigorous workout",
      "intense physical exertion"
    ],
    [
      "heavy sport",
      "strong exercise"
    ],
    "C1",
    "Health",
    "Adj + Noun",
    3
  ],
  [
    "col-223",
    "combat obesity",
    "chống lại tình trạng béo phì",
    "to take active steps to prevent or reduce excessive weight gain in society",
    "School nutrition standards are designed to combat childhood obesity.",
    "Các tiêu chuẩn dinh dưỡng học đường được thiết kế để chống lại tình trạng béo phì ở trẻ em.",
    "School nutrition standards are designed to _____ childhood _____.",
    [
      "tackle overweight rates",
      "fight obesity"
    ],
    [
      "beat fatness",
      "war obesity"
    ],
    "B2+",
    "Health",
    "Verb + Noun",
    2
  ],
  [
    "col-224",
    "economic downturn",
    "suy thoái / chững lại kinh tế",
    "a period of reduced economic activity, investment, and employment",
    "Diversified exports helped the region weather the global economic downturn.",
    "Xuất khẩu đa dạng giúp khu vực vượt qua giai đoạn suy thoái kinh tế toàn cầu.",
    "Diversified exports helped the region weather the global _____.",
    [
      "recession",
      "economic slowdown"
    ],
    [
      "economy fall-down",
      "market drop-turn"
    ],
    "B2+",
    "Economics",
    "Adj + Noun",
    2
  ],
  [
    "col-225",
    "boost economic growth",
    "thúc đẩy tăng trưởng kinh tế",
    "to stimulate faster expansion in production, trade, and national income",
    "Upgrading expressways will boost economic growth across southern provinces.",
    "Nâng cấp các tuyến cao tốc sẽ thúc đẩy tăng trưởng kinh tế khắp các tỉnh phía Nam.",
    "Upgrading expressways will _____ across southern provinces.",
    [
      "spur GDP expansion",
      "stimulate prosperity"
    ],
    [
      "push economy growing",
      "add economic rise"
    ],
    "B2",
    "Economics",
    "Verb + Noun",
    1
  ],
  [
    "col-226",
    "cost of living",
    "chi phí sinh hoạt",
    "the average amount of money needed to cover basic necessities",
    "High rent has pushed up the cost of living for university freshmen.",
    "Tiền thuê nhà cao đã đẩy chi phí sinh hoạt của tân sinh viên lên cao.",
    "High rent has pushed up the _____ for university freshmen.",
    [
      "living expenses",
      "household overhead"
    ],
    [
      "price of life",
      "living fee"
    ],
    "B2",
    "Economics",
    "Noun Phrase",
    1
  ],
  [
    "col-227",
    "disposable income",
    "thu nhập khả dụng (sau thuế và chi tiêu thiết yếu)",
    "income remaining after taxes and essential expenses are paid",
    "Higher disposable income often leads to increased spending on travel.",
    "Thu nhập khả dụng cao hơn thường dẫn đến chi tiêu nhiều hơn cho du lịch.",
    "Higher _____ often leads to increased spending on travel.",
    [
      "spendable earnings",
      "net discretionary income"
    ],
    [
      "throwaway income",
      "usable salary"
    ],
    "C1",
    "Economics",
    "Adj + Noun",
    3
  ],
  [
    "col-228",
    "supply and demand",
    "quy luật cung và cầu",
    "the economic relationship between product availability and consumer desire",
    "Coffee export prices fluctuate according to global supply and demand.",
    "Giá xuất khẩu cà phê biến động theo quy luật cung và cầu toàn cầu.",
    "Coffee export prices fluctuate according to global _____.",
    [
      "market equilibrium forces",
      "availability and need"
    ],
    [
      "giving and asking",
      "offer and request"
    ],
    "B2",
    "Economics",
    "Noun Phrase",
    1
  ],
  [
    "col-229",
    "foreign direct investment",
    "đầu tư trực tiếp nước ngoài (FDI)",
    "capital invested by overseas companies into domestic businesses or factories",
    "Streamlined licensing attracted record foreign direct investment in semiconductors.",
    "Thủ tục cấp phép tinh gọn đã thu hút lượng đầu tư trực tiếp nước ngoài kỷ lục vào bán dẫn.",
    "Streamlined licensing attracted record _____ in semiconductors.",
    [
      "overseas capital inflow",
      "FDI"
    ],
    [
      "outside straight money",
      "foreign direct funding"
    ],
    "C1",
    "Economics",
    "Noun Phrase",
    3
  ],
  [
    "col-230",
    "consumer confidence",
    "niềm tin của người tiêu dùng",
    "the degree of optimism consumers feel about the economy and finances",
    "Stable inflation gradually restored consumer confidence before Tet.",
    "Lạm phát ổn định dần khôi phục niềm tin của người tiêu dùng trước dịp Tết.",
    "Stable inflation gradually restored _____ before Tet.",
    [
      "buyer optimism",
      "household sentiment"
    ],
    [
      "customer belief",
      "buyer trust"
    ],
    "C1",
    "Economics",
    "Noun + Noun",
    3
  ],
  [
    "col-231",
    "curb inflation",
    "kiềm chế lạm phát",
    "to bring rising prices under control through monetary or fiscal policy",
    "Central banks adjust interest rates carefully to curb inflation.",
    "Các ngân hàng trung ương điều chỉnh lãi suất thận trọng để kiềm chế lạm phát.",
    "Central banks adjust interest rates carefully to _____.",
    [
      "rein in price hikes",
      "check inflation"
    ],
    [
      "stop price up",
      "bend inflation"
    ],
    "C1",
    "Economics",
    "Verb + Noun",
    3
  ],
  [
    "col-232",
    "competitive edge",
    "lợi thế cạnh tranh",
    "a distinct advantage that puts a business ahead of rivals",
    "Bilingual proficiency gives young graduates a clear competitive edge.",
    "Năng lực song ngữ mang lại cho sinh viên mới ra trường một lợi thế cạnh tranh rõ rệt.",
    "Bilingual proficiency gives young graduates a clear _____.",
    [
      "strategic advantage",
      "market superiority"
    ],
    [
      "competing corner",
      "rival sharp"
    ],
    "B2+",
    "Economics",
    "Adj + Noun",
    2
  ],
  [
    "col-233",
    "budget constraints",
    "hạn chế về ngân sách",
    "financial limits that restrict how much money can be spent",
    "Despite tight budget constraints, the school upgraded its science lab.",
    "Bất chấp hạn chế ngân sách eo hẹp, nhà trường vẫn nâng cấp phòng thí nghiệm khoa học.",
    "Despite tight _____, the school upgraded its science lab.",
    [
      "fiscal limitations",
      "funding caps"
    ],
    [
      "money ties",
      "budget stops"
    ],
    "B2+",
    "Economics",
    "Noun + Noun",
    2
  ],
  [
    "col-234",
    "entrepreneurial spirit",
    "tinh thần khởi nghiệp",
    "the mindset of taking initiative, innovating, and building new ventures",
    "University incubators nurture entrepreneurial spirit among engineering students.",
    "Các vườn ươm đại học nuôi dưỡng tinh thần khởi nghiệp ở sinh viên kỹ thuật.",
    "University incubators nurture _____ among engineering students.",
    [
      "startup mindset",
      "business initiative"
    ],
    [
      "business ghost",
      "company soul"
    ],
    "C1",
    "Economics",
    "Adj + Noun",
    3
  ],
  [
    "col-235",
    "job market saturation",
    "sự bão hòa thị trường lao động",
    "a situation where too many qualified applicants compete for too few jobs",
    "Career counselors warn students about job market saturation in certain fields.",
    "Cố vấn hướng nghiệp cảnh báo học sinh về sự bão hòa thị trường lao động ở một số ngành.",
    "Career counselors warn students about _____ in certain fields.",
    [
      "oversupplied labor market",
      "crowded profession"
    ],
    [
      "work market full",
      "job market wetness"
    ],
    "C1+",
    "Economics",
    "Noun Phrase",
    5
  ],
  [
    "col-236",
    "financial literacy",
    "kiến thức tài chính cá nhân",
    "the understanding of budgeting, saving, investing, and managing debt",
    "Teaching financial literacy in high school helps youths avoid debt traps.",
    "Dạy kiến thức tài chính ở bậc THPT giúp người trẻ tránh bẫy nợ.",
    "Teaching _____ in high school helps youths avoid debt traps.",
    [
      "money management skills",
      "fiscal awareness"
    ],
    [
      "money reading",
      "finance study"
    ],
    "B2+",
    "Economics",
    "Adj + Noun",
    2
  ],
  [
    "col-237",
    "lucrative career",
    "sự nghiệp có thu nhập cao / sinh lợi tốt",
    "a profession that produces a large financial income",
    "Cloud architecture has become a lucrative career for skilled programmers.",
    "Kiến trúc điện toán đám mây đã trở thành một sự nghiệp thu nhập cao cho lập trình viên giỏi.",
    "Cloud architecture has become a _____ for skilled programmers.",
    [
      "well-paid profession",
      "high-earning vocation"
    ],
    [
      "rich job",
      "money-full career"
    ],
    "C1",
    "Economics",
    "Adj + Noun",
    3
  ],
  [
    "col-238",
    "fiscal policy",
    "chính sách tài khóa",
    "government decisions regarding public taxation and state spending",
    "Sound fiscal policy stabilizes public debt while funding infrastructure.",
    "Chính sách tài khóa lành mạnh giúp ổn định nợ công đồng thời cấp vốn cho hạ tầng.",
    "Sound _____ stabilizes public debt while funding infrastructure.",
    [
      "budgetary strategy",
      "tax-and-spend policy"
    ],
    [
      "money rule",
      "tax plan"
    ],
    "C1",
    "Economics",
    "Adj + Noun",
    3
  ],
  [
    "col-239",
    "make a sound investment",
    "thực hiện một khoản đầu tư khôn ngoan",
    "to put money or effort into something likely to bring reliable returns",
    "Learning an additional foreign language is making a sound investment in yourself.",
    "Học thêm một ngoại ngữ là thực hiện một khoản đầu tư khôn ngoan cho bản thân.",
    "Learning an additional foreign language is _____ in yourself.",
    [
      "invest wisely",
      "allocate capital prudently"
    ],
    [
      "do a loud investment",
      "make a healthy buy"
    ],
    "B2+",
    "Economics",
    "Verb + Noun",
    2
  ],
  [
    "col-240",
    "widening income gap",
    "khoảng cách thu nhập ngày càng nới rộng",
    "an increasing difference in earnings between the wealthiest and poorest groups",
    "Equitable rural schooling helps address the widening income gap.",
    "Giáo dục nông thôn công bằng giúp giải quyết khoảng cách thu nhập ngày càng nới rộng.",
    "Equitable rural schooling helps address the _____.",
    [
      "growing earnings divide",
      "expanding wage inequality"
    ],
    [
      "broadening salary hole",
      "bigger pay distance"
    ],
    "B2+",
    "Economics",
    "Noun Phrase",
    2
  ],
  [
    "col-241",
    "economies of scale",
    "lợi thế kinh tế theo quy mô",
    "cost reductions achieved as production volume increases",
    "Solar panel prices fell dramatically thanks to economies of scale.",
    "Giá tấm pin mặt trời giảm mạnh nhờ lợi thế kinh tế theo quy mô.",
    "Solar panel prices fell dramatically thanks to _____.",
    [
      "bulk cost efficiency",
      "volume cost advantages"
    ],
    [
      "scale economies",
      "big-size money saving"
    ],
    "C1+",
    "Economics",
    "Noun Phrase",
    5
  ],
  [
    "col-242",
    "ubiquitous presence",
    "sự hiện diện ở khắp mọi nơi",
    "being found or encountered everywhere at the same time",
    "The ubiquitous presence of QR codes has transformed street-food payments.",
    "Sự hiện diện ở khắp mọi nơi của mã QR đã thay đổi hoàn toàn việc thanh toán ẩm thực đường phố.",
    "The _____ of QR codes has transformed street-food payments.",
    [
      "omnipresence",
      "pervasive existence"
    ],
    [
      "everywhere showing",
      "common stay"
    ],
    "C1+",
    "Advanced vocabulary",
    "Adj + Noun",
    5
  ],
  [
    "col-243",
    "unprecedented scale",
    "quy mô chưa từng có tiền lệ",
    "a size or extent never previously witnessed in history",
    "Volunteer relief teams mobilized on an unprecedented scale after the storm.",
    "Các đội cứu trợ tình nguyện đã huy động với quy mô chưa từng có sau cơn bão.",
    "Volunteer relief teams mobilized on an _____ after the storm.",
    [
      "unparalleled magnitude",
      "historic extent"
    ],
    [
      "never-before size",
      "unseen scale"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-244",
    "paramount importance",
    "tầm quan trọng tối thượng / hàng đầu",
    "greater significance than anything else",
    "Student safety is of paramount importance during laboratory experiments.",
    "An toàn của học sinh có tầm quan trọng tối thượng trong các buổi thí nghiệm.",
    "Student safety is of _____ during laboratory experiments.",
    [
      "utmost significance",
      "supreme priority"
    ],
    [
      "mountain importance",
      "highest big value"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    4
  ],
  [
    "col-245",
    "viable alternative",
    "giải pháp thay thế khả thi",
    "a practical and workable substitute option",
    "Bamboo cutlery offers a viable alternative to disposable plastic utensils.",
    "Bộ dao nĩa tre mang đến một giải pháp thay thế khả thi cho đồ nhựa dùng một lần.",
    "Bamboo cutlery offers a _____ to disposable plastic utensils.",
    [
      "feasible substitute",
      "workable option"
    ],
    [
      "living alternative",
      "alive choice"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-246",
    "tangible results",
    "kết quả hữu hình / rõ rệt",
    "real, measurable outcomes that can be clearly observed",
    "After six weeks of spaced repetition, learners see tangible results.",
    "Sau sáu tuần lặp lại ngắt quãng, người học thấy được những kết quả rõ rệt.",
    "After six weeks of spaced repetition, learners see _____.",
    [
      "concrete outcomes",
      "measurable gains"
    ],
    [
      "touchable answers",
      "solid marks"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-247",
    "stark contrast",
    "sự tương phản rõ rệt",
    "a very sharp and unmistakable difference between two things",
    "The quiet library stood in stark contrast to the bustling boulevard outside.",
    "Thư viện yên tĩnh tạo nên sự tương phản rõ rệt với đại lộ nhộn nhịp bên ngoài.",
    "The quiet library stood in _____ to the bustling boulevard outside.",
    [
      "sharp antithesis",
      "striking difference"
    ],
    [
      "bare opposite",
      "strong against"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-248",
    "meticulous attention to detail",
    "sự tỉ mỉ cẩn trọng đến từng chi tiết",
    "extreme care and precision regarding small elements",
    "High-scoring essays show meticulous attention to detail in word choice.",
    "Các bài luận điểm cao thể hiện sự tỉ mỉ đến từng chi tiết trong cách dùng từ.",
    "High-scoring essays show _____ in word choice.",
    [
      "painstaking precision",
      "thorough accuracy"
    ],
    [
      "careful eye to smalls",
      "strict detail focus"
    ],
    "C1+",
    "Advanced vocabulary",
    "Noun Phrase",
    5
  ],
  [
    "col-249",
    "deep-rooted belief",
    "niềm tin ăn sâu bám rễ",
    "a conviction that has been firmly established for a long time",
    "There is a deep-rooted belief in Vietnamese culture that education shapes destiny.",
    "Có một niềm tin ăn sâu trong văn hóa Việt Nam rằng học vấn định hình tương lai.",
    "There is a _____ in Vietnamese culture that education shapes destiny.",
    [
      "ingrained conviction",
      "long-held tenet"
    ],
    [
      "deep-tree belief",
      "heavy-root faith"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-250",
    "daunting task",
    "nhiệm vụ đầy thách thức / đáng ngại",
    "a difficult undertaking that seems intimidating at first",
    "Mastering three hundred collocations seems a daunting task without a study plan.",
    "Chinh phục ba trăm cụm từ tưởng như là nhiệm vụ đầy thách thức nếu thiếu kế hoạch học.",
    "Mastering three hundred collocations seems a _____ without a study plan.",
    [
      "formidable challenge",
      "intimidating endeavor"
    ],
    [
      "scary homework",
      "frightening job"
    ],
    "B2+",
    "Advanced vocabulary",
    "Adj + Noun",
    2
  ],
  [
    "col-251",
    "lucid explanation",
    "lời giải thích mạch lạc, dễ hiểu",
    "a clear, logical, and easy-to-follow clarification",
    "Her lucid explanation made English inversion rules effortless to grasp.",
    "Lời giải thích mạch lạc của cô ấy giúp quy tắc đảo ngữ tiếng Anh trở nên dễ nắm bắt.",
    "Her _____ made English inversion rules effortless to grasp.",
    [
      "crystal-clear account",
      "coherent exposition"
    ],
    [
      "bright telling",
      "clean explain"
    ],
    "C1+",
    "Advanced vocabulary",
    "Adj + Noun",
    5
  ],
  [
    "col-252",
    "profound implications",
    "những hàm ý / tác động sâu sắc",
    "deep and far-reaching consequences or meanings",
    "Genome editing carries profound implications for treating inherited diseases.",
    "Chỉnh sửa hệ gen mang theo những tác động sâu sắc đối với việc điều trị bệnh di truyền.",
    "Genome editing carries _____ for treating inherited diseases.",
    [
      "deep ramifications",
      "significant consequences"
    ],
    [
      "heavy meanings",
      "deep hints"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-253",
    "pivotal turning point",
    "bước ngoặt mang tính quyết định",
    "a crucial moment when a major change in direction occurs",
    "Winning the regional debate was a pivotal turning point in his confidence.",
    "Chiến thắng cuộc thi tranh biện khu vực là một bước ngoặt quyết định cho sự tự tin của cậu ấy.",
    "Winning the regional debate was a _____ in his confidence.",
    [
      "watershed moment",
      "decisive juncture"
    ],
    [
      "key spin point",
      "main turn spot"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    4
  ],
  [
    "col-254",
    "concerted effort",
    "nỗ lực chung đầy quyết tâm",
    "a coordinated and determined attempt made together by multiple people",
    "Reducing plastic waste requires a concerted effort from schools and families.",
    "Giảm rác thải nhựa đòi hỏi nỗ lực chung đầy quyết tâm từ nhà trường và gia đình.",
    "Reducing plastic waste requires a _____ from schools and families.",
    [
      "joint endeavor",
      "unified push"
    ],
    [
      "musical effort",
      "grouped try"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    4
  ],
  [
    "col-255",
    "subtle nuance",
    "sắc thái tinh tế",
    "a slight, delicate distinction in meaning, tone, or expression",
    "Advanced learners pay attention to subtle nuances between near-synonyms.",
    "Người học trình độ cao chú ý đến những sắc thái tinh tế giữa các từ cận nghĩa.",
    "Advanced learners pay attention to _____ between near-synonyms.",
    [
      "fine shade of meaning",
      "delicate distinction"
    ],
    [
      "soft tone",
      "quiet shade"
    ],
    "C1+",
    "Advanced vocabulary",
    "Adj + Noun",
    5
  ],
  [
    "col-256",
    "resilient mindset",
    "tư duy kiên cường / khả năng phục hồi tốt",
    "the mental strength to bounce back constructively from setbacks",
    "A resilient mindset turns practice test mistakes into valuable lessons.",
    "Tư duy kiên cường biến những lỗi sai khi làm đề thi thử thành bài học quý giá.",
    "A _____ turns practice test mistakes into valuable lessons.",
    [
      "adaptable attitude",
      "mental fortitude"
    ],
    [
      "elastic brain",
      "strong-bounce mind"
    ],
    "B2+",
    "Advanced vocabulary",
    "Adj + Noun",
    2
  ],
  [
    "col-257",
    "intrinsic motivation",
    "động lực nội tại (tự thân)",
    "drive to do something because it is inherently rewarding rather than for external prizes",
    "Intrinsic motivation sustains language fluency far better than fear of grades.",
    "Động lực nội tại duy trì sự trôi chảy ngoại ngữ tốt hơn nhiều so với nỗi sợ điểm số.",
    "_____ sustains language fluency far better than fear of grades.",
    [
      "internal drive",
      "self-generated enthusiasm"
    ],
    [
      "inside energy",
      "self push"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    3
  ],
  [
    "col-258",
    "overwhelming majority",
    "đại đa số áp đảo",
    "a very large proportion of a group, far more than half",
    "An overwhelming majority of graduates recommended the intensive prep course.",
    "Đại đa số áp đảo học viên tốt nghiệp đều khuyên dùng khóa luyện thi chuyên sâu.",
    "An _____ of graduates recommended the intensive prep course.",
    [
      "vast majority",
      "lion's share"
    ],
    [
      "overflowing most",
      "heavy majority"
    ],
    "B2+",
    "Advanced vocabulary",
    "Adj + Noun",
    2
  ],
  [
    "col-259",
    "stringent regulations",
    "các quy định nghiêm ngặt",
    "strict, precise official rules that must be obeyed",
    "Aviation operates under stringent regulations to guarantee passenger safety.",
    "Ngành hàng không vận hành dưới các quy định nghiêm ngặt để đảm bảo an toàn hành khách.",
    "Aviation operates under _____ to guarantee passenger safety.",
    [
      "rigorous rules",
      "tight standards"
    ],
    [
      "tightened laws",
      "hard rules"
    ],
    "C1",
    "Advanced vocabulary",
    "Adj + Noun",
    4
  ],
  [
    "col-260",
    "unwavering commitment",
    "cam kết kiên định không lay chuyển",
    "steady, resolute dedication that does not weaken over time",
    "Her unwavering commitment to daily study earned her a top national score.",
    "Cam kết kiên định không lay chuyển với việc học mỗi ngày đã mang về cho cô điểm thi quốc gia top đầu.",
    "Her _____ to daily study earned her a top national score.",
    [
      "steadfast dedication",
      "resolute devotion"
    ],
    [
      "unshaking promise",
      "still commitment"
    ],
    "C1+",
    "Advanced vocabulary",
    "Adj + Noun",
    5
  ],
  [
    "col-261",
    "who",
    "người mà (thay cho chủ ngữ chỉ người)",
    "a relative pronoun used as the subject of a clause that describes a person",
    "The scientist who discovered the vaccine received a national award.",
    "Nhà khoa học người đã tìm ra vắc-xin được nhận giải thưởng quốc gia.",
    "The scientist _____ discovered the vaccine received a national award.",
    [
      "that"
    ],
    [
      "whom",
      "which",
      "whose"
    ],
    "B2",
    "Relative pronouns",
    "Relative Pronoun (subject, person)",
    1
  ],
  [
    "col-262",
    "whom",
    "người mà (thay cho tân ngữ chỉ người)",
    "a relative pronoun used as the object of a verb or preposition, referring to a person",
    "The professor whom we interviewed last week has published three books.",
    "Vị giáo sư mà chúng tôi phỏng vấn tuần trước đã xuất bản ba cuốn sách.",
    "The professor _____ we interviewed last week has published three books.",
    [
      "who",
      "that"
    ],
    [
      "whose",
      "which",
      "what"
    ],
    "B2",
    "Relative pronouns",
    "Relative Pronoun (object, person)",
    1
  ],
  [
    "col-263",
    "whose",
    "của người mà / mà ... của nó (chỉ sở hữu)",
    "a relative pronoun showing possession, followed directly by a noun",
    "Students whose parents work abroad often live with their grandparents.",
    "Những học sinh có bố mẹ làm việc ở nước ngoài thường sống với ông bà.",
    "Students _____ parents work abroad often live with their grandparents.",
    [
      "of whom",
      "of which"
    ],
    [
      "who's",
      "who",
      "whom"
    ],
    "B2",
    "Relative pronouns",
    "Relative Pronoun (possessive)",
    1
  ],
  [
    "col-264",
    "which",
    "cái mà (thay cho vật hoặc cả mệnh đề phía trước)",
    "a relative pronoun referring to a thing, or to the whole preceding clause after a comma",
    "He passed the entrance exam with flying colours, which surprised his whole family.",
    "Cậu ấy đỗ kỳ thi đầu vào với điểm rất cao, điều này khiến cả gia đình ngạc nhiên.",
    "He passed the entrance exam with flying colours, _____ surprised his whole family.",
    [
      "that (defining clauses only)"
    ],
    [
      "what",
      "that",
      "it"
    ],
    "B2+",
    "Relative pronouns",
    "Relative Pronoun (thing / whole clause)",
    2
  ],
  [
    "col-265",
    "that",
    "mà (dùng cho người hoặc vật trong mệnh đề xác định)",
    "a relative pronoun for people or things in defining clauses; required after superlatives, 'all', 'the only'",
    "This is the most inspiring speech that I have ever heard.",
    "Đây là bài phát biểu truyền cảm hứng nhất mà tôi từng nghe.",
    "This is the most inspiring speech _____ I have ever heard.",
    [
      "which",
      "who"
    ],
    [
      "what",
      "whom",
      "whose"
    ],
    "B2",
    "Relative pronouns",
    "Relative Pronoun (defining)",
    1
  ],
  [
    "col-266",
    "where",
    "nơi mà",
    "a relative adverb referring to a place, equal to 'in/at which'",
    "The village where my grandmother was born has become a tourist attraction.",
    "Ngôi làng nơi bà tôi sinh ra đã trở thành một điểm du lịch.",
    "The village _____ my grandmother was born has become a tourist attraction.",
    [
      "in which",
      "at which"
    ],
    [
      "which",
      "that",
      "when"
    ],
    "B2",
    "Relative pronouns",
    "Relative Adverb (place)",
    1
  ],
  [
    "col-267",
    "when",
    "khi mà, lúc mà",
    "a relative adverb referring to a time, equal to 'on/in/at which'",
    "I will never forget the day when I received my university admission letter.",
    "Tôi sẽ không bao giờ quên ngày tôi nhận được giấy báo trúng tuyển đại học.",
    "I will never forget the day _____ I received my university admission letter.",
    [
      "on which",
      "that"
    ],
    [
      "which",
      "where",
      "whom"
    ],
    "B2",
    "Relative pronouns",
    "Relative Adverb (time)",
    1
  ],
  [
    "col-268",
    "why",
    "lý do mà",
    "a relative adverb used after 'the reason', equal to 'for which'",
    "Financial pressure is the main reason why many students take part-time jobs.",
    "Áp lực tài chính là lý do chính khiến nhiều sinh viên đi làm thêm.",
    "Financial pressure is the main reason _____ many students take part-time jobs.",
    [
      "for which",
      "that"
    ],
    [
      "which",
      "because",
      "what"
    ],
    "B2",
    "Relative pronouns",
    "Relative Adverb (reason)",
    1
  ],
  [
    "col-269",
    "in which",
    "mà trong đó, nơi mà (trang trọng)",
    "a preposition + relative pronoun structure meaning 'where' or 'in that thing'",
    "The report describes a situation in which teenagers rely heavily on social media.",
    "Bản báo cáo mô tả một tình huống mà trong đó thanh thiếu niên phụ thuộc nhiều vào mạng xã hội.",
    "The report describes a situation _____ teenagers rely heavily on social media.",
    [
      "where"
    ],
    [
      "which",
      "in that",
      "in where"
    ],
    "B2+",
    "Relative pronouns",
    "Preposition + Relative Pronoun",
    2
  ],
  [
    "col-270",
    "to whom",
    "người mà ... (đi sau giới từ to)",
    "a formal preposition + relative pronoun structure referring to a person as an indirect object",
    "The teacher to whom I owe my success retired last year.",
    "Người thầy mà tôi mang ơn cho thành công của mình đã nghỉ hưu năm ngoái.",
    "The teacher _____ I owe my success retired last year.",
    [
      "who ... to",
      "that ... to"
    ],
    [
      "to who",
      "to that",
      "whose"
    ],
    "C1",
    "Relative pronouns",
    "Preposition + Relative Pronoun",
    3
  ],
  [
    "col-271",
    "most of whom",
    "phần lớn trong số họ",
    "a quantifier + 'of whom' structure describing part of a group of people",
    "The company employs two hundred workers, most of whom are recent graduates.",
    "Công ty tuyển dụng hai trăm nhân viên, phần lớn trong số họ là sinh viên mới tốt nghiệp.",
    "The company employs two hundred workers, _____ are recent graduates.",
    [
      "the majority of whom"
    ],
    [
      "most of them",
      "most of who",
      "most of which"
    ],
    "C1",
    "Relative pronouns",
    "Quantifier + of whom",
    4
  ],
  [
    "col-272",
    "some of which",
    "một vài trong số đó (chỉ vật)",
    "a quantifier + 'of which' structure describing part of a group of things",
    "She has written five novels, some of which have been translated into Vietnamese.",
    "Cô ấy đã viết năm cuốn tiểu thuyết, một vài trong số đó đã được dịch sang tiếng Việt.",
    "She has written five novels, _____ have been translated into Vietnamese.",
    [
      "several of which"
    ],
    [
      "some of them",
      "some of whom",
      "some of that"
    ],
    "C1",
    "Relative pronouns",
    "Quantifier + of which",
    4
  ],
  [
    "col-273",
    "what",
    "điều mà, cái mà (= the thing which)",
    "a nominal relative pronoun meaning 'the thing(s) that', used without a noun before it",
    "Critical thinking is what employers value most in young candidates.",
    "Tư duy phản biện là điều mà các nhà tuyển dụng đánh giá cao nhất ở ứng viên trẻ.",
    "Critical thinking is _____ employers value most in young candidates.",
    [
      "the thing that",
      "the thing which"
    ],
    [
      "which",
      "that",
      "whom"
    ],
    "B2+",
    "Relative pronouns",
    "Nominal Relative Pronoun",
    4
  ],
  [
    "col-274",
    "whoever",
    "bất cứ ai mà",
    "a compound relative pronoun meaning 'any person who'",
    "The scholarship will be awarded to whoever submits the most original project.",
    "Học bổng sẽ được trao cho bất cứ ai nộp dự án độc đáo nhất.",
    "The scholarship will be awarded to _____ submits the most original project.",
    [
      "anyone who",
      "the person who"
    ],
    [
      "whomever",
      "whatever",
      "whichever"
    ],
    "C1",
    "Relative pronouns",
    "Compound Relative Pronoun",
    5
  ],
  [
    "col-275",
    "whereby",
    "nhờ đó, theo đó (trang trọng)",
    "a formal relative adverb meaning 'by which' or 'according to which'",
    "The school introduced a system whereby students can assess their own progress.",
    "Nhà trường đã áp dụng một hệ thống mà nhờ đó học sinh có thể tự đánh giá tiến bộ của mình.",
    "The school introduced a system _____ students can assess their own progress.",
    [
      "by which",
      "through which"
    ],
    [
      "where",
      "thereby",
      "whereas"
    ],
    "C1+",
    "Relative pronouns",
    "Formal Relative Adverb",
    5
  ],
  [
    "col-276",
    "however",
    "tuy nhiên",
    "a contrast connector used between two sentences, followed by a comma",
    "Online learning is flexible; however, it requires strong self-discipline.",
    "Học trực tuyến rất linh hoạt; tuy nhiên, nó đòi hỏi tính tự giác cao.",
    "Online learning is flexible; _____, it requires strong self-discipline.",
    [
      "nevertheless",
      "nonetheless"
    ],
    [
      "although",
      "therefore",
      "despite"
    ],
    "B2",
    "Connectors",
    "Contrast Connector (adverb)",
    1
  ],
  [
    "col-277",
    "nevertheless",
    "tuy vậy, dù thế",
    "a formal connector meaning 'in spite of what has just been said'",
    "The experiment failed twice; nevertheless, the team refused to give up.",
    "Thí nghiệm thất bại hai lần; tuy vậy, cả nhóm vẫn không bỏ cuộc.",
    "The experiment failed twice; _____, the team refused to give up.",
    [
      "nonetheless",
      "however"
    ],
    [
      "moreover",
      "although",
      "otherwise"
    ],
    "C1",
    "Connectors",
    "Contrast Connector (adverb)",
    3
  ],
  [
    "col-278",
    "although",
    "mặc dù (+ mệnh đề)",
    "a conjunction introducing a clause that contrasts with the main clause",
    "She continued her studies although she had to work at night.",
    "Cô ấy vẫn tiếp tục việc học mặc dù phải làm việc ban đêm.",
    "She continued her studies _____ she had to work at night.",
    [
      "though",
      "even though"
    ],
    [
      "despite",
      "in spite of",
      "however"
    ],
    "B2",
    "Connectors",
    "Concession Conjunction (+ clause)",
    1
  ],
  [
    "col-279",
    "even though",
    "mặc dù, cho dù (nhấn mạnh)",
    "a stronger form of 'although' introducing a surprising contrast",
    "He decided to walk to school even though it was raining heavily.",
    "Cậu ấy quyết định đi bộ đến trường mặc dù trời đang mưa to.",
    "He decided to walk to school _____ it was raining heavily.",
    [
      "although",
      "though"
    ],
    [
      "even if",
      "despite",
      "even so"
    ],
    "B2",
    "Connectors",
    "Concession Conjunction (+ clause)",
    1
  ],
  [
    "col-280",
    "despite",
    "mặc dù (+ danh từ / V-ing)",
    "a preposition of contrast followed by a noun or gerund, never by a clause or 'of'",
    "The football match went ahead despite the heavy rain.",
    "Trận bóng đá vẫn diễn ra bất chấp trời mưa to.",
    "The football match went ahead _____ the heavy rain.",
    [
      "in spite of",
      "notwithstanding"
    ],
    [
      "despite of",
      "although",
      "even though"
    ],
    "B2",
    "Connectors",
    "Concession Preposition (+ noun/V-ing)",
    1
  ],
  [
    "col-281",
    "in spite of",
    "mặc dù, bất chấp (+ danh từ / V-ing)",
    "a prepositional phrase of contrast followed by a noun or gerund",
    "They reached the summit in spite of the freezing weather.",
    "Họ đã lên tới đỉnh núi bất chấp thời tiết giá lạnh.",
    "They reached the summit _____ the freezing weather.",
    [
      "despite",
      "regardless of"
    ],
    [
      "in spite",
      "although",
      "instead of"
    ],
    "B2",
    "Connectors",
    "Concession Preposition (+ noun/V-ing)",
    1
  ],
  [
    "col-282",
    "whereas",
    "trong khi đó (đối lập hai sự việc)",
    "a conjunction comparing two contrasting facts",
    "City dwellers enjoy modern facilities, whereas rural residents often lack basic services.",
    "Người thành phố được hưởng tiện nghi hiện đại, trong khi người nông thôn thường thiếu dịch vụ cơ bản.",
    "City dwellers enjoy modern facilities, _____ rural residents often lack basic services.",
    [
      "while",
      "whilst"
    ],
    [
      "whereby",
      "however",
      "despite"
    ],
    "B2+",
    "Connectors",
    "Contrast Conjunction",
    2
  ],
  [
    "col-283",
    "on the other hand",
    "mặt khác",
    "a connector introducing an opposite point of view or a contrasting fact",
    "Tourism creates jobs; on the other hand, it can damage the local environment.",
    "Du lịch tạo ra việc làm; mặt khác, nó có thể gây hại cho môi trường địa phương.",
    "Tourism creates jobs; _____, it can damage the local environment.",
    [
      "by contrast",
      "conversely"
    ],
    [
      "on the contrary",
      "in other words",
      "on another hand"
    ],
    "B2",
    "Connectors",
    "Contrast Connector (phrase)",
    2
  ],
  [
    "col-284",
    "on the contrary",
    "trái lại, ngược lại (bác bỏ ý trước)",
    "a connector used to say that the opposite of the previous statement is true",
    "The new policy did not reduce traffic; on the contrary, congestion became worse.",
    "Chính sách mới không làm giảm giao thông; trái lại, tắc đường còn tệ hơn.",
    "The new policy did not reduce traffic; _____, congestion became worse.",
    [
      "quite the opposite",
      "far from it"
    ],
    [
      "on the other hand",
      "in contrast to",
      "by the contrary"
    ],
    "C1",
    "Connectors",
    "Contrast Connector (phrase)",
    4
  ],
  [
    "col-285",
    "therefore",
    "vì vậy, do đó",
    "a connector introducing a logical result",
    "Fossil fuels are running out; therefore, we must invest in renewable energy.",
    "Nhiên liệu hóa thạch đang cạn kiệt; vì vậy, chúng ta phải đầu tư vào năng lượng tái tạo.",
    "Fossil fuels are running out; _____, we must invest in renewable energy.",
    [
      "thus",
      "hence",
      "consequently"
    ],
    [
      "however",
      "because",
      "moreover"
    ],
    "B2",
    "Connectors",
    "Result Connector (adverb)",
    1
  ],
  [
    "col-286",
    "consequently",
    "do đó, hậu quả là",
    "a formal connector meaning 'as a result'",
    "He rarely revised his lessons; consequently, he failed the final exam.",
    "Cậu ấy hiếm khi ôn bài; hậu quả là cậu ấy trượt kỳ thi cuối kỳ.",
    "He rarely revised his lessons; _____, he failed the final exam.",
    [
      "as a result",
      "therefore"
    ],
    [
      "subsequently",
      "nevertheless",
      "otherwise"
    ],
    "B2+",
    "Connectors",
    "Result Connector (adverb)",
    2
  ],
  [
    "col-287",
    "as a result",
    "kết quả là",
    "a connector phrase introducing the consequence of the previous sentence",
    "The factory closed down last year; as a result, hundreds of workers lost their jobs.",
    "Nhà máy đóng cửa năm ngoái; kết quả là hàng trăm công nhân mất việc.",
    "The factory closed down last year; _____, hundreds of workers lost their jobs.",
    [
      "consequently",
      "as a consequence"
    ],
    [
      "as a result of",
      "in result",
      "in addition"
    ],
    "B2",
    "Connectors",
    "Result Connector (phrase)",
    1
  ],
  [
    "col-288",
    "hence",
    "do đó, vì thế (trang trọng)",
    "a formal connector meaning 'for this reason'",
    "The region receives little rainfall; hence, water must be used sparingly.",
    "Khu vực này có lượng mưa thấp; vì thế, nước phải được sử dụng tiết kiệm.",
    "The region receives little rainfall; _____, water must be used sparingly.",
    [
      "thus",
      "therefore"
    ],
    [
      "whence",
      "however",
      "since"
    ],
    "C1",
    "Connectors",
    "Result Connector (adverb)",
    3
  ],
  [
    "col-289",
    "because of",
    "bởi vì (+ danh từ / V-ing)",
    "a prepositional phrase of reason followed by a noun or gerund, not a clause",
    "The flight was delayed because of thick fog.",
    "Chuyến bay bị hoãn vì sương mù dày đặc.",
    "The flight was delayed _____ thick fog.",
    [
      "due to",
      "owing to",
      "on account of"
    ],
    [
      "because",
      "since",
      "although"
    ],
    "B2",
    "Connectors",
    "Reason Preposition (+ noun/V-ing)",
    1
  ],
  [
    "col-290",
    "owing to",
    "do, bởi vì (trang trọng, + danh từ)",
    "a formal prepositional phrase meaning 'because of'",
    "The outdoor concert was cancelled owing to a lack of funding.",
    "Buổi hòa nhạc ngoài trời bị hủy do thiếu kinh phí.",
    "The outdoor concert was cancelled _____ a lack of funding.",
    [
      "due to",
      "because of"
    ],
    [
      "owing",
      "thanks for",
      "because"
    ],
    "B2+",
    "Connectors",
    "Reason Preposition (+ noun/V-ing)",
    2
  ],
  [
    "col-291",
    "moreover",
    "hơn nữa",
    "a formal connector adding a further, often stronger, point",
    "Cycling is good for your health; moreover, it reduces air pollution.",
    "Đạp xe tốt cho sức khỏe; hơn nữa, nó còn giảm ô nhiễm không khí.",
    "Cycling is good for your health; _____, it reduces air pollution.",
    [
      "furthermore",
      "in addition",
      "besides"
    ],
    [
      "however",
      "therefore",
      "otherwise"
    ],
    "B2",
    "Connectors",
    "Addition Connector (adverb)",
    1
  ],
  [
    "col-292",
    "furthermore",
    "thêm vào đó, hơn thế nữa",
    "a formal connector used to add another supporting argument",
    "The course is affordable; furthermore, it offers an internationally recognised certificate.",
    "Khóa học có giá phải chăng; thêm vào đó, nó cấp chứng chỉ được quốc tế công nhận.",
    "The course is affordable; _____, it offers an internationally recognised certificate.",
    [
      "moreover",
      "what is more"
    ],
    [
      "nevertheless",
      "further",
      "instead"
    ],
    "B2+",
    "Connectors",
    "Addition Connector (adverb)",
    2
  ],
  [
    "col-293",
    "in addition to",
    "bên cạnh, ngoài ... ra (+ danh từ / V-ing)",
    "a prepositional phrase meaning 'as well as', followed by a noun or gerund",
    "In addition to teaching, she writes articles for a science magazine.",
    "Ngoài việc dạy học, cô ấy còn viết bài cho một tạp chí khoa học.",
    "_____ teaching, she writes articles for a science magazine.",
    [
      "besides",
      "apart from",
      "as well as"
    ],
    [
      "in addition",
      "in addition of",
      "moreover"
    ],
    "B2+",
    "Connectors",
    "Addition Preposition (+ noun/V-ing)",
    2
  ],
  [
    "col-294",
    "unless",
    "trừ khi, nếu ... không",
    "a conditional conjunction meaning 'if ... not'",
    "You will not improve your pronunciation unless you practise speaking every day.",
    "Bạn sẽ không cải thiện được phát âm trừ khi bạn luyện nói mỗi ngày.",
    "You will not improve your pronunciation _____ you practise speaking every day.",
    [
      "if ... not",
      "except if"
    ],
    [
      "if",
      "otherwise",
      "without"
    ],
    "B2",
    "Connectors",
    "Condition Conjunction",
    1
  ],
  [
    "col-295",
    "provided that",
    "với điều kiện là",
    "a conditional conjunction meaning 'only if'",
    "Students may borrow the laptops provided that they return them before Friday.",
    "Học sinh có thể mượn máy tính xách tay với điều kiện là trả lại trước thứ Sáu.",
    "Students may borrow the laptops _____ they return them before Friday.",
    [
      "as long as",
      "on condition that",
      "providing that"
    ],
    [
      "unless",
      "in case",
      "so that"
    ],
    "B2+",
    "Connectors",
    "Condition Conjunction",
    2
  ],
  [
    "col-296",
    "as long as",
    "miễn là",
    "a conditional conjunction meaning 'on the condition that'",
    "You can stay out late as long as you tell your parents where you are.",
    "Con có thể về muộn miễn là con báo cho bố mẹ biết con ở đâu.",
    "You can stay out late _____ you tell your parents where you are.",
    [
      "provided that",
      "so long as"
    ],
    [
      "as far as",
      "as soon as",
      "unless"
    ],
    "B2",
    "Connectors",
    "Condition Conjunction",
    1
  ],
  [
    "col-297",
    "in case",
    "phòng khi",
    "a conjunction introducing a precaution against a possible event",
    "Take an umbrella with you in case it rains this afternoon.",
    "Hãy mang theo ô phòng khi chiều nay trời mưa.",
    "Take an umbrella with you _____ it rains this afternoon.",
    [
      "lest (formal)",
      "just in case"
    ],
    [
      "in case of",
      "unless",
      "so that"
    ],
    "B2",
    "Connectors",
    "Precaution Conjunction",
    2
  ],
  [
    "col-298",
    "otherwise",
    "nếu không thì",
    "a connector meaning 'if not', introducing the result of not doing something",
    "You should leave now; otherwise, you will miss the last bus.",
    "Bạn nên đi ngay bây giờ; nếu không thì bạn sẽ lỡ chuyến xe buýt cuối.",
    "You should leave now; _____, you will miss the last bus.",
    [
      "or else",
      "if not"
    ],
    [
      "unless",
      "however",
      "moreover"
    ],
    "B2",
    "Connectors",
    "Condition Connector (adverb)",
    2
  ],
  [
    "col-299",
    "so that",
    "để mà (+ mệnh đề chỉ mục đích)",
    "a conjunction of purpose followed by a clause, often with can/could/will/would",
    "She spoke slowly so that the foreign visitors could understand her.",
    "Cô ấy nói chậm để các vị khách nước ngoài có thể hiểu.",
    "She spoke slowly _____ the foreign visitors could understand her.",
    [
      "in order that"
    ],
    [
      "so as to",
      "in order to",
      "such that"
    ],
    "B2",
    "Connectors",
    "Purpose Conjunction (+ clause)",
    1
  ],
  [
    "col-300",
    "in order to",
    "để (+ động từ nguyên mẫu)",
    "a purpose phrase followed by a bare infinitive",
    "Many students attend evening classes in order to prepare for the national exam.",
    "Nhiều học sinh học lớp buổi tối để chuẩn bị cho kỳ thi quốc gia.",
    "Many students attend evening classes _____ prepare for the national exam.",
    [
      "so as to",
      "to"
    ],
    [
      "so that",
      "in order that",
      "for"
    ],
    "B2",
    "Connectors",
    "Purpose Phrase (+ V)",
    1
  ],
  [
    "col-301",
    "regardless of",
    "bất kể, không phân biệt",
    "a prepositional phrase meaning 'without being affected by'",
    "Everyone deserves equal access to education regardless of their background.",
    "Mọi người đều xứng đáng được tiếp cận giáo dục bình đẳng bất kể hoàn cảnh xuất thân.",
    "Everyone deserves equal access to education _____ their background.",
    [
      "irrespective of",
      "no matter"
    ],
    [
      "regardless",
      "in spite",
      "instead of"
    ],
    "C1",
    "Connectors",
    "Concession Preposition",
    3
  ],
  [
    "col-302",
    "instead of",
    "thay vì (+ danh từ / V-ing)",
    "a prepositional phrase meaning 'in place of'",
    "More people now read the news online instead of buying newspapers.",
    "Ngày nay nhiều người đọc tin tức trực tuyến thay vì mua báo giấy.",
    "More people now read the news online _____ buying newspapers.",
    [
      "rather than",
      "in place of"
    ],
    [
      "instead",
      "in spite of",
      "except"
    ],
    "B2",
    "Connectors",
    "Replacement Preposition",
    2
  ],
  [
    "col-303",
    "as soon as",
    "ngay khi",
    "a time conjunction meaning 'immediately after'",
    "I will send you the results as soon as the teacher announces them.",
    "Mình sẽ gửi kết quả cho bạn ngay khi cô giáo công bố.",
    "I will send you the results _____ the teacher announces them.",
    [
      "the moment",
      "once",
      "immediately after"
    ],
    [
      "as long as",
      "as far as",
      "no sooner"
    ],
    "B2",
    "Connectors",
    "Time Conjunction",
    1
  ],
  [
    "col-304",
    "in other words",
    "nói cách khác",
    "a connector used to explain or restate an idea more simply",
    "The project exceeded its budget; in other words, we spent more than we had planned.",
    "Dự án đã vượt ngân sách; nói cách khác, chúng ta đã chi nhiều hơn dự định.",
    "The project exceeded its budget; _____, we spent more than we had planned.",
    [
      "that is to say",
      "to put it another way"
    ],
    [
      "on the other hand",
      "in another word",
      "for instance"
    ],
    "B2+",
    "Connectors",
    "Clarification Connector",
    2
  ],
  [
    "col-305",
    "for instance",
    "ví dụ, chẳng hạn",
    "a connector used to introduce an example",
    "Small changes can save energy; for instance, switching off lights when leaving a room.",
    "Những thay đổi nhỏ có thể tiết kiệm năng lượng; chẳng hạn, tắt đèn khi rời khỏi phòng.",
    "Small changes can save energy; _____, switching off lights when leaving a room.",
    [
      "for example",
      "such as"
    ],
    [
      "in other words",
      "for instant",
      "as a result"
    ],
    "B2",
    "Connectors",
    "Example Connector",
    1
  ]
];

export const BUILTIN_COLLOCATIONS: Collocation[] = RAW_COLLOCATIONS.map(hydrateTuple);
