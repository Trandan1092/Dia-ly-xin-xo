import React, { useState } from 'react';
import {
  Play,
  ArrowRight,
  Compass,
  Clock,
  CheckCircle2,
  Layers,
  ListChecks,
  Calculator,
  X
} from 'lucide-react';
import { CALC_COMING_SOON_MESSAGE } from '../data/calcQuestions';
import { MC_QUESTIONS } from '../data/mcQuestions';
import { TF_QUESTIONS } from '../data/tfQuestions';
import { EXAM_MODES, TOPICS } from '../data/topics';
import {
  ActiveExamSession,
  ExamAttempt,
  ExamModeId,
  PracticeProgress,
  TopicId
} from '../types/geo';

interface DashboardViewProps {
  practice: PracticeProgress;
  activeExam: ActiveExamSession | null;
  examHistory: ExamAttempt[];
  selectedMode: ExamModeId;
  onSelectMode: (mode: ExamModeId) => void;
  onStartExam: (mode: ExamModeId) => void;
  onResumeExam: () => void;
  onStartPractice: (
    topicFilter?: TopicId | 'all',
    section?: 'mc' | 'tf' | 'calc'
  ) => void;
  onOpenGuide: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  practice,
  activeExam,
  examHistory,
  selectedMode,
  onSelectMode,
  onStartExam,
  onResumeExam,
  onStartPractice,
  onOpenGuide
}) => {
  const [launchModalOpen, setLaunchModalOpen] = useState(false);

  const mcCheckedIds = Object.keys(practice.mcChecked).filter((id) => practice.mcChecked[id]);
  const mcCorrectCount = mcCheckedIds.filter((id) => {
    const q = MC_QUESTIONS.find((item) => item.id === id);
    return q && practice.mcSelected[id] === q.correctIndex;
  }).length;
  const mcAccuracy =
    mcCheckedIds.length > 0 ? Math.round((mcCorrectCount / mcCheckedIds.length) * 100) : 0;

  const tfCheckedCount = TF_QUESTIONS.filter((tf) => practice.tfChecked[tf.id]).length;
  const tfRightStatements = TF_QUESTIONS.reduce((acc, tf) => {
    if (!practice.tfChecked[tf.id]) return acc;
    const sel = practice.tfSelected[tf.id] || {};
    return acc + tf.statements.filter((s) => sel[s.key] === s.isTrue).length;
  }, 0);

  const latestAttempt = examHistory.length > 0 ? examHistory[0] : null;

  const getTopicMastery = (topicId: TopicId) => {
    const topicMc = MC_QUESTIONS.filter((q) => q.topicId === topicId);
    const totalItems = topicMc.length;
    const doneCount = topicMc.filter((q) => practice.mcChecked[q.id]).length;
    const rightCount = topicMc.filter(
      (q) => practice.mcChecked[q.id] && practice.mcSelected[q.id] === q.correctIndex
    ).length;
    const percent = totalItems > 0 ? Math.round((rightCount / totalItems) * 100) : 0;
    return { percent, doneCount, rightCount, totalItems };
  };

  const currentModeObj = EXAM_MODES.find((m) => m.id === selectedMode) || EXAM_MODES[0];

  return (
    <div className="space-y-8">
      {/* Cartographic Map Sheet Hero */}
      <section className="relative bg-[#EFF3F4]/90 dark:bg-[#0F2329]/88 backdrop-blur-md border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-6 sm:p-8 overflow-hidden">
        <span aria-hidden="true" className="absolute top-2 left-2 font-mono-tabular text-[10px] text-[#5C7077] dark:text-[#7898A1]">
          + 20°N
        </span>
        <span aria-hidden="true" className="absolute top-2 right-2 font-mono-tabular text-[10px] text-[#5C7077] dark:text-[#7898A1]">
          105°E +
        </span>
        <span aria-hidden="true" className="absolute bottom-2 left-2 font-mono-tabular text-[10px] text-[#5C7077] dark:text-[#7898A1]">
          + 15°S
        </span>
        <span aria-hidden="true" className="absolute bottom-2 right-2 font-mono-tabular text-[10px] text-[#5C7077] dark:text-[#7898A1]">
          60°W +
        </span>

        <div
          aria-hidden="true"
          className="hidden sm:flex items-center justify-between px-10 pb-3 mb-4 border-b border-dashed border-[#BFCBCE] dark:border-[#1E414B] font-mono-tabular text-[11px] text-[#5C7077] dark:text-[#7898A1] gap-4"
        >
          <span>1. THẾ GIỚI &amp; TOÀN CẦU HÓA (33)</span>
          <span>2. MỸ LA-TINH (20)</span>
          <span>3. EU (11)</span>
          <span>4. ĐÔNG NAM Á (11) · 6 ĐÚNG/SAI</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-2">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#C85A32] dark:text-[#F59E0B] tracking-wide">
              Nội dung ôn thi Cuối Học Kì I (HKI) · Khối 11 · K12Online &amp; Sở GD&amp;ĐT
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#142328] dark:text-[#E7F2F4] tracking-tight leading-tight text-balance">
              Ôn thi Cuối Kì I Địa Lý 11 — Chuẩn Sở GD&amp;ĐT &amp; K12Online
            </h1>
            <p className="text-sm sm:text-base text-[#3E5259] dark:text-[#A9C4CB] max-w-2xl leading-relaxed">
              Sử dụng trọn vẹn 75 câu trắc nghiệm chọn 1 đáp án và 6 bài Trắc nghiệm Đúng/Sai nguyên văn từ đề cương HKI Khối 11, hỗ trợ 2 kiểu thi thử (Theo Sở GD&amp;ĐT và Chuẩn giáo viên K12Online) kèm phòng thi toàn màn hình chống gian lận.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {activeExam ? (
                <button
                  type="button"
                  onClick={onResumeExam}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C85A32] hover:bg-[#B24E2A] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-[#EFF3F4] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>Tiếp tục bài thi HKI đang làm</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLaunchModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0F4C5C] hover:bg-[#156073] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Thi thử Cuối Kì I ngay</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onStartPractice('all', 'mc')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <Layers className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" aria-hidden="true" />
                <span>Luyện 75 câu TN</span>
              </button>

              <button
                type="button"
                onClick={() => onStartPractice('all', 'tf')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <ListChecks className="w-4 h-4 text-[#C85A32] dark:text-[#F59E0B]" aria-hidden="true" />
                <span>Luyện 6 Đúng/Sai</span>
              </button>

              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 px-3 py-3 rounded-lg text-sm font-medium text-[#0F4C5C] dark:text-[#2DD4BF] hover:bg-[#E2E8EA] dark:hover:bg-[#132C33] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>Xem Đề cương</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 2-Mode Exam Style Selector */}
          <div className="lg:col-span-5 bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[#142328] dark:text-[#E7F2F4]">
                Chọn kiểu đề thi Cuối Kì I (45 phút)
              </h2>
              <span className="font-mono-tabular text-xs text-[#5C7077] dark:text-[#7898A1]">
                75 TN + 6 Đ/S
              </span>
            </div>

            <div className="space-y-2.5">
              {EXAM_MODES.map((mode) => {
                const isSelected = selectedMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onSelectMode(mode.id)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFF3F4] dark:bg-[#132C33] border-[#0F4C5C] dark:border-[#14B8A6]'
                        : 'bg-[#E6ECEE] dark:bg-[#0F2329] border-[#BFCBCE] dark:border-[#1E414B] hover:bg-[#EFF3F4] dark:hover:bg-[#132C33]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-[#142328] dark:text-[#E7F2F4]">
                        {mode.name}
                      </span>
                      <span
                        className={`font-mono-tabular text-[11px] font-semibold shrink-0 ${
                          isSelected
                            ? 'text-[#0F4C5C] dark:text-[#2DD4BF]'
                            : 'text-[#5C7077] dark:text-[#7898A1]'
                        }`}
                      >
                        {isSelected ? 'Đang chọn' : 'Chọn'}
                      </span>
                    </div>
                    <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] mt-1">
                      {mode.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => (activeExam ? onResumeExam() : setLaunchModalOpen(true))}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F4C5C] hover:bg-[#156073] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold transition-colors cursor-pointer"
            >
              {activeExam ? 'Quay lại bài thi đang diễn ra' : `Bắt đầu thi: ${currentModeObj.name}`}
            </button>
          </div>
        </div>
      </section>

      {/* Live Stats Row */}
      <section aria-label="Thống kê luyện tập hiện tại" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#5C7077] dark:text-[#7898A1] font-medium">
            Chính xác TN 1 đáp án ({MC_QUESTIONS.length} câu)
          </p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
            {mcAccuracy}%
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-[#3E5259] dark:text-[#A9C4CB]">
            {mcCorrectCount}/{mcCheckedIds.length} câu đã kiểm tra
          </p>
        </div>

        <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#5C7077] dark:text-[#7898A1] font-medium">
            Luyện TN Đúng / Sai ({TF_QUESTIONS.length} bài)
          </p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#11694E] dark:text-[#34D399]">
            {tfCheckedCount}/{TF_QUESTIONS.length}
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-[#3E5259] dark:text-[#A9C4CB]">
            Đúng {tfRightStatements}/{tfCheckedCount * 4} ý đã kiểm tra
          </p>
        </div>

        <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#5C7077] dark:text-[#7898A1] font-medium">
            Tiến độ {MC_QUESTIONS.length} câu đề cương
          </p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#142328] dark:text-[#E7F2F4]">
            {mcCheckedIds.length}/{MC_QUESTIONS.length}
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-[#3E5259] dark:text-[#A9C4CB]">
            {practice.wrongQueue.length} câu cần ôn lại
          </p>
        </div>

        <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5">
          <p className="text-xs text-[#5C7077] dark:text-[#7898A1] font-medium">
            Điểm thi Cuối Kì I gần nhất
          </p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#C85A32] dark:text-[#F59E0B]">
            {latestAttempt ? `${latestAttempt.totalScore}đ` : '—'}
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-[#3E5259] dark:text-[#A9C4CB]">
            {examHistory.length} lượt thi đã lưu
          </p>
        </div>
      </section>

      {/* 4 HKI Topic Atlas Cards */}
      <section aria-label="Nội dung ôn tập theo đề cương HKI" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#142328] dark:text-[#E7F2F4]">
              4 Chuyên đề trọng tâm Ôn thi Cuối Kì I (75 câu TN + 6 câu Đúng/Sai)
            </h2>
            <p className="text-sm text-[#3E5259] dark:text-[#A9C4CB]">
              Giữ nguyên 100% nội dung câu hỏi trong đề cương ôn thi HKI Khối 11.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOPICS.map((topic) => {
            const mastery = getTopicMastery(topic.id);
            return (
              <article
                key={topic.id}
                className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5C7077] dark:text-[#7898A1] font-mono-tabular">
                    <span>{topic.code}</span>
                    <span className="font-semibold text-[#C85A32] dark:text-[#F59E0B]">
                      {topic.mcCount} TN · {topic.tfCount} Đ/S
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                    {topic.shortTitle}
                  </h3>

                  <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                    {topic.summary}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#BFCBCE] dark:border-[#1E414B]">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#3E5259] dark:text-[#A9C4CB] font-medium">
                        Đã thuộc đúng
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                        {mastery.rightCount}/{mastery.totalItems} ({mastery.percent}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#DAE2E5] dark:bg-[#0B1B20] overflow-hidden">
                      <div
                        className="h-full bg-[#0F4C5C] dark:bg-[#14B8A6] rounded-full transition-all duration-300"
                        style={{ width: `${mastery.percent}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartPractice(topic.id, 'mc')}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#0F4C5C] dark:hover:bg-[#14B8A6] text-[#142328] dark:text-[#E7F2F4] hover:text-[#EFF3F4] dark:hover:text-[#042F2E] border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Luyện ({topic.mcCount} câu)</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Dedicated True/False & Coming Soon Calculation Card */}
        <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#C85A32] dark:text-[#F59E0B]">
              Phần II &amp; Phần Kỹ năng xử lý số liệu trong đề cương HKI
            </p>
            <h3 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
              6 Bài Trắc nghiệm Đúng / Sai &amp; Kỹ năng tính toán ({CALC_COMING_SOON_MESSAGE})
            </h3>
            <p className="text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB]">
              Luyện đủ 6 bài Đúng/Sai theo tư liệu chuẩn Sở GD&amp;ĐT &amp; K12Online. Phần tính toán (mật độ dân số, biên độ nhiệt, đai cao, tăng trưởng, tỉ trọng, quy mô): {CALC_COMING_SOON_MESSAGE}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onStartPractice('all', 'tf')}
              className="px-4 py-2.5 rounded-lg bg-[#0F4C5C] hover:bg-[#156073] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px] whitespace-nowrap"
            >
              Luyện 6 câu Đúng/Sai
            </button>
            <button
              type="button"
              onClick={() => onStartPractice('all', 'calc')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4] text-xs font-semibold cursor-pointer min-h-[40px] whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5 text-[#C85A32] dark:text-[#F59E0B]" aria-hidden="true" />
              <span>Xử lý số liệu · Coming soon</span>
            </button>
          </div>
        </div>
      </section>

      {/* Launch Exam Modal */}
      {launchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142328]/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="launch-exam-title"
        >
          <div className="w-full max-w-xl bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#C85A32] dark:text-[#F59E0B]">
                  Phòng thi Cuối Kì I · Rút từ 75 câu TN + 6 câu Đúng/Sai
                </p>
                <h2
                  id="launch-exam-title"
                  className="font-display text-xl font-bold text-[#142328] dark:text-[#E7F2F4] mt-1"
                >
                  Chọn kiểu đề thi &amp; Bắt đầu Toàn màn hình
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLaunchModalOpen(false)}
                className="p-2 rounded-lg text-[#5C7077] dark:text-[#7898A1] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] cursor-pointer"
                aria-label="Đóng hộp thoại"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {EXAM_MODES.map((mode) => {
                const active = selectedMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onSelectMode(mode.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E2E8EA] dark:bg-[#132C33] border-[#0F4C5C] dark:border-[#14B8A6]'
                        : 'bg-[#E6ECEE] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] hover:bg-[#E2E8EA] dark:hover:bg-[#132C33]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#142328] dark:text-[#E7F2F4]">
                        {mode.name}
                      </span>
                      {active && (
                        <CheckCircle2 className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] mt-1 leading-relaxed">
                      {mode.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-lg bg-[#F2E5D2] dark:bg-[#3B2608] border border-[#B47B2B]/40 text-xs text-[#94520A] dark:text-[#FDE68A] leading-relaxed">
              Quy chế phòng thi nghiêm ngặt: Hệ thống tự động mở Toàn màn hình, che mờ đề nếu thoát toàn màn hình, khóa sao chép/chuột phải/in trang và tự động nộp bài nếu rời tab hoặc thu hẹp cửa sổ quá 3 lần.
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setLaunchModalOpen(false)}
                className="px-4 py-2.5 rounded-lg border border-[#BFCBCE] dark:border-[#1E414B] bg-[#E2E8EA] dark:bg-[#0B1B20] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] cursor-pointer min-h-[40px]"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  setLaunchModalOpen(false);
                  onStartExam(selectedMode);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0F4C5C] hover:bg-[#156073] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px]"
              >
                Vào phòng thi ({currentModeObj.durationMinutes}:00)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
