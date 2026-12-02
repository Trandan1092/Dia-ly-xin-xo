import { TopicId } from '../types/geo';

export interface GuideTable {
  id: string;
  topicId: TopicId;
  title: string;
  subtitle: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface GuideComparison {
  id: string;
  topicId: TopicId;
  title: string;
  leftTitle: string;
  rightTitle: string;
  rows: Array<{
    criterion: string;
    left: string;
    right: string;
  }>;
}

export interface GuideTheoryQA {
  id: string;
  topicId: TopicId;
  originalLabel: string;
  question: string;
  answer: string;
  keyReason: string;
}

export interface GuideExcerpt {
  id: string;
  topicId: TopicId;
  sectionTitle: string;
  lines: string[];
}

export const GUIDE_TABLES: GuideTable[] = [
  {
    id: 'tbl-world-groups',
    topicId: 1,
    title: 'Tiêu chí phân biệt Nhóm nước Phát triển & Đang phát triển',
    subtitle: 'Tổng hợp từ Câu 1–11 (TN) và Câu 1 (Đúng/Sai)',
    headers: ['Chỉ tiêu', 'Nước phát triển', 'Nước đang phát triển'],
    rows: [
      ['Quy mô GDP & GNI/người', 'GNI bình quân đầu người cao', 'Quy mô GDP trung bình và thấp'],
      ['Cơ cấu GDP theo khu vực', 'KV I rất thấp · KV III rất cao; tập trung kinh tế tri thức', 'Chuyển dịch theo hướng công nghiệp hóa (tăng KV II, III)'],
      ['Dân số & Tuổi thọ', 'Tăng tự nhiên thấp; tuổi thọ trung bình cao', 'Chất lượng sống, tuổi thọ & số năm đi học đang tăng'],
      ['Chỉ số HDI', 'Mức rất cao (sức khỏe, học vấn, thu nhập)', 'Đang cải thiện; GNI cao đơn lẻ chưa chắc là nước phát triển']
    ],
    note: 'HDI đánh giá trên 3 phương diện: Sức khỏe, Học vấn và Thu nhập (không tính diện tích lãnh thổ).'
  },
  {
    id: 'tbl-world-orgs',
    topicId: 1,
    title: 'Các tổ chức quốc tế & vấn đề an ninh toàn cầu',
    subtitle: 'Tổng hợp từ Câu 12–33 (TN) và Câu 2–3 (Đúng/Sai)',
    headers: ['Tổ chức / Vấn đề', 'Vai trò / Đặc điểm chính', 'Ghi chú dễ nhầm'],
    rows: [
      ['WTO (166 thành viên năm 2024)', 'Thương mại toàn cầu; giải quyết tranh chấp; tự do hóa & minh bạch', 'Việt Nam gia nhập 2007 (thứ 150); vẫn có thể gặp kiện TM'],
      ['IMF & WB', 'Ổn định hệ thống tiền tệ và hỗ trợ tài chính toàn cầu', 'Thuộc toàn cầu hóa kinh tế, không phải nhiệm vụ của UN/WTO'],
      ['Liên hợp quốc (UN)', 'Trụ sở tại Niu Oóc; duy trì hòa bình, trật tự & điều hòa quốc tế', 'Không làm nhiệm vụ ổn định tiền tệ quốc tế'],
      ['An ninh truyền thống / phi TT', 'Chiến tranh = truyền thống; An ninh mạng, khí hậu, lương thực, năng lượng = phi TT', 'Năng lượng hóa thạch chiếm tỉ trọng cao nhất; nạn đói nặng nhất ở Đông Phi']
    ]
  },
  {
    id: 'tbl-latam-key',
    topicId: 2,
    title: 'Trọng tâm Tự nhiên & Kinh tế – Xã hội Mỹ La-tinh',
    subtitle: 'Tổng hợp từ Câu 34–53 (TN) và Câu 4 (Đúng/Sai)',
    headers: ['Phương diện', 'Đặc điểm chuẩn theo đề cương', 'Điểm cần lưu ý'],
    rows: [
      ['Vị trí & Phạm vi', 'Nằm hoàn toàn ở bán cầu Tây; giáp Thái Bình Dương & Đại Tây Dương; gần Hoa Kỳ', 'Gồm Mê-hi-cô, Trung & Nam Mỹ, các đảo biển Ca-ri-bê'],
      ['Địa hình & Sông ngòi', 'Sơn nguyên Bra-xin phía đông Nam Mỹ; Trung Mỹ núi cao phía Tây, đồng bằng hẹp phía Đông', 'Sông A-ma-dôn; Đồng bằng A-ma-dôn giá trị đa dạng sinh học cao nhất'],
      ['Khí hậu & Sinh vật', 'Chủ yếu nhiệt đới & cận xích đạo; hoang mạc A-ta-ca-ma khô hạn nhất', 'Rừng tự nhiên > rừng trồng; suy giảm do khai thác quá mức'],
      ['Dân cư & Kinh tế', 'Tỉ lệ dân thành thị cao & tăng nhanh; cơ cấu dân số vàng; chênh lệch giàu nghèo rất lớn', 'Bra-xin GDP hàng đầu; biện pháp: hội nhập, đổi cơ cấu, hướng đến người dân']
    ]
  },
  {
    id: 'tbl-eu-sea',
    topicId: 3,
    title: 'Liên minh châu Âu (EU) & Đông Nam Á – ASEAN',
    subtitle: 'Tổng hợp từ Câu 54–75 (TN) và Câu 5–6 (Đúng/Sai)',
    headers: ['Khu vực / Tổ chức', 'Mốc / Trụ sở / Cơ quan', 'Đặc trưng nổi bật'],
    rows: [
      ['EU (1967 Cộng đồng châu Âu)', 'Trụ sở Brúc-xen (Bỉ); Hội đồng châu Âu đặt định hướng chung', '4 tự do (người, hàng hóa, dịch vụ, tiền vốn); đồng ơ-rô giảm rủi ro chuyển đổi'],
      ['Hạ tầng & Thành viên EU', 'Đường hầm dưới biển Măng-sơ nối Anh – lục địa châu Âu', 'Không phải mọi nước châu Âu đều tham gia; số thành viên thay đổi (Anh rời 2020)'],
      ['Đông Nam Á', 'Dân đông, mật độ cao, cân bằng giới tính, đủ các tôn giáo lớn', 'Động đất do vành đai lửa TBD; bão do áp thấp NĐ; dầu khí thềm lục địa; lúa gạo'],
      ['ASEAN', 'Việt Nam gia nhập năm 1995; ngoại thương hầu hết xuất siêu', 'Mục tiêu: đoàn kết, hợp tác vì ASEAN hòa bình, an ninh, ổn định, cùng phát triển']
    ]
  }
];

export const GUIDE_COMPARISONS: GuideComparison[] = [
  {
    id: 'cmp-global-regional',
    topicId: 1,
    title: 'So sánh Toàn cầu hóa kinh tế và Khu vực hóa kinh tế',
    leftTitle: 'Toàn cầu hóa kinh tế',
    rightTitle: 'Khu vực hóa kinh tế',
    rows: [
      {
        criterion: 'Phạm vi liên kết',
        left: 'Quá trình liên kết các quốc gia trên phạm vi toàn cầu về nhiều mặt (kinh tế, văn hóa, khoa học; không hợp nhất chính trị).',
        right: 'Liên kết kinh tế - thương mại giữa các nước có sự tương đồng với nhau trong một khu vực địa lí.'
      },
      {
        criterion: 'Biểu hiện tiêu biểu',
        left: 'Công ty đa quốc gia chi phối chuỗi giá trị; thương mại điện tử phát triển mạnh; tổ chức WTO, IMF, WB; tiêu chuẩn toàn cầu.',
        right: 'Hình thành các khối liên kết kinh tế khu vực như ASEAN, EU, MERCOSUR...'
      },
      {
        criterion: 'Hệ quả / Thách thức lớn nhất',
        left: 'Hệ quả quan trọng nhất là thúc đẩy sản xuất phát triển.',
        right: 'Vấn đề chủ yếu cần giải quyết là tự chủ về kinh tế và quyền lực quốc gia.'
      }
    ]
  },
  {
    id: 'cmp-latam-subregions',
    topicId: 2,
    title: 'Phân biệt Địa hình Trung Mỹ và Nam Mỹ (Mỹ La-tinh)',
    leftTitle: 'Eo đất Trung Mỹ',
    rightTitle: 'Lục địa Nam Mỹ',
    rows: [
      {
        criterion: 'Đặc điểm địa hình chính',
        left: 'Núi cao chạy dọc phía Tây (hệ thống Coóc-di-e), đồng bằng hẹp ở phía Đông.',
        right: 'Phía tây dãy An-đét cao đồ sộ; ở giữa các đồng bằng rộng lớn (A-ma-dôn, Pam-pa, La Pla-ta, Ô-ri-nô-cô); phía đông là sơn nguyên Bra-xin, Guy-a-na.'
      },
      {
        criterion: 'Khí hậu & Sinh vật nổi bật',
        left: 'Chủ yếu nhiệt đới và cận xích đạo; quần đảo Ăng-ti thuộc xích đạo và cận xích đạo.',
        right: 'Đồng bằng A-ma-dôn nằm trong đới xích đạo và cận xích đạo, rừng nhiệt đới ẩm lớn nhất thế giới; bờ tây có hoang mạc A-ta-ca-ma.'
      }
    ]
  },
  {
    id: 'cmp-eu-freedoms',
    topicId: 3,
    title: 'Phân biệt 4 quyền Tự do lưu thông & Cơ quan EU',
    leftTitle: '4 quyền tự do lưu thông',
    rightTitle: 'Thể chế & Đồng tiền chung',
    rows: [
      {
        criterion: 'Thành phần cốt lõi',
        left: 'Tự do di chuyển (con người: đi lại, cư trú, lựa chọn nơi làm việc), hàng hóa, dịch vụ và tiền vốn.',
        right: 'Hội đồng châu Âu đặt định hướng chung; trụ sở EU đặt tại Brúc-xen (Bỉ); đồng tiền chung ơ-rô giảm rủi ro và chi phí chuyển đổi.'
      },
      {
        criterion: 'Lỗi sai thường gặp',
        left: 'Nhầm dịch vụ kiểm toán / vận tải / thông tin liên lạc thuộc tự do di chuyển (chúng thuộc lưu thông dịch vụ).',
        right: 'Nhầm Cộng đồng châu Âu thành lập năm 1993 (đúng là 1967; năm 1993 đổi tên thành EU).'
      }
    ]
  },
  {
    id: 'cmp-sea-hazards',
    topicId: 4,
    title: 'Phân biệt nguyên nhân Thiên tai & Kinh tế Đông Nam Á',
    leftTitle: 'Tự nhiên & Thiên tai ĐNA',
    rightTitle: 'Dân cư, Kinh tế & ASEAN',
    rows: [
      {
        criterion: 'Đặc trưng then chốt',
        left: 'Kề sát vành đai lửa Thái Bình Dương -> Động đất; vùng hoạt động nhiều áp thấp nhiệt đới -> Bão; thềm lục địa nhiều dầu khí.',
        right: 'Dân đông, mật độ cao, tỉ lệ nam/nữ cân bằng, không phải nước nào cũng dân số già; xuất khẩu > nhập khẩu (xuất siêu); Việt Nam gia nhập ASEAN 1995.'
      }
    ]
  }
];

export const GUIDE_THEORY_QA: GuideTheoryQA[] = [
  {
    id: 'qa-hk1-1',
    topicId: 1,
    originalLabel: 'Câu 6 & Câu 11',
    question: 'Chỉ số phát triển con người (HDI) gồm những tiêu chí nào?',
    answer: 'Sức khỏe, học vấn và thu nhập.',
    keyReason:
      'Diện tích lãnh thổ tự nhiên, sự hài lòng cuộc sống hay tỉ lệ giới tính không thuộc công thức đánh giá HDI.'
  },
  {
    id: 'qa-hk1-2',
    topicId: 1,
    originalLabel: 'Câu 18 & Câu 14',
    question: 'Hiểu đúng về phạm vi các mặt liên kết của Toàn cầu hóa?',
    answer: 'Liên kết trên nhiều mặt (kinh tế, văn hóa, khoa học...), không chỉ một số mặt và không hợp nhất chính trị.',
    keyReason:
      'Câu 14 hỏi toàn cầu hóa không phải về chính trị; Câu 18 chỉ ra phát biểu sai là nói toàn cầu hóa chỉ diễn ra trên "một số mặt".'
  },
  {
    id: 'qa-hk1-3',
    topicId: 1,
    originalLabel: 'Câu 22',
    question: 'Vấn đề chủ yếu cần giải quyết khi tham gia liên kết kinh tế khu vực là gì?',
    answer: 'Tự chủ về kinh tế và quyền lực quốc gia.',
    keyReason:
      'Đây là thách thức đặt ra song song với các lợi ích hợp tác thương mại và mở rộng thị trường.'
  },
  {
    id: 'qa-hk1-4',
    topicId: 2,
    originalLabel: 'Câu 50 & Câu 51',
    question: 'Địa hình Trung Mỹ và giải pháp phát triển kinh tế hiệu quả ở Mỹ La-tinh?',
    answer: 'Trung Mỹ: Núi cao phía Tây, đồng bằng hẹp phía Đông. Kinh tế: Tích cực hội nhập, thay đổi cơ cấu kinh tế, chính sách hướng đến người dân.',
    keyReason:
      'Ghi nhớ cặp từ khóa: "Bra-xin GDP hàng đầu", "A-ma-dôn đa dạng sinh học cao nhất", "chênh lệch giàu nghèo rất lớn".'
  },
  {
    id: 'qa-hk1-5',
    topicId: 3,
    originalLabel: 'Câu 54, 60, 62, 64',
    question: 'Các mốc & đặc trưng cốt lõi của Liên minh châu Âu (EU)?',
    answer: '1967 thành lập Cộng đồng châu Âu; Hội đồng châu Âu đặt định hướng chung; tổ chức khu vực dùng đồng tiền chung; mục tiêu hòa hợp kinh tế, chính trị và xã hội.',
    keyReason:
      'Chú ý phân biệt năm 1967 (EC) với 1993 (đổi tên EU) và nhớ không phải mọi nước châu Âu đều là thành viên EU.'
  },
  {
    id: 'qa-hk1-6',
    topicId: 4,
    originalLabel: 'Câu 69, 70, 74, 75',
    question: 'Phân biệt động đất – bão ở Đông Nam Á và mục tiêu của ASEAN?',
    answer: 'Vành đai lửa TBD -> Động đất; Áp thấp nhiệt đới -> Bão; Việt Nam gia nhập 1995; Mục tiêu ASEAN: đoàn kết, hợp tác vì ASEAN hòa bình, an ninh, ổn định và cùng phát triển.',
    keyReason:
      'Dầu khí là khoáng sản chủ lực vùng thềm lục địa; lúa gạo là cây lương thực truyền thống quan trọng nhất.'
  }
];

export const GUIDE_EXCERPTS: GuideExcerpt[] = [
  {
    id: 'exc-hk1-1',
    topicId: 1,
    sectionTitle: 'Tư liệu chuẩn · Câu 1, 2, 3 Đúng/Sai (Thế giới, WTO/IMF/WB & An ninh)',
    lines: [
      'Phân loại nhóm nước dựa trên GNI/người, cơ cấu kinh tế và HDI (sức khỏe, học vấn, thu nhập). Một nước GNI/người cao chưa chắc thuộc nhóm phát triển nếu cơ cấu kinh tế hoặc HDI chưa đạt.',
      'Đến năm 2024, WTO có 166 thành viên; Việt Nam là thành viên thứ 150 từ năm 2007. IMF giữ vai trò ổn định hệ thống tiền tệ và hỗ trợ tài chính; gia nhập WTO vẫn có rủi ro tranh chấp/kiện thương mại.',
      'Liên hợp quốc là trung tâm điều hòa các nỗ lực quốc tế vì hòa bình và an ninh. Tình trạng mất an ninh toàn cầu ảnh hưởng tới cả nước phát triển và đang phát triển.'
    ]
  },
  {
    id: 'exc-hk1-2',
    topicId: 2,
    sectionTitle: 'Tư liệu chuẩn · Câu 4 Đúng/Sai (Khí hậu & Tự nhiên Mỹ La-tinh)',
    lines: [
      'Lãnh thổ Mỹ La-tinh rộng lớn, trải dài trên nhiều vĩ độ nên thiên nhiên phân hóa Bắc - Nam rõ rệt và có nhiều đới, kiểu khí hậu khác nhau -> nông nghiệp đa dạng.',
      'Đới khí hậu xích đạo và cận xích đạo nằm ở quần đảo Ăng-ti, đồng bằng La-nốt và đồng bằng A-ma-dôn (nóng quanh năm, mưa lớn).',
      'Hoang mạc A-ta-ca-ma là vùng có khí hậu khô hạn nhất Mỹ La-tinh.'
    ]
  },
  {
    id: 'exc-hk1-3',
    topicId: 3,
    sectionTitle: 'Tư liệu chuẩn · Câu 5 Đúng/Sai (Liên minh châu Âu EU)',
    lines: [
      'EU thiết lập thị trường chung (tự do lưu thông người, hàng hóa, dịch vụ, tiền vốn) nhằm tăng cường liên kết giữa các quốc gia thành viên.',
      'Số lượng thành viên EU không giữ nguyên ổn định qua lịch sử (mở rộng nhiều đợt và Anh rời EU năm 2020).',
      'EU là trung tâm kinh tế phát triển hàng đầu thế giới; Cộng hòa Liên bang Đức là một trong những nền kinh tế đứng đầu trong EU.'
    ]
  },
  {
    id: 'exc-hk1-4',
    topicId: 4,
    sectionTitle: 'Tư liệu chuẩn · Câu 6 Đúng/Sai & Kỹ năng xử lý số liệu',
    lines: [
      'Nội thương ĐNA phát triển nhanh với nhiều siêu thị, trung tâm thương mại; ngoại thương đóng vai trò then chốt và hầu hết các nước có trị giá xuất khẩu > nhập khẩu (xuất siêu).',
      'Đa dạng hóa thị trường và mặt hàng xuất khẩu giúp giảm sự lệ thuộc vào một vài đối tác lớn.',
      'Kỹ năng xử lý số liệu (Coming soon, câu chưa được soạn xong): tính mật độ dân số, biên độ nhiệt, quy luật đai cao, tốc độ tăng trưởng, tỉ trọng, quy mô.'
    ]
  }
];
