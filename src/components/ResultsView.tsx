import React, { useState } from 'react';
import {
  RotateCcw,
  Compass,
  Play,
  AlertTriangle,
  Award,
  TrendingUp
} from 'lucide-react';
import { CALC_COMING_SOON_MESSAGE } from '../data/calcQuestions';
import { MC_QUESTIONS } from '../data/mcQuestions';
import { TF_QUESTIONS } from '../data/tfQuestions';
import { EXAM_MODES, TOPICS } from '../data/topics';
import { ExamAttempt, PracticeProgress, TopicId } from '../types/geo';

interface ResultsViewProps {
  practice: PracticeProgress;
  examHistory: ExamAttempt[];
  onPracticeTopic: (topicId: TopicId) => void;
  onGoExam: () => void;
  onInspectAttempt: (attempt: ExamAttempt) => void;
  onResetAll: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  practice,
  examHistory,
  onPracticeTopic,
  onGoExam,
  onInspectAttempt,
  onResetAll
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const topicStats = TOPICS.map((topic) => {
    const mcs = MC_QUESTIONS.filter((q) => q.topicId === topic.id);
    const total = mcs.length;

    let done = 0;
    let right = 0;
    mcs.forEach((q) => {
      if (practice.mcChecked[q.id]) {
        done += 1;
        if (practice.mcSelected[q.id] === q.correctIndex) right += 1;
      }
    });

    const mastery = total > 0 ? Math.round((right / total) * 100) : 0;
    return { topic, done, right, total, mastery };
  });

  const totalRightMC = topicStats.reduce((s, t) => s + t.right, 0);
  const overallMastery = Math.round((totalRightMC / MC_QUESTIONS.length) * 100);

  const tfDone = TF_QUESTIONS.filter((tf) => practice.tfChecked[tf.id]).length;
  const tfRightStatements = TF_QUESTIONS.reduce((acc, tf) => {
    if (!practice.tfChecked[tf.id]) return acc;
    const sel = practice.tfSelected[tf.id] || {};
    return acc + tf.statements.filter((s) => sel[s.key] === s.isTrue).length;
  }, 0);

  const weakestTopic = [...topicStats].sort((a, b) => a.mastery - b.mastery)[0];

  const averageScore =
    examHistory.length > 0
      ? (
          examHistory.reduce((acc, item) => acc + item.totalScore, 0) / examHistory.length
        ).toFixed(2)
      : '—';

  const bestScore =
    examHistory.length > 0
      ? Math.max(...examHistory.map((item) => item.totalScore)).toFixed(2)
      : '—';

