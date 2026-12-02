import { ExamModeConfig, TopicId, TopicMeta, UpcomingSkillTopic } from '../types/geo';

export const TOPICS: TopicMeta[] = [
  {
    id: 1,
    code: 'CHUYÊN ĐỀ 1',
    shortTitle: 'Thế giới & Toàn cầu hóa',
    title: 'Nhóm nước, Toàn cầu hóa & An ninh toàn cầu',
    mcCount: 33,
    tfCount: 3,
    coordinateTag: '00°N · 00°E',
    summary:
      'Phân biệt nhóm nước phát triển – đang phát triển (GDP, GNI/người, HDI, cơ cấu ngành), xu hướng toàn cầu hóa & khu vực hóa kinh tế (WTO, IMF, WB) và các vấn đề an ninh toàn cầu (Liên hợp quốc, an ninh lương thực, năng lượng, an ninh mạng).'
  },
  {
    id: 2,
    code: 'CHUYÊN ĐỀ 2',
    shortTitle: 'Mỹ La-tinh',
    title: 'Khu vực Mỹ La-tinh (Tự nhiên, Dân cư & Kinh tế)',
    mcCount: 20,
    tfCount: 1,
    coordinateTag: '15°S · 60°W',
    summary:
      'Vị trí tiếp giáp hai đại dương, địa hình sơn nguyên Bra-xin và Trung Mỹ, khí hậu nhiệt đới – cận xích đạo, rừng A-ma-dôn, tỉ lệ đô thị hóa cao, chênh lệch giàu nghèo, Bra-xin và biện pháp phát triển kinh tế.'
  },
  {
    id: 3,
    code: 'CHUYÊN ĐỀ 3',
    shortTitle: 'Liên minh châu Âu (EU)',
    title: 'Liên minh châu Âu (Lịch sử, Thể chế & Thị trường chung)',
    mcCount: 11,
    tfCount: 1,
    coordinateTag: '50°N · 04°E',
    summary:
      'Mốc thành lập 1967, trụ sở Brúc-xen, Hội đồng châu Âu, đường hầm biển Măng-sơ, 4 quyền tự do lưu thông, đồng tiền chung ơ-rô, mục tiêu khái quát và vị thế kinh tế EU.'
  },
  {
    id: 4,
    code: 'CHUYÊN ĐỀ 4',
    shortTitle: 'Đông Nam Á & ASEAN',
    title: 'Khu vực Đông Nam Á & Hiệp hội ASEAN',
    mcCount: 11,
    tfCount: 1,
    coordinateTag: '12°N · 105°E',
    summary:
      'Đặc điểm dân số (đông, mật độ cao, cân bằng giới tính), tôn giáo đa dạng, bão và động đất theo vành đai lửa, tài nguyên dầu khí thềm lục địa, lúa gạo, chuyển dịch kinh tế và Việt Nam gia nhập ASEAN 1995.'
  }
];

export const TOPIC_MAP: Record<TopicId, TopicMeta> = {
  1: TOPICS[0],
  2: TOPICS[1],
  3: TOPICS[2],
  4: TOPICS[3]
};

export const EXAM_MODES: ExamModeConfig[] = [
  {
    id: 'so-gddt-hk1',
    name: 'Kiểu 1 · Theo Sở GD&ĐT (Cuối Kì I)',
    badge: 'CHUẨN SỞ GD&ĐT',
    subtitle: '24 TN (6,0đ) + 4 Đúng/Sai lũy tiến (4,0đ) · 45 phút',
    durationMinutes: 45,
    mcCount: 24,
    tfCount: 4,
    shuffleQuestions: false,
    shuffleOptions: false,
    scoringRuleLabel: 'Đúng/Sai lũy tiến: 1 ý (0,1đ) · 2 ý (0,25đ) · 3 ý (0,5đ) · 4 ý (1,0đ)',
    description:
      'Bám sát cấu trúc đề thi Cuối học kì I của Sở GD&ĐT: 24 câu Trắc nghiệm chọn 1 đáp án (0,25đ/câu) phân bổ đều 4 chuyên đề + 4 bài Trắc nghiệm Đúng/Sai tính điểm lũy tiến theo quy định Bộ GD&ĐT. Phần Xử lý số liệu đang chờ cập nhật (Coming soon).'
  },
  {
    id: 'k12online-hk1',
    name: 'Kiểu 2 · Theo K12Online (Giáo viên)',
    badge: 'CHUẨN K12ONLINE',
    subtitle: '28 TN đảo đáp án (7,0đ) + 3 Đúng/Sai đều (3,0đ) · 45 phút',
    durationMinutes: 45,
    mcCount: 28,
    tfCount: 3,
    shuffleQuestions: true,
    shuffleOptions: true,
    scoringRuleLabel: 'Đảo thứ tự câu + Đảo A/B/C/D · Mỗi ý Đúng/Sai = 0,25đ',
    description:
      'Mô phỏng đúng cách giáo viên ra đề trực tuyến trên K12Online: xáo trộn toàn bộ thứ tự câu hỏi và đảo ngẫu nhiên phương án A/B/C/D ở mỗi lượt làm bài (28 câu TN × 0,25đ + 3 bài Đúng/Sai × 4 ý × 0,25đ) kèm chế độ chống gian lận toàn màn hình.'
  }
];

export const UPCOMING_CALC_SKILLS: UpcomingSkillTopic[] = [
  {
    id: 'sk-density',
    title: 'Tính mật độ dân số',
    formulaHint: 'Mật độ (người/km²) = Số dân / Diện tích',
    unitHint: 'người/km²'
  },
  {
    id: 'sk-temp-range',
    title: 'Tính biên độ nhiệt',
    formulaHint: 'Biên độ nhiệt = Nhiệt độ cao nhất - Nhiệt độ thấp nhất',
    unitHint: '°C'
  },
  {
    id: 'sk-altitude-belt',
    title: 'Quy luật đai cao',
    formulaHint: 'Lên cao 100 m nhiệt độ giảm 0,6°C (sườn đón gió ẩm) hoặc 1°C (sườn khuất gió)',
    unitHint: '°C / m'
  },
  {
    id: 'sk-growth',
    title: 'Tốc độ tăng trưởng',
    formulaHint: 'Tốc độ tăng trưởng (%) = (Giá trị năm sau / Giá trị năm gốc) × 100',
    unitHint: '%'
  },
  {
    id: 'sk-share',
    title: 'Tính tỉ trọng',
    formulaHint: 'Tỉ trọng (%) = (Giá trị thành phần / Tổng giá trị) × 100',
    unitHint: '%'
  },
  {
    id: 'sk-scale',
    title: 'Tính quy mô',
    formulaHint: 'Quy mô = Tổng giá trị các thành phần hoặc (Giá trị TP / Tỉ trọng) × 100',
    unitHint: 'tỉ USD / triệu người...'
  }
];
