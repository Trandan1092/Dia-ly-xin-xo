import React, { useMemo, useState } from 'react';
import { Search, BookOpen, Table2, Columns3, FileText } from 'lucide-react';
import {
  GUIDE_COMPARISONS,
  GUIDE_EXCERPTS,
  GUIDE_TABLES,
  GUIDE_THEORY_QA
} from '../data/studyGuide';
import { TOPIC_MAP } from '../data/topics';
import { TopicId } from '../types/geo';

type GuideSubTab = 'tables' | 'comparisons' | 'qa' | 'excerpts';

export const StudyGuideView: React.FC = () => {
  const [subTab, setSubTab] = useState<GuideSubTab>('tables');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [searchText, setSearchText] = useState('');

  const query = searchText.trim().toLowerCase();

  const filteredTables = useMemo(() => {
    return GUIDE_TABLES.filter((item) => {
      if (topicFilter !== 'all' && item.topicId !== topicFilter) return false;
      if (!query) return true;
      const blob = [item.title, item.subtitle, ...item.headers, ...item.rows.flat()]
        .join(' ')
        .toLowerCase();
      return blob.includes(query);
    });
  }, [topicFilter, query]);

  const filteredComparisons = useMemo(() => {
    return GUIDE_COMPARISONS.filter((item) => {
      if (topicFilter !== 'all' && item.topicId !== topicFilter) return false;
      if (!query) return true;
      const blob = [
        item.title,
        item.leftTitle,
        item.rightTitle,
        ...item.rows.map((r) => `${r.criterion} ${r.left} ${r.right}`)
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(query);
    });
  }, [topicFilter, query]);

  const filteredQA = useMemo(() => {
    return GUIDE_THEORY_QA.filter((item) => {
      if (topicFilter !== 'all' && item.topicId !== topicFilter) return false;
      if (!query) return true;
      return `${item.originalLabel} ${item.question} ${item.answer} ${item.keyReason}`
        .toLowerCase()
        .includes(query);
    });
  }, [topicFilter, query]);

  const filteredExcerpts = useMemo(() => {
    return GUIDE_EXCERPTS.filter((item) => {
      if (topicFilter !== 'all' && item.topicId !== topicFilter) return false;
      if (!query) return true;
      return `${item.sectionTitle} ${item.lines.join(' ')}`.toLowerCase().includes(query);
    });
  }, [topicFilter, query]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#C85A32] dark:text-[#F59E0B]">
              Nguồn đóng duy nhất · Nội dung ôn thi Cuối Kì I Khối 11 (75 TN + 6 Đúng/Sai)
            </p>
            <h1 className="font-display text-2xl font-bold text-[#142328] dark:text-[#E7F2F4] mt-1">
              Đề cương ôn tập HKI &amp; Tra cứu trọng tâm
            </h1>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-[#5C7077] dark:text-[#7898A1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm từ khóa (WTO, Bra-xin, 1967, 1995...)"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077] dark:placeholder:text-[#7898A1] focus:outline-none focus:border-[#0F4C5C] dark:focus:border-[#14B8A6]"
            />
          </div>
        </div>

        {/* Sub-tabs & Topic filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-[#BFCBCE] dark:border-[#1E414B]">
          <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
            {(
              [
                { id: 'tables', label: 'Bảng tổng hợp trọng tâm', Icon: Table2 },
                { id: 'comparisons', label: 'So sánh khái niệm & vùng', Icon: Columns3 },
                { id: 'qa', label: 'Chốt nhanh dễ nhầm', Icon: BookOpen },
                { id: 'excerpts', label: 'Tóm tắt tư liệu Đúng/Sai', Icon: FileText }
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                      : 'text-[#3E5259] dark:text-[#A9C4CB] hover:text-[#142328] dark:hover:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 1, 2, 3, 4] as const).map((t) => {
              const active = topicFilter === t;
              return (
                <button
                  key={String(t)}
                  type="button"
                  onClick={() => setTopicFilter(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C85A32] dark:bg-[#D97706] border-[#C85A32] dark:border-[#D97706] text-[#EFF3F4]'
                      : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                  }`}
                >
                  {t === 'all' ? 'Tất cả chuyên đề' : TOPIC_MAP[t].shortTitle}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content Area */}
      {subTab === 'tables' && (
        <div className="space-y-5">
          {filteredTables.length === 0 ? (
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-8 text-center text-sm text-[#5C7077] dark:text-[#7898A1]">
              Không tìm thấy bảng trọng tâm khớp với bộ lọc hiện tại.
            </div>
          ) : (
            filteredTables.map((tbl) => (
              <div
                key={tbl.id}
                className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-3"
              >
                <div>
                  <p className="text-xs text-[#C85A32] dark:text-[#F59E0B] font-medium">
                    {TOPIC_MAP[tbl.topicId].code} · {TOPIC_MAP[tbl.topicId].shortTitle}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4] mt-0.5">
                    {tbl.title}
                  </h2>
                  <p className="text-xs text-[#5C7077] dark:text-[#7898A1] mt-0.5">{tbl.subtitle}</p>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[#BFCBCE] dark:border-[#1E414B]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#DAE2E5] dark:bg-[#0B1B20] text-[#142328] dark:text-[#E7F2F4]">
                        {tbl.headers.map((h) => (
                          <th
                            key={h}
                            className="px-4 py-2.5 font-semibold text-xs border-b border-[#BFCBCE] dark:border-[#1E414B]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#BFCBCE] dark:divide-[#1E414B] bg-[#E6ECEE] dark:bg-[#0F2329]">
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#EFF3F4]/70 dark:hover:bg-[#132C33]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-2.5 text-xs sm:text-sm ${
                                cIdx === 0
                                  ? 'font-semibold text-[#142328] dark:text-[#E7F2F4]'
                                  : 'text-[#3E5259] dark:text-[#A9C4CB]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {tbl.note && (
                  <p className="text-xs text-[#5C7077] dark:text-[#7898A1] italic">{tbl.note}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'comparisons' && (
        <div className="space-y-5">
          {filteredComparisons.length === 0 ? (
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-8 text-center text-sm text-[#5C7077] dark:text-[#7898A1]">
              Không tìm thấy bảng so sánh khớp với bộ lọc hiện tại.
            </div>
          ) : (
            filteredComparisons.map((cmp) => (
              <div
                key={cmp.id}
                className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-3"
              >
                <p className="text-xs text-[#C85A32] dark:text-[#F59E0B] font-medium">
                  {TOPIC_MAP[cmp.topicId].code} · {TOPIC_MAP[cmp.topicId].shortTitle}
                </p>
                <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                  {cmp.title}
                </h2>
                <div className="overflow-x-auto rounded-lg border border-[#BFCBCE] dark:border-[#1E414B]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#DAE2E5] dark:bg-[#0B1B20] text-[#142328] dark:text-[#E7F2F4] text-xs">
                        <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B] w-1/5">
                          Tiêu chí
                        </th>
                        <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B] w-2/5 text-[#0F4C5C] dark:text-[#2DD4BF]">
                          {cmp.leftTitle}
                        </th>
                        <th className="px-4 py-2.5 font-semibold border-b border-[#BFCBCE] dark:border-[#1E414B] w-2/5 text-[#C85A32] dark:text-[#F59E0B]">
                          {cmp.rightTitle}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#BFCBCE] dark:divide-[#1E414B] bg-[#E6ECEE] dark:bg-[#0F2329]">
                      {cmp.rows.map((r, i) => (
                        <tr key={i}>
                          <td className="px-4 py-3 text-xs sm:text-sm font-semibold text-[#142328] dark:text-[#E7F2F4] align-top">
                            {r.criterion}
                          </td>
                          <td className="px-4 py-3 text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed align-top">
                            {r.left}
                          </td>
                          <td className="px-4 py-3 text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed align-top">
                            {r.right}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'qa' && (
        <div className="space-y-3">
          {filteredQA.length === 0 ? (
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-8 text-center text-sm text-[#5C7077] dark:text-[#7898A1]">
              Không tìm thấy câu hỏi lý thuyết khớp với bộ lọc hiện tại.
            </div>
          ) : (
            filteredQA.map((qa) => (
              <article
                key={qa.id}
                className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5 space-y-2"
              >
                <div className="text-xs text-[#C85A32] dark:text-[#F59E0B] font-mono-tabular font-semibold">
                  {qa.originalLabel} · {TOPIC_MAP[qa.topicId].shortTitle}
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-[#142328] dark:text-[#E7F2F4]">
                  {qa.question}
                </h3>
                <div className="p-3 rounded-lg bg-[#D7ECE5] dark:bg-[#134E4A]/50 border border-[#11694E]/30 dark:border-[#14B8A6]/40 text-xs sm:text-sm">
                  <span className="font-semibold text-[#11694E] dark:text-[#5EEAD4]">
                    Đáp án chuẩn:{' '}
                  </span>
                  <span className="font-semibold text-[#142328] dark:text-[#E7F2F4]">
                    {qa.answer}
                  </span>
                  <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] mt-1">{qa.keyReason}</p>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {subTab === 'excerpts' && (
        <div className="space-y-5">
          {filteredExcerpts.length === 0 ? (
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-8 text-center text-sm text-[#5C7077] dark:text-[#7898A1]">
              Không tìm thấy trích dẫn khớp với bộ lọc hiện tại.
            </div>
          ) : (
            filteredExcerpts.map((exc) => (
              <section
                key={exc.id}
                className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                    {exc.sectionTitle}
                  </h2>
                  <span className="font-mono-tabular text-xs text-[#5C7077] dark:text-[#7898A1] shrink-0">
                    {TOPIC_MAP[exc.topicId].mcCount} TN · {TOPIC_MAP[exc.topicId].tfCount} Đ/S
                  </span>
                </div>
                <ul className="space-y-2">
                  {exc.lines.map((line, i) => (
                    <li
                      key={i}
                      className="p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-xs sm:text-sm text-[#142328] dark:text-[#E7F2F4] leading-relaxed"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
};