  return (
    <div className="space-y-6">
      <section className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#C85A32] dark:text-[#F59E0B]">
              Lưu trữ riêng theo tài khoản học sinh (localStorage)
            </p>
            <h1 className="font-display text-2xl font-bold text-[#142328] dark:text-[#E7F2F4] mt-1">
              Tổng kết tiến độ Ôn thi HKI &amp; Lịch sử làm bài
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onGoExam}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C5C] hover:bg-[#156073] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thi Cuối Kì I mới</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F3DFDF] dark:bg-[#451A1A] hover:bg-[#EBD0D0] dark:hover:bg-[#5C2323] border border-[#B02A2A]/40 dark:border-[#F87171]/40 text-[#B02A2A] dark:text-[#FECACA] text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Đặt lại tiến độ</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          <div className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
            <p className="text-xs text-[#5C7077] dark:text-[#7898A1]">
              Thuộc đúng {MC_QUESTIONS.length} câu TN
            </p>
            <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
              {overallMastery}%
            </p>
            <p className="text-[11px] font-mono-tabular text-[#5C7077] dark:text-[#7898A1] mt-0.5">
              {totalRightMC}/{MC_QUESTIONS.length} câu đúng
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
            <p className="text-xs text-[#5C7077] dark:text-[#7898A1]">
              Luyện TN Đúng / Sai ({TF_QUESTIONS.length} bài)
            </p>
            <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-[#11694E] dark:text-[#34D399]">
              {tfDone}/{TF_QUESTIONS.length}
            </p>
            <p className="text-[11px] font-mono-tabular text-[#5C7077] dark:text-[#7898A1] mt-0.5">
              Đúng {tfRightStatements}/{tfDone * 4} ý · Số liệu: Coming soon
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
            <p className="text-xs text-[#5C7077] dark:text-[#7898A1]">Điểm trung bình HKI</p>
            <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-[#142328] dark:text-[#E7F2F4]">
              {averageScore}
            </p>
            <p className="text-[11px] font-mono-tabular text-[#5C7077] dark:text-[#7898A1] mt-0.5">
              {examHistory.length} lượt thi
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
            <p className="text-xs text-[#5C7077] dark:text-[#7898A1]">Điểm cao nhất</p>
            <p className="mt-1.5 font-mono-tabular text-2xl font-bold text-[#C85A32] dark:text-[#F59E0B]">
              {bestScore}
            </p>
            <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1] mt-0.5 truncate">
              Tính toán: {CALC_COMING_SOON_MESSAGE}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A32] dark:text-[#F59E0B]">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>Đề xuất ôn tập ưu tiên</span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
            {weakestTopic.topic.title} (Đạt {weakestTopic.mastery}%)
          </h2>
          <p className="text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB]">
            Bạn đã đúng {weakestTopic.right}/{weakestTopic.total} câu ở chuyên đề này. Hãy ôn lại để nắm chắc toàn bộ {MC_QUESTIONS.length} câu trong đề cương HKI.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onPracticeTopic(weakestTopic.topic.id)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F4C5C] hover:bg-[#156073] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
        >
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>Luyện {weakestTopic.topic.shortTitle}</span>
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {topicStats.map(({ topic, done, right, total, mastery }) => (
          <div
            key={topic.id}
            className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-semibold text-[#142328] dark:text-[#E7F2F4] truncate">
                {topic.shortTitle}
              </span>
              <span className="font-mono-tabular text-[#C85A32] dark:text-[#F59E0B] font-semibold shrink-0">
                {total} câu
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#DAE2E5] dark:bg-[#0B1B20] overflow-hidden">
              <div
                className="h-full bg-[#0F4C5C] dark:bg-[#14B8A6] rounded-full"
                style={{ width: `${mastery}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#5C7077] dark:text-[#7898A1]">
              <span>
                Đúng: {right}/{total} ({mastery}%)
              </span>
              <span>
                Đã làm {done}/{total}
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#0F4C5C] dark:text-[#2DD4BF]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
            Lịch sử các lượt thi Cuối Kì I
          </h2>
        </div>

        {examHistory.length === 0 ? (
          <div className="p-8 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-center space-y-2">
            <p className="text-sm font-medium text-[#142328] dark:text-[#E7F2F4]">
              Chưa có lượt thi Cuối Kì I nào được lưu
            </p>
            <p className="text-xs text-[#5C7077] dark:text-[#7898A1]">
              Hãy vào mục Thi Cuối Kì I để thử sức với đề Sở GD&amp;ĐT hoặc đề K12Online.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[#BFCBCE] dark:border-[#1E414B]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#DAE2E5] dark:bg-[#0B1B20] text-[#142328] dark:text-[#E7F2F4] text-xs">
                  <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B]">
                    Thời điểm
                  </th>
                  <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B]">
                    Kiểu đề
                  </th>
                  <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B]">
                    TN / Đúng-Sai
                  </th>
                  <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B]">
                    Vi phạm
                  </th>
                  <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B]">
                    Tổng điểm
                  </th>
                  <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B]">
                    Chi tiết
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#BFCBCE] dark:divide-[#1E414B] bg-[#E6ECEE] dark:bg-[#0F2329]">
                {examHistory.map((item) => {
                  const modeName = EXAM_MODES.find((m) => m.id === item.mode)?.name || item.mode;
                  const dt = new Date(item.completedAt);
                  const dateLabel = `${dt.toLocaleDateString('vi-VN')} ${dt.toLocaleTimeString(
                    'vi-VN',
                    { hour: '2-digit', minute: '2-digit' }
                  )}`;
                  const mins = Math.floor(item.durationSecondsUsed / 60);
                  const secs = item.durationSecondsUsed % 60;

                  return (
                    <tr key={item.id} className="hover:bg-[#EFF3F4]/70 dark:hover:bg-[#132C33]">
                      <td className="px-4 py-3 text-xs font-mono-tabular text-[#3E5259] dark:text-[#A9C4CB]">
                        <div>{dateLabel}</div>
                        <div className="text-[11px] text-[#5C7077] dark:text-[#7898A1]">
                          Thời gian: {mins}p{secs.toString().padStart(2, '0')}s
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#142328] dark:text-[#E7F2F4]">
                        {modeName}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono-tabular text-[#3E5259] dark:text-[#A9C4CB]">
                        TN: {item.mcScore}/{item.mcMax}đ · Đ/S: {item.tfScore}/{item.tfMax}đ
                      </td>
                      <td className="px-4 py-3 text-xs font-mono-tabular">
                        <span
                          className={
                            item.violations > 0
                              ? 'text-[#B02A2A] dark:text-[#FCA5A5] font-semibold'
                              : 'text-[#11694E] dark:text-[#34D399]'
                          }
                        >
                          {item.violations}/3
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono-tabular text-sm font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
                        {item.totalScore} / 10
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onInspectAttempt(item)}
                          className="px-3 py-1.5 rounded-md bg-[#EFF3F4] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] hover:bg-[#0F4C5C] dark:hover:bg-[#14B8A6] hover:text-[#EFF3F4] dark:hover:text-[#042F2E] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Xem lại bài
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142328]/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
        >
          <div className="w-full max-w-md bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#B02A2A] dark:text-[#FCA5A5] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2
                  id="reset-confirm-title"
                  className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]"
                >
                  Xác nhận xóa toàn bộ dữ liệu đã lưu?
                </h2>
                <p className="text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                  Thao tác này sẽ đặt lại tiến độ 75 câu trắc nghiệm, 6 bài Đúng/Sai và lịch sử thi Cuối Kì I của tài khoản hiện tại.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] cursor-pointer min-h-[40px]"
              >
                Giữ lại dữ liệu
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  onResetAll();
                }}
                className="px-4 py-2 rounded-lg bg-[#B02A2A] hover:bg-[#922020] text-[#EFF3F4] text-xs font-semibold cursor-pointer min-h-[40px]"
              >
                Xóa &amp; Đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
