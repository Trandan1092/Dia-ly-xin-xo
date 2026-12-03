import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Grid3X3,
  ChevronDown,
  ChevronUp,
  Eye,
  BookMarked,
  Calculator,
  Layers,
  ListChecks,
  Clock3,
  Shuffle,
  RotateCcw
} from 'lucide-react';
import { CALC_COMING_SOON_MESSAGE } from '../data/calcQuestions';
import { MC_QUESTIONS } from '../data/mcQuestions';
import { TF_QUESTIONS } from '../data/tfQuestions';
import { TOPIC_MAP, UPCOMING_CALC_SKILLS } from '../data/topics';
import {
  MCQuestion,
  PracticeProgress,
  StatementKey,
  TopicId,
  TrueFalseQuestion
} from '../types/geo';
import { computeProgressiveTFScore } from '../utils/examGenerator';
import { VisualStageSVG } from './VisualStageSVG';

export type PracticeSection = 'mc' | 'tf' | 'calc';

interface PracticeViewProps {
  practice: PracticeProgress;
  initialTopicFilter?: TopicId | 'all';
  initialSection?: PracticeSection;
  onUpdatePractice: (updater: (prev: PracticeProgress) => PracticeProgress) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const DEFAULT_OPTION_ORDER: [number, number, number, number] = [0, 1, 2, 3];

function hashSeedKey(seed: number, key: string): number {
  let h = seed >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 0x27d4eb2f) >>> 0;
    h = ((h << 15) | (h >>> 17)) >>> 0;
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function getShuffledOptionOrder(seed: number, key: string): [number, number, number, number] {
  const arr: [number, number, number, number] = [0, 1, 2, 3];
  let state = hashSeedKey(seed + 7919, key) || 1;
  for (let i = 3; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  practice,
  initialTopicFilter = 'all',
  initialSection = 'mc',
  onUpdatePractice
}) => {
  const [section, setSection] = useState<PracticeSection>(initialSection);
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>(initialTopicFilter);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [mixMode, setMixMode] = useState(false);
  const [mixSeed, setMixSeed] = useState(1);
  const [confirmGroupReset, setConfirmGroupReset] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [currentTfIdx, setCurrentTfIdx] = useState(0);
  const [matrixExpanded, setMatrixExpanded] = useState(true);
  const [mobileStageTab, setMobileStageTab] = useState<'question' | 'visual'>('question');

  useEffect(() => {
    setTopicFilter(initialTopicFilter);
    setSection(initialSection);
    setOnlyWrong(false);
    setConfirmGroupReset(false);
    setCurrentIdx(0);
    setCurrentTfIdx(0);
  }, [initialTopicFilter, initialSection]);

  useEffect(() => {
    setConfirmGroupReset(false);
  }, [section, topicFilter, onlyWrong]);

  const filteredMC = useMemo(() => {
    return MC_QUESTIONS.filter((q) => {
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (onlyWrong && !practice.wrongQueue.includes(q.id)) return false;
      return true;
    });
  }, [topicFilter, onlyWrong, practice.wrongQueue]);

  const displayedMC = useMemo(() => {
    if (!mixMode) return filteredMC;
    return [...filteredMC].sort(
      (a, b) => hashSeedKey(mixSeed, a.id) - hashSeedKey(mixSeed, b.id)
    );
  }, [filteredMC, mixMode, mixSeed]);

  const mcOptionOrderMap = useMemo(() => {
    const map: Record<string, [number, number, number, number]> = {};
    for (const q of MC_QUESTIONS) {
      map[q.id] = mixMode ? getShuffledOptionOrder(mixSeed, q.id) : DEFAULT_OPTION_ORDER;
    }
    return map;
  }, [mixMode, mixSeed]);

  const safeIdx = Math.min(currentIdx, Math.max(0, displayedMC.length - 1));
  const currentMC: MCQuestion | null = displayedMC[safeIdx] || null;
  const activeOptionOrder = currentMC
    ? mcOptionOrderMap[currentMC.id] || DEFAULT_OPTION_ORDER
    : DEFAULT_OPTION_ORDER;

  const filteredTF = useMemo(() => {
    return TF_QUESTIONS.filter((q) => {
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      return true;
    });
  }, [topicFilter]);

  const displayedTF = useMemo(() => {
    if (!mixMode) return filteredTF;
    return [...filteredTF].sort(
      (a, b) => hashSeedKey(mixSeed + 313, a.id) - hashSeedKey(mixSeed + 313, b.id)
    );
  }, [filteredTF, mixMode, mixSeed]);

  const safeTfIdx = Math.min(currentTfIdx, Math.max(0, displayedTF.length - 1));
  const currentTF: TrueFalseQuestion | null = displayedTF[safeTfIdx] || null;

  const checkedInFilterCount = useMemo(() => {
    if (section === 'mc') {
      return displayedMC.filter((q) => Boolean(practice.mcChecked[q.id])).length;
    }
    if (section === 'tf') {
      return displayedTF.filter((q) => Boolean(practice.tfChecked[q.id])).length;
    }
    return 0;
  }, [section, displayedMC, displayedTF, practice.mcChecked, practice.tfChecked]);

  const handleToggleMixMode = () => {
    setMixMode((prev) => {
      const next = !prev;
      if (next) {
        setMixSeed((s) => s + 1);
      }
      return next;
    });
    setCurrentIdx(0);
    setCurrentTfIdx(0);
  };

  const handleReshuffle = () => {
    setMixMode(true);
    setMixSeed((s) => s + 1);
    setCurrentIdx(0);
    setCurrentTfIdx(0);
  };

  const handleResetFilteredGroup = () => {
    if (section === 'mc') {
      const idsToClear = new Set(displayedMC.map((q) => q.id));
      onUpdatePractice((prev) => {
        const nextSel = { ...prev.mcSelected };
        const nextChk = { ...prev.mcChecked };
        for (const id of idsToClear) {
          delete nextSel[id];
          delete nextChk[id];
        }
        return { ...prev, mcSelected: nextSel, mcChecked: nextChk };
      });
      setCurrentIdx(0);
    } else if (section === 'tf') {
      const idsToClear = new Set(displayedTF.map((q) => q.id));
      onUpdatePractice((prev) => {
        const nextSel = { ...prev.tfSelected };
        const nextChk = { ...prev.tfChecked };
        for (const id of idsToClear) {
          delete nextSel[id];
          delete nextChk[id];
        }
        return { ...prev, tfSelected: nextSel, tfChecked: nextChk };
      });
      setCurrentTfIdx(0);
    }
    setConfirmGroupReset(false);
  };

  const handleSelectMCOption = (q: MCQuestion, optionIndex: number) => {
    if (practice.mcChecked[q.id]) return;
    onUpdatePractice((prev) => {
      const isRight = optionIndex === q.correctIndex;
      const nextWrong = isRight
        ? prev.wrongQueue.filter((id) => id !== q.id)
        : prev.wrongQueue.includes(q.id)
          ? prev.wrongQueue
          : [...prev.wrongQueue, q.id];

      return {
        ...prev,
        mcSelected: { ...prev.mcSelected, [q.id]: optionIndex },
        mcChecked: { ...prev.mcChecked, [q.id]: true },
        wrongQueue: nextWrong
      };
    });
  };

  const handleResetMC = (id: string) => {
    onUpdatePractice((prev) => {
      const nextSel = { ...prev.mcSelected };
      const nextChk = { ...prev.mcChecked };
      delete nextSel[id];
      delete nextChk[id];
      return { ...prev, mcSelected: nextSel, mcChecked: nextChk };
    });
  };

  const handleSelectTFStatement = (tfId: string, key: StatementKey, value: boolean) => {
    if (practice.tfChecked[tfId]) return;
    onUpdatePractice((prev) => ({
      ...prev,
      tfSelected: {
        ...prev.tfSelected,
        [tfId]: {
          ...(prev.tfSelected[tfId] || {}),
          [key]: value
        }
      }
    }));
  };

  const handleCheckTF = (tfId: string) => {
    onUpdatePractice((prev) => ({
      ...prev,
      tfChecked: { ...prev.tfChecked, [tfId]: true }
    }));
  };

  const handleResetTF = (tfId: string) => {
    onUpdatePractice((prev) => {
      const nextSel = { ...prev.tfSelected };
      const nextChk = { ...prev.tfChecked };
      delete nextSel[tfId];
      delete nextChk[tfId];
      return { ...prev, tfSelected: nextSel, tfChecked: nextChk };
    });
  };

  // Keyboard shortcuts for MC section
  useEffect(() => {
    if (section !== 'mc') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (!currentMC) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((prev) => Math.max(0, prev - 1));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((prev) => Math.min(displayedMC.length - 1, prev + 1));
        return;
      }

      const keyMap: Record<string, number> = {
        a: 0,
        A: 0,
        '1': 0,
        b: 1,
        B: 1,
        '2': 1,
        c: 2,
        C: 2,
        '3': 2,
        d: 3,
        D: 3,
        '4': 3
      };
      if (e.key in keyMap) {
        e.preventDefault();
        const mappedOrigIndex = activeOptionOrder[keyMap[e.key]];
        if (typeof mappedOrigIndex === 'number') {
          handleSelectMCOption(currentMC, mappedOrigIndex);
        }
        return;
      }
      if (e.key === 'Enter' && practice.mcChecked[currentMC.id]) {
        e.preventDefault();
        setCurrentIdx((prev) => Math.min(displayedMC.length - 1, prev + 1));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-5">
      {/* Top Section Switcher */}
      <section className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
          <button
            type="button"
            onClick={() => setSection('mc')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === 'mc'
                ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                : 'text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Trắc nghiệm 1 đáp án ({MC_QUESTIONS.length} câu)</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('tf')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === 'tf'
                ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                : 'text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Trắc nghiệm Đúng / Sai ({TF_QUESTIONS.length} câu)</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('calc')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === 'calc'
                ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                : 'text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Xử lý số liệu (Coming soon)</span>
          </button>
        </div>

        {/* Sub-filters for MC / TF */}
        {section !== 'calc' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#BFCBCE] dark:border-[#1E414B]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 1, 2, 3, 4] as const).map((tid) => {
                const active = !onlyWrong && topicFilter === tid;
                const count =
                  section === 'mc'
                    ? tid === 'all'
                      ? MC_QUESTIONS.length
                      : TOPIC_MAP[tid].mcCount
                    : tid === 'all'
                      ? TF_QUESTIONS.length
                      : TOPIC_MAP[tid].tfCount;

                return (
                  <button
                    key={String(tid)}
                    type="button"
                    onClick={() => {
                      setOnlyWrong(false);
                      setTopicFilter(tid);
                      setCurrentIdx(0);
                      setCurrentTfIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#C85A32] dark:bg-[#D97706] border-[#C85A32] dark:border-[#D97706] text-[#EFF3F4]'
                        : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                    }`}
                  >
                    {tid === 'all'
                      ? `Tất cả (${count})`
                      : `${TOPIC_MAP[tid].shortTitle} (${count})`}
                  </button>
                );
              })}

              {section === 'mc' && (
                <button
                  type="button"
                  onClick={() => {
                    setOnlyWrong((w) => !w);
                    setCurrentIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    onlyWrong
                      ? 'bg-[#B02A2A] border-[#B02A2A] text-[#EFF3F4]'
                      : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                  }`}
                >
                  Câu làm sai ({practice.wrongQueue.length})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleMixMode}
                aria-pressed={mixMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mixMode
                    ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] border-[#0F4C5C] dark:border-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                    : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{section === 'mc' ? 'Trộn câu & đáp án' : 'Trộn thứ tự bài'}</span>
              </button>

              {mixMode && (
                <button
                  type="button"
                  onClick={handleReshuffle}
                  title="Xáo trộn lại thứ tự câu hỏi và đáp án"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Trộn lại</span>
                </button>
              )}

              {checkedInFilterCount > 0 && !confirmGroupReset && (
                <button
                  type="button"
                  onClick={() => setConfirmGroupReset(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-medium text-[#3E5259] dark:text-[#A9C4CB] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Làm lại nhóm này ({checkedInFilterCount})</span>
                </button>
              )}

              {confirmGroupReset && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3DFDF] dark:bg-[#451A1A] border border-[#B02A2A] dark:border-[#F87171]">
                  <span className="text-[11px] font-medium text-[#B02A2A] dark:text-[#FECACA] whitespace-nowrap">
                    Xoá để làm lại?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetFilteredGroup}
                    className="px-2 py-0.5 rounded bg-[#B02A2A] text-[#EFF3F4] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Đồng ý
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmGroupReset(false)}
                    className="px-2 py-0.5 rounded bg-[#EFF3F4] dark:bg-[#0F2329] text-[#3E5259] dark:text-[#A9C4CB] text-[11px] font-medium cursor-pointer whitespace-nowrap"
                  >
                    Huỷ
                  </button>
                </div>
              )}

              {section === 'mc' && (
                <button
                  type="button"
                  onClick={() => setMatrixExpanded((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Grid3X3 className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span>Bảng {displayedMC.length} câu</span>
                  {matrixExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {section === 'mc' && matrixExpanded && displayedMC.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(38px,1fr))] gap-1.5 pt-1">
            {displayedMC.map((q, idx) => {
              const checked = Boolean(practice.mcChecked[q.id]);
              const isRight = checked && practice.mcSelected[q.id] === q.correctIndex;
              const isCurrent = idx === safeIdx;
              const cls = !checked
                ? 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB]'
                : isRight
                  ? 'bg-[#D7ECE5] dark:bg-[#134E4A] border-[#11694E] dark:border-[#14B8A6] text-[#11694E] dark:text-[#5EEAD4]'
                  : 'bg-[#F3DFDF] dark:bg-[#451A1A] border-[#B02A2A] dark:border-[#F87171] text-[#B02A2A] dark:text-[#FECACA]';

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  title={`${TOPIC_MAP[q.topicId].shortTitle} — ${q.originalLabel}${mixMode ? ` (câu gốc #${q.order})` : ''}`}
                  className={`h-8 rounded-md border font-mono-tabular text-xs font-semibold cursor-pointer ${cls} ${
                    isCurrent
                      ? 'ring-2 ring-[#0F4C5C] dark:ring-[#14B8A6] ring-offset-1 ring-offset-[#EFF3F4] dark:ring-offset-[#0F2329]'
                      : ''
                  }`}
                >
                  {mixMode ? idx + 1 : q.order}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ================= SECTION 1: 75 VERBATIM MC QUESTIONS ================= */}
      {section === 'mc' && (
        <>
          {!currentMC ? (
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#11694E] dark:text-[#2DD4BF] mx-auto" />
              <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                {onlyWrong
                  ? 'Không còn câu làm sai nào cần ôn lại'
                  : 'Không có câu hỏi khớp bộ lọc'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOnlyWrong(false);
                  setTopicFilter('all');
                  setCurrentIdx(0);
                }}
                className="px-4 py-2 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer"
              >
                Hiển thị tất cả {MC_QUESTIONS.length} câu đề cương
              </button>
            </div>
          ) : (
            <>
              <div className="lg:hidden flex p-1 rounded-xl bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] gap-1">
                <button
                  type="button"
                  onClick={() => setMobileStageTab('question')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    mobileStageTab === 'question'
                      ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                      : 'text-[#3E5259] dark:text-[#A9C4CB]'
                  }`}
                >
                  {TOPIC_MAP[currentMC.topicId].code} · {currentMC.originalLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileStageTab('visual')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    mobileStageTab === 'visual'
                      ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                      : 'text-[#3E5259] dark:text-[#A9C4CB]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sơ đồ &amp; Trích dẫn</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div
                  className={`lg:col-span-7 space-y-4 ${
                    mobileStageTab === 'visual' ? 'hidden lg:block' : 'block'
                  }`}
                >
                  <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C7077] dark:text-[#7898A1]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                          {TOPIC_MAP[currentMC.topicId].code} · {currentMC.originalLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{TOPIC_MAP[currentMC.topicId].shortTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#C85A32] dark:text-[#F59E0B]">
                          Nguyên văn đề cương HKI
                        </span>
                        {mixMode && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                              <Shuffle className="w-3 h-3" aria-hidden="true" />
                              Đang trộn câu &amp; đáp án
                            </span>
                          </>
                        )}
                      </div>
                      <span className="font-mono-tabular">
                        {safeIdx + 1}/{displayedMC.length}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-semibold text-[#142328] dark:text-[#E7F2F4] leading-relaxed">
                      {currentMC.question}
                    </h2>

                    <div className="space-y-2.5">
                      {activeOptionOrder.map((origOptIdx, dispIdx) => {
                        const opt = currentMC.options[origOptIdx];
                        const checked = Boolean(practice.mcChecked[currentMC.id]);
                        const selected = practice.mcSelected[currentMC.id];
                        const isSelected = selected === origOptIdx;
                        const isCorrectOpt = origOptIdx === currentMC.correctIndex;

                        let rowClass =
                          'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]';
                        if (checked) {
                          if (isCorrectOpt) {
                            rowClass =
                              'bg-[#D7ECE5] dark:bg-[#134E4A]/55 border-[#11694E] dark:border-[#14B8A6] text-[#142328] dark:text-[#E7F2F4]';
                          } else if (isSelected && !isCorrectOpt) {
                            rowClass =
                              'bg-[#F3DFDF] dark:bg-[#451A1A]/75 border-[#B02A2A] dark:border-[#F87171] text-[#142328] dark:text-[#FECACA]';
                          } else {
                            rowClass =
                              'bg-[#E6ECEE] dark:bg-[#0B1B20]/70 border-[#BFCBCE] dark:border-[#1E414B] text-[#5C7077] dark:text-[#7898A1]';
                          }
                        }

                        return (
                          <div key={`${currentMC.id}-opt-${origOptIdx}`} className="space-y-1.5">
                            <button
                              type="button"
                              disabled={checked}
                              onClick={() => handleSelectMCOption(currentMC, origOptIdx)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                                checked ? 'cursor-default' : 'cursor-pointer'
                              } ${rowClass}`}
                            >
                              <span
                                className={`w-7 h-7 rounded-md font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 border ${
                                  checked && isCorrectOpt
                                    ? 'bg-[#11694E] dark:bg-[#14B8A6] border-[#11694E] dark:border-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                                    : checked && isSelected && !isCorrectOpt
                                      ? 'bg-[#B02A2A] border-[#B02A2A] text-[#EFF3F4]'
                                      : 'bg-[#EFF3F4] dark:bg-[#0F2329] border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4]'
                                }`}
                              >
                                {OPTION_LETTERS[dispIdx]}
                              </span>
                              <span className="text-sm leading-relaxed flex-1 pt-0.5">{opt}</span>
                              {checked && isCorrectOpt && (
                                <CheckCircle2 className="w-5 h-5 text-[#11694E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
                              )}
                              {checked && isSelected && !isCorrectOpt && (
                                <XCircle className="w-5 h-5 text-[#B02A2A] dark:text-[#FCA5A5] shrink-0 mt-0.5" />
                              )}
                            </button>

                            {checked && (
                              <div className="ml-4 pl-3 border-l-2 border-[#BFCBCE] dark:border-[#1E414B] text-xs text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                                <span className="font-semibold text-[#142328] dark:text-[#E7F2F4]">
                                  Giải thích {OPTION_LETTERS[dispIdx]}:{' '}
                                </span>
                                {currentMC.optionExplanations[origOptIdx]}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {practice.mcChecked[currentMC.id] && (
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleResetMC(currentMC.id)}
                          className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline cursor-pointer"
                        >
                          Làm lại câu này
                        </button>
                        <span className="text-xs text-[#5C7077] dark:text-[#7898A1]">
                          Phím tắt: A–D chọn · ←/→ chuyển câu · Enter sang câu tiếp
                        </span>
                      </div>
                    )}

                    <div className="pt-4 border-t border-[#BFCBCE] dark:border-[#1E414B] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={safeIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] disabled:opacity-40 border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] cursor-pointer min-h-[40px]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Câu trước</span>
                      </button>

                      <span className="font-mono-tabular text-xs text-[#5C7077] dark:text-[#7898A1]">
                        {safeIdx + 1} / {displayedMC.length}
                      </span>

                      <button
                        type="button"
                        disabled={safeIdx >= displayedMC.length - 1}
                        onClick={() =>
                          setCurrentIdx((i) => Math.min(displayedMC.length - 1, i + 1))
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] disabled:opacity-40 text-xs font-semibold text-[#EFF3F4] dark:text-[#042F2E] cursor-pointer min-h-[40px]"
                      >
                        <span>Câu tiếp</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <aside
                  className={`lg:col-span-5 lg:sticky lg:top-20 space-y-4 ${
                    mobileStageTab === 'question' ? 'hidden lg:block' : 'block'
                  }`}
                >
                  <VisualStageSVG visualTag={currentMC.visualTag} />

                  <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                      <BookMarked className="w-4 h-4 text-[#C85A32] dark:text-[#F59E0B]" aria-hidden="true" />
                      <span>Vị trí trong đề cương HKI</span>
                    </div>
                    <p className="text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]">
                      {currentMC.sourceSection}
                    </p>
                    <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed italic">
                      “{currentMC.quote}”
                    </p>
                  </div>
                </aside>
              </div>
            </>
          )}
        </>
      )}

      {/* ================= SECTION 2: 6 TRUE/FALSE PASSAGE SETS ================= */}
      {section === 'tf' && currentTF && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C7077] dark:text-[#7898A1]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tabular font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                    {TOPIC_MAP[currentTF.topicId].code} · {currentTF.originalLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#C85A32] dark:text-[#F59E0B]">
                    TN Đúng / Sai (4 ý a–d)
                  </span>
                  {mixMode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                        <Shuffle className="w-3 h-3" aria-hidden="true" />
                        Đang trộn thứ tự bài
                      </span>
                    </>
                  )}
                </div>
                <span className="font-mono-tabular">
                  {safeTfIdx + 1}/{displayedTF.length}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] space-y-2">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider font-semibold text-[#C85A32] dark:text-[#F59E0B]">
                  Đoạn thông tin tư liệu · {currentTF.sourceSection}
                </p>
                <p className="text-sm text-[#142328] dark:text-[#E7F2F4] leading-relaxed">
                  {currentTF.passage}
                </p>
              </div>

              {(() => {
                const tfChecked = Boolean(practice.tfChecked[currentTF.id]);
                const userMap = practice.tfSelected[currentTF.id] || {};
                const allFourSelected = currentTF.statements.every(
                  (s) => typeof userMap[s.key] === 'boolean'
                );
                const rightCount = currentTF.statements.filter(
                  (s) => userMap[s.key] === s.isTrue
                ).length;

                return (
                  <div className="space-y-3">
                    {currentTF.statements.map((st) => {
                      const chosen = userMap[st.key];
                      const isRight = tfChecked && chosen === st.isTrue;
                      return (
                        <div
                          key={st.key}
                          className={`p-3.5 rounded-xl border space-y-2 ${
                            !tfChecked
                              ? 'bg-[#E6ECEE] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B]'
                              : isRight
                                ? 'bg-[#D7ECE5] dark:bg-[#134E4A]/50 border-[#11694E] dark:border-[#14B8A6]'
                                : 'bg-[#F3DFDF] dark:bg-[#451A1A]/70 border-[#B02A2A] dark:border-[#F87171]'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <p className="text-sm text-[#142328] dark:text-[#E7F2F4] leading-relaxed flex-1">
                              <span className="font-mono-tabular font-bold mr-1.5 text-[#0F4C5C] dark:text-[#2DD4BF]">
                                {st.key})
                              </span>
                              {st.text}
                            </p>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {[
                                { label: 'Đúng', val: true },
                                { label: 'Sai', val: false }
                              ].map((opt) => {
                                const selected = chosen === opt.val;
                                return (
                                  <button
                                    key={String(opt.val)}
                                    type="button"
                                    disabled={tfChecked}
                                    onClick={() =>
                                      handleSelectTFStatement(currentTF.id, st.key, opt.val)
                                    }
                                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                                      tfChecked ? 'cursor-default' : 'cursor-pointer'
                                    } ${
                                      selected
                                        ? opt.val
                                          ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] border-[#0F4C5C] dark:border-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                                          : 'bg-[#C85A32] dark:bg-[#D97706] border-[#C85A32] dark:border-[#D97706] text-[#EFF3F4]'
                                        : 'bg-[#EFF3F4] dark:bg-[#0F2329] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {tfChecked && (
                            <div className="pt-2 border-t border-[#BFCBCE]/60 dark:border-[#1E414B] text-xs text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                              <span className="font-semibold text-[#142328] dark:text-[#E7F2F4]">
                                Đáp án chuẩn: {st.isTrue ? 'Đúng' : 'Sai'} —{' '}
                              </span>
                              {st.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      {!tfChecked ? (
                        <button
                          type="button"
                          disabled={!allFourSelected}
                          onClick={() => handleCheckTF(currentTF.id)}
                          className="px-4 py-2.5 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] disabled:opacity-45 text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px]"
                        >
                          Kiểm tra cả 4 ý ({Object.keys(userMap).length}/4 đã chọn)
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                          <div className="text-xs font-mono-tabular font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                            Đúng {rightCount}/4 ý · Sở GD&amp;ĐT: +{computeProgressiveTFScore(rightCount)}đ · K12Online: +{(rightCount * 0.25).toFixed(2)}đ
                          </div>
                          <button
                            type="button"
                            onClick={() => handleResetTF(currentTF.id)}
                            className="text-xs font-semibold text-[#C85A32] dark:text-[#F59E0B] hover:underline cursor-pointer"
                          >
                            Làm lại bài này
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div className="pt-4 border-t border-[#BFCBCE] dark:border-[#1E414B] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={safeTfIdx === 0}
                  onClick={() => setCurrentTfIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] disabled:opacity-40 border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] cursor-pointer min-h-[40px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Bài trước</span>
                </button>

                <span className="font-mono-tabular text-xs text-[#5C7077] dark:text-[#7898A1]">
                  {safeTfIdx + 1} / {displayedTF.length}
                </span>

                <button
                  type="button"
                  disabled={safeTfIdx >= displayedTF.length - 1}
                  onClick={() => setCurrentTfIdx((i) => Math.min(displayedTF.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] disabled:opacity-40 text-xs font-semibold text-[#EFF3F4] dark:text-[#042F2E] cursor-pointer min-h-[40px]"
                >
                  <span>Bài tiếp</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            <VisualStageSVG visualTag={currentTF.visualTag} />
            <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-4 space-y-2 text-xs text-[#3E5259] dark:text-[#A9C4CB]">
              <p className="font-semibold text-[#142328] dark:text-[#E7F2F4]">
                Thang chấm Trắc nghiệm Đúng / Sai
              </p>
              <p>
                • <strong className="text-[#0F4C5C] dark:text-[#2DD4BF]">Kiểu Sở GD&amp;ĐT:</strong>{' '}
                Đúng 1 ý = 0,10đ · 2 ý = 0,25đ · 3 ý = 0,50đ · 4 ý = 1,00đ.
              </p>
              <p>
                • <strong className="text-[#C85A32] dark:text-[#F59E0B]">Kiểu K12Online:</strong>{' '}
                Mỗi ý đúng tính đều 0,25đ (tối đa 1,00đ/bài).
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* ================= SECTION 3: CALCULATION COMING SOON ================= */}
      {section === 'calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#F2E5D2] dark:bg-[#3B2608] border border-[#B47B2B]/40 flex items-center justify-center shrink-0">
                <Clock3 className="w-5 h-5 text-[#B47B2B] dark:text-[#F59E0B]" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#C85A32] dark:text-[#F59E0B]">
                  Kỹ năng: Xử lý số liệu (Cuối Kì I)
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#142328] dark:text-[#E7F2F4]">
                  {CALC_COMING_SOON_MESSAGE}
                </h2>
                <p className="text-sm text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                  Đề cương HKI hiện mới liệt kê danh mục các kỹ năng xử lý số liệu và chưa có ngân hàng câu hỏi bài tập cụ thể. Trong thời gian chờ cập nhật, bạn có thể xem trước 6 công thức trọng tâm bên dưới.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {UPCOMING_CALC_SKILLS.map((sk) => (
                <div
                  key={sk.id}
                  className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#142328] dark:text-[#E7F2F4]">
                      {sk.title}
                    </h3>
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#C85A32] dark:text-[#F59E0B]">
                      {sk.unitHint}
                    </span>
                  </div>
                  <p className="font-mono-tabular text-xs text-[#0F4C5C] dark:text-[#2DD4BF] leading-relaxed">
                    {sk.formulaHint}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-4">
            <VisualStageSVG visualTag="skill-coming-soon" />
          </aside>
        </div>
      )}
    </div>
  );
};
