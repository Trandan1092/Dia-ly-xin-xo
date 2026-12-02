import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  X,
  Play,
  RotateCcw,
  BookMarked,
  AlertTriangle,
  Shuffle,
  Lock
} from 'lucide-react';
import { MC_QUESTIONS } from '../data/mcQuestions';
import { TF_QUESTIONS } from '../data/tfQuestions';
import { EXAM_MODES, TOPIC_MAP } from '../data/topics';
import {
  ActiveExamSession,
  ExamAttempt,
  ExamModeId,
  MCQuestion,
  StatementKey,
  TrueFalseQuestion
} from '../types/geo';
import { computeProgressiveTFScore } from '../utils/examGenerator';
import { CompassScoreBadge } from './CompassScoreBadge';

interface ExamViewProps {
  selectedMode: ExamModeId;
  onSelectMode: (mode: ExamModeId) => void;
  activeExam: ActiveExamSession | null;
  reviewAttempt: ExamAttempt | null;
  onStartExam: (mode: ExamModeId) => void;
  onUpdateActiveExam: (updater: (prev: ActiveExamSession) => ActiveExamSession) => void;
  onSubmitExam: (reason: 'timeout' | 'violations' | null) => void;
  onClearReview: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function getFullscreenElement(): Element | null {
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
    mozFullScreenElement?: Element | null;
    msFullscreenElement?: Element | null;
  };
  return (
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement ||
    null
  );
}

function isFullscreenSupported(): boolean {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void>;
    mozRequestFullScreen?: () => Promise<void>;
    msRequestFullscreen?: () => Promise<void>;
  };
  return Boolean(
    el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen
  );
}

async function requestBrowserFullscreen(): Promise<boolean> {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void>;
    mozRequestFullScreen?: () => Promise<void>;
    msRequestFullscreen?: () => Promise<void>;
  };
  try {
    if (getFullscreenElement()) return true;
    if (el.requestFullscreen) {
      await el.requestFullscreen();
      return true;
    }
    if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
      return true;
    }
    if (el.mozRequestFullScreen) {
      await el.mozRequestFullScreen();
      return true;
    }
    if (el.msRequestFullscreen) {
      await el.msRequestFullscreen();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function exitBrowserFullscreenIfActive(): Promise<void> {
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void>;
    mozCancelFullScreen?: () => Promise<void>;
    msExitFullscreen?: () => Promise<void>;
  };
  try {
    if (!getFullscreenElement()) return;
    if (doc.exitFullscreen) await doc.exitFullscreen();
    else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
    else if (doc.mozCancelFullScreen) await doc.mozCancelFullScreen();
    else if (doc.msExitFullscreen) await doc.msExitFullscreen();
  } catch {
    // Ignore
  }
}

export const ExamView: React.FC<ExamViewProps> = ({
  selectedMode,
  onSelectMode,
  activeExam,
  reviewAttempt,
  onStartExam,
  onUpdateActiveExam,
  onSubmitExam,
  onClearReview
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(2700);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [strikeModal, setStrikeModal] = useState<{ count: number; reason: string } | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'lost' | 'tf'>('all');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => Boolean(getFullscreenElement()));
  const [fullscreenBlockedShield, setFullscreenBlockedShield] = useState(false);
  const [blockedActionToast, setBlockedActionToast] = useState<string | null>(null);

  const mcMap = useMemo(() => new Map(MC_QUESTIONS.map((q) => [q.id, q])), []);
  const tfMap = useMemo(() => new Map(TF_QUESTIONS.map((t) => [t.id, t])), []);

  const lastViolationTsRef = useRef<number>(0);
  const blurTimerRef = useRef<number | null>(null);
  const autoSubmittedRef = useRef<boolean>(false);
  const hadFullscreenInSessionRef = useRef<boolean>(false);
  const initialWidthRef = useRef<number>(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const toastTimerRef = useRef<number | null>(null);

  const showBlockedToast = useCallback((msg: string) => {
    setBlockedActionToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setBlockedActionToast(null);
    }, 2200);
  }, []);

  useEffect(() => {
    autoSubmittedRef.current = false;
    setStrikeModal(null);
    setSubmitModalOpen(false);
    setDrawerOpen(false);
    setFullscreenBlockedShield(false);
    hadFullscreenInSessionRef.current = Boolean(getFullscreenElement());
    initialWidthRef.current = window.innerWidth;
  }, [activeExam?.id]);

  // Body print-lock class during active exam
  useEffect(() => {
    if (activeExam) {
      document.body.classList.add('exam-active-print-lock');
    } else {
      document.body.classList.remove('exam-active-print-lock');
    }
    return () => {
      document.body.classList.remove('exam-active-print-lock');
    };
  }, [activeExam]);

  // Wall-clock countdown based on endsAt
  useEffect(() => {
    if (!activeExam) return;

    const updateTick = () => {
      const diffSec = Math.max(0, Math.ceil((activeExam.endsAt - Date.now()) / 1000));
      setRemainingSeconds(diffSec);
      if (diffSec <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void exitBrowserFullscreenIfActive();
        onSubmitExam('timeout');
      }
    };

    updateTick();
    const timer = window.setInterval(updateTick, 250);
    return () => window.clearInterval(timer);
  }, [activeExam, onSubmitExam]);

  const recordViolation = useCallback(
    (reason: string) => {
      if (!activeExam || autoSubmittedRef.current) return;
      const now = Date.now();
      if (now - lastViolationTsRef.current < 1600) return;
      lastViolationTsRef.current = now;

      const nextCount = activeExam.violations + 1;
      onUpdateActiveExam((prev) => ({
        ...prev,
        violations: prev.violations + 1,
        violationLog: [
          ...prev.violationLog,
          `${new Date(now).toLocaleTimeString('vi-VN')}: ${reason}`
        ]
      }));

      if (nextCount >= 3) {
        autoSubmittedRef.current = true;
        setFullscreenBlockedShield(false);
        void exitBrowserFullscreenIfActive();
        onSubmitExam('violations');
      } else {
        setStrikeModal({ count: nextCount, reason });
      }
    },
    [activeExam, onUpdateActiveExam, onSubmitExam]
  );

  // Fullscreen listener & shield enforcement
  useEffect(() => {
    const onFs = () => {
      const fsActive = Boolean(getFullscreenElement());
      setIsFullscreen(fsActive);
      if (fsActive) {
        hadFullscreenInSessionRef.current = true;
        setFullscreenBlockedShield(false);
        initialWidthRef.current = window.innerWidth;
      } else if (activeExam && hadFullscreenInSessionRef.current && !autoSubmittedRef.current) {
        setFullscreenBlockedShield(true);
        recordViolation('Thoát khỏi chế độ Toàn màn hình khi đang thi');
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
    };
  }, [activeExam, recordViolation]);

  // Strict cross-device anti-cheat monitors
  useEffect(() => {
    if (!activeExam) return;

    const handleVisibility = () => {
      if (document.hidden) recordViolation('Chuyển sang tab hoặc ứng dụng khác');
    };

    const handlePageHide = () => {
      recordViolation('Rời khỏi màn hình làm bài');
    };

    const handleBlur = () => {
      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = window.setTimeout(() => {
        if (!document.hasFocus()) {
          recordViolation('Mất tiêu điểm cửa sổ phòng thi');
        }
      }, 420);
    };

    const handleFocus = () => {
      if (blurTimerRef.current) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
    };

    // Detect horizontal split-screen / shrinking window (ignore height changes so mobile keyboard doesn't trigger!)
    const handleResize = () => {
      const w = window.innerWidth;
      if (initialWidthRef.current >= 768 && w < initialWidthRef.current * 0.76) {
        recordViolation('Thu hẹp hoặc chia đôi cửa sổ màn hình');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const hasCtrlOrCmd = e.ctrlKey || e.metaKey;

      if (
        e.key === 'F12' ||
        e.key === 'PrintScreen' ||
        (hasCtrlOrCmd && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        (hasCtrlOrCmd && ['c', 'x', 'v', 'a', 's', 'p', 'u', 'f'].includes(key))
      ) {
        e.preventDefault();
        e.stopPropagation();
        showBlockedToast('Thao tác sao chép / in / phím tắt bị khóa trong phòng thi.');
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [activeExam, recordViolation, showBlockedToast]);

  const handleLaunchExamWithFullscreen = async (mode: ExamModeId) => {
    await requestBrowserFullscreen();
    onStartExam(mode);
  };

  const handleEnterFullscreenManually = async () => {
    const ok = await requestBrowserFullscreen();
    if (ok) {
      hadFullscreenInSessionRef.current = true;
      setFullscreenBlockedShield(false);
    } else {
      showBlockedToast('Thiết bị không hỗ trợ ép toàn màn hình — tiếp tục chế độ khóa khung nhìn.');
      setFullscreenBlockedShield(false);
    }
  };

  const handleExitFullscreenManually = async () => {
    await exitBrowserFullscreenIfActive();
  };

  const handleConfirmSubmit = () => {
    setSubmitModalOpen(false);
    setFullscreenBlockedShield(false);
    void exitBrowserFullscreenIfActive();
    onSubmitExam(null);
  };

  const examItems = useMemo(() => {
    if (!activeExam) return [];
    const list: Array<
      | { kind: 'mc'; index: number; question: MCQuestion }
      | { kind: 'tf'; index: number; tf: TrueFalseQuestion }
    > = [];
    activeExam.mcIds.forEach((id, i) => {
      const q = mcMap.get(id);
      if (q) list.push({ kind: 'mc', index: i, question: q });
    });
    activeExam.tfIds.forEach((id, i) => {
      const tf = tfMap.get(id);
      if (tf) list.push({ kind: 'tf', index: activeExam.mcIds.length + i, tf });
    });
    return list;
  }, [activeExam, mcMap, tfMap]);

  const completionStats = useMemo(() => {
    if (!activeExam) return { completed: 0, total: 0, missingLabels: [] as string[] };
    let completed = 0;
    const missingLabels: string[] = [];

    examItems.forEach((item, idx) => {
      const displayNum = idx + 1;
      if (item.kind === 'mc') {
        const chosen = activeExam.mcAnswers[item.question.id];
        if (typeof chosen === 'number') {
          completed += 1;
        } else {
          missingLabels.push(`Câu ${displayNum} (TN 1 đáp án)`);
        }
      } else {
        const ansObj = activeExam.tfAnswers[item.tf.id] || {};
        const answeredCount = (['a', 'b', 'c', 'd'] as StatementKey[]).filter(
          (k) => typeof ansObj[k] === 'boolean'
        ).length;
        if (answeredCount === 4) {
          completed += 1;
        } else {
          missingLabels.push(`Câu ${displayNum} (Đúng/Sai: ${answeredCount}/4 ý)`);
        }
      }
    });

    return { completed, total: examItems.length, missingLabels };
  }, [activeExam, examItems]);

  // ================= 1. ACTIVE EXAM FULL-VIEWPORT LOCKDOWN VIEW =================
  if (activeExam) {
    const currentIdx = Math.min(activeExam.currentIndex, Math.max(0, examItems.length - 1));
    const currentItem = examItems[currentIdx];
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    const isUrgent = remainingSeconds <= 180;
    const modeCfg = EXAM_MODES.find((m) => m.id === activeExam.mode) || EXAM_MODES[0];

    const isItemComplete = (idx: number) => {
      const item = examItems[idx];
      if (!item) return false;
      if (item.kind === 'mc') return typeof activeExam.mcAnswers[item.question.id] === 'number';
      const ansObj = activeExam.tfAnswers[item.tf.id] || {};
      return (['a', 'b', 'c', 'd'] as StatementKey[]).every(
        (k) => typeof ansObj[k] === 'boolean'
      );
    };

    const renderAnswerGrid = (onPick?: () => void) => (
      <div className="grid grid-cols-5 gap-2">
        {examItems.map((item, idx) => {
          const done = isItemComplete(idx);
          const isCurr = idx === currentIdx;
          const isTf = item.kind === 'tf';
          const cls = done
            ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] border-[#0F4C5C] dark:border-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
            : isTf
              ? 'bg-[#F2E5D2] dark:bg-[#3B2608] border-[#B47B2B]/50 text-[#94520A] dark:text-[#FDE68A]'
              : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB]';

          return (
            <button
              key={item.kind === 'mc' ? item.question.id : item.tf.id}
              type="button"
              onClick={() => {
                onUpdateActiveExam((prev) => ({ ...prev, currentIndex: idx }));
                onPick?.();
              }}
              className={`h-10 rounded-lg border font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${cls} ${
                isCurr
                  ? 'ring-2 ring-[#C85A32] dark:ring-[#F59E0B] ring-offset-1 ring-offset-[#EFF3F4] dark:ring-offset-[#0F2329]'
                  : ''
              }`}
            >
              {idx + 1}
              {isTf ? 'Đ/S' : ''}
            </button>
          );
        })}
      </div>
    );

    const fsSupported = isFullscreenSupported();

    return (
      <div
        className="fixed inset-0 z-50 overflow-y-auto geo-atlas-bg exam-lockdown"
        onCopy={(e) => {
          e.preventDefault();
          showBlockedToast('Không thể sao chép nội dung khi đang thi.');
        }}
        onCut={(e) => e.preventDefault()}
        onPaste={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onContextMenu={(e) => {
          e.preventDefault();
          showBlockedToast('Menu chuột phải bị khóa trong phòng thi.');
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-28 lg:pb-10 space-y-5">
          {/* Top Fullscreen Exam Bar */}
          <div className="sticky top-3 z-30 bg-[#EFF3F4]/95 dark:bg-[#0F2329]/95 backdrop-blur-xl border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono-tabular text-sm font-bold border ${
                  isUrgent
                    ? 'bg-[#F3DFDF] dark:bg-[#451A1A] border-[#B02A2A] text-[#B02A2A] dark:text-[#FECACA]'
                    : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#0F4C5C] dark:text-[#2DD4BF]'
                }`}
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>
                  {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-xs text-[#3E5259] dark:text-[#A9C4CB]">
                <Lock className="w-3.5 h-3.5 text-[#C85A32] dark:text-[#F59E0B]" aria-hidden="true" />
                <span className="font-semibold text-[#142328] dark:text-[#E7F2F4]">
                  {modeCfg.name}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-mono-tabular text-xs font-semibold ${
                  activeExam.violations > 0
                    ? 'bg-[#F3DFDF] dark:bg-[#451A1A] border-[#B02A2A]/40 text-[#B02A2A] dark:text-[#FECACA]'
                    : 'bg-[#D7ECE5] dark:bg-[#134E4A]/50 border-[#11694E]/30 dark:border-[#14B8A6]/40 text-[#11694E] dark:text-[#5EEAD4]'
                }`}
              >
                {activeExam.violations > 0 ? (
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Vi phạm {activeExam.violations}/3</span>
              </div>

              {fsSupported && (
                <button
                  type="button"
                  onClick={() =>
                    isFullscreen ? handleExitFullscreenManually() : handleEnterFullscreenManually()
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#BFCBCE] dark:border-[#1E414B] bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] text-xs font-medium text-[#142328] dark:text-[#E7F2F4] cursor-pointer min-h-[36px]"
                  aria-label={isFullscreen ? 'Thu gọn toàn màn hình' : 'Bật toàn màn hình'}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" />
                      <span className="hidden md:inline">Thu gọn</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#C85A32] dark:text-[#F59E0B]" />
                      <span className="hidden md:inline">Toàn màn hình</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-[#C85A32] dark:bg-[#D97706] hover:bg-[#B24E2A] dark:hover:bg-[#B45309] text-[#EFF3F4] text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[36px]"
              >
                Nộp bài ({completionStats.completed}/{completionStats.total})
              </button>
            </div>
          </div>

          {fsSupported && !isFullscreen && !fullscreenBlockedShield && (
            <div className="rounded-xl bg-[#F2E5D2] dark:bg-[#3B2608] border border-[#B47B2B]/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94520A] dark:text-[#FDE68A]">
              <span>
                Phòng thi khuyến nghị chế độ Toàn màn hình để tránh chạm nhầm ra ngoài khu vực thi.
              </span>
              <button
                type="button"
                onClick={handleEnterFullscreenManually}
                className="px-3 py-1.5 rounded-lg bg-[#94520A] dark:bg-[#D97706] text-[#FFFBEB] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Vào Toàn màn hình
              </button>
            </div>
          )}

          {/* Main Question Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-[#EFF3F4]/95 dark:bg-[#0F2329]/95 border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-5">
              {currentItem && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C7077] dark:text-[#7898A1]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
                        Câu {currentIdx + 1}/{examItems.length}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {currentItem.kind === 'mc'
                          ? TOPIC_MAP[currentItem.question.topicId].shortTitle
                          : TOPIC_MAP[currentItem.tf.topicId].shortTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#C85A32] dark:text-[#F59E0B]">
                        {currentItem.kind === 'mc'
                          ? 'Phần I · Trắc nghiệm 1 đáp án'
                          : 'Phần II · Trắc nghiệm Đúng / Sai'}
                      </span>
                    </div>
                  </div>

                  {currentItem.kind === 'mc' ? (
                    <div className="space-y-4">
                      <h2 className="text-base sm:text-lg font-semibold text-[#142328] dark:text-[#E7F2F4] leading-relaxed">
                        {currentItem.question.question}
                      </h2>

                      <div className="space-y-2.5">
                        {(
                          activeExam.mcOptionOrders[currentItem.question.id] || [0, 1, 2, 3]
                        ).map((origOptIdx, displayIdx) => {
                          const optText = currentItem.question.options[origOptIdx];
                          const chosen =
                            activeExam.mcAnswers[currentItem.question.id] === origOptIdx;
                          return (
                            <button
                              key={`${currentItem.question.id}-${origOptIdx}`}
                              type="button"
                              onClick={() =>
                                onUpdateActiveExam((prev) => ({
                                  ...prev,
                                  mcAnswers: {
                                    ...prev.mcAnswers,
                                    [currentItem.question.id]: origOptIdx
                                  }
                                }))
                              }
                              className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                                chosen
                                  ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] border-[#0F4C5C] dark:border-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                                  : 'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                              }`}
                            >
                              <span
                                className={`w-7 h-7 rounded-md font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 border ${
                                  chosen
                                    ? 'bg-[#EFF3F4] dark:bg-[#042F2E] border-[#EFF3F4] dark:border-[#042F2E] text-[#0F4C5C] dark:text-[#2DD4BF]'
                                    : 'bg-[#EFF3F4] dark:bg-[#0F2329] border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4]'
                                }`}
                              >
                                {OPTION_LETTERS[displayIdx]}
                              </span>
                              <span className="text-sm leading-relaxed flex-1 pt-0.5">
                                {optText}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] space-y-2">
                        <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C85A32] dark:text-[#F59E0B]">
                          Đoạn tư liệu · Chọn Đúng hoặc Sai cho cả 4 ý (a, b, c, d)
                        </p>
                        <p className="text-sm text-[#142328] dark:text-[#E7F2F4] leading-relaxed">
                          {currentItem.tf.passage}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {currentItem.tf.statements.map((st) => {
                          const userAns = activeExam.tfAnswers[currentItem.tf.id]?.[st.key];
                          return (
                            <div
                              key={st.key}
                              className="p-3.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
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
                                  const selected = userAns === opt.val;
                                  return (
                                    <button
                                      key={String(opt.val)}
                                      type="button"
                                      onClick={() =>
                                        onUpdateActiveExam((prev) => ({
                                          ...prev,
                                          tfAnswers: {
                                            ...prev.tfAnswers,
                                            [currentItem.tf.id]: {
                                              ...(prev.tfAnswers[currentItem.tf.id] || {}),
                                              [st.key]: opt.val
                                            }
                                          }
                                        }))
                                      }
                                      className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                                        selected
                                          ? opt.val
                                            ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] border-[#0F4C5C] dark:border-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                                            : 'bg-[#C85A32] dark:bg-[#D97706] border-[#C85A32] dark:border-[#D97706] text-[#EFF3F4]'
                                          : 'bg-[#EFF3F4] dark:bg-[#0F2329] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#BFCBCE] dark:border-[#1E414B] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() =>
                        onUpdateActiveExam((prev) => ({
                          ...prev,
                          currentIndex: Math.max(0, currentIdx - 1)
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] disabled:opacity-40 border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] cursor-pointer min-h-[40px]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Câu trước</span>
                    </button>

                    {currentIdx < examItems.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateActiveExam((prev) => ({
                            ...prev,
                            currentIndex: Math.min(examItems.length - 1, currentIdx + 1)
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] text-xs font-semibold text-[#EFF3F4] dark:text-[#042F2E] cursor-pointer min-h-[40px]"
                      >
                        <span>Câu tiếp</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSubmitModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#C85A32] dark:bg-[#D97706] hover:bg-[#B24E2A] dark:hover:bg-[#B45309] text-xs font-semibold text-[#EFF3F4] cursor-pointer min-h-[40px]"
                      >
                        <span>Hoàn tất &amp; Nộp bài</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 bg-[#EFF3F4]/95 dark:bg-[#0F2329]/95 border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#142328] dark:text-[#E7F2F4]">
                  Phiếu trả lời ({completionStats.completed}/{completionStats.total})
                </h3>
                <span className="font-mono-tabular text-xs text-[#5C7077] dark:text-[#7898A1]">
                  Thang 10,0đ
                </span>
              </div>

              {renderAnswerGrid()}

              <div className="pt-3 border-t border-[#BFCBCE] dark:border-[#1E414B] space-y-1.5 text-[11px] text-[#3E5259] dark:text-[#A9C4CB]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#0F4C5C] dark:bg-[#14B8A6]" />
                  <span>Đã hoàn thành</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#F2E5D2] dark:bg-[#3B2608] border border-[#B47B2B]/50" />
                  <span>Đúng/Sai (chưa đủ 4 ý)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]" />
                  <span>Chưa trả lời</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#C85A32] dark:bg-[#D97706] hover:bg-[#B24E2A] dark:hover:bg-[#B45309] text-[#EFF3F4] text-xs font-semibold cursor-pointer min-h-[42px]"
              >
                Nộp bài thi ngay
              </button>
            </aside>
          </div>
        </div>

        {/* Mobile Floating Bottom Action Bar */}
        <div
          className="lg:hidden fixed bottom-2.5 left-3 right-3 z-40"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="mx-auto max-w-md rounded-2xl bg-[#EFF3F4]/95 dark:bg-[#0F2329]/95 backdrop-blur-xl border border-white/60 dark:border-[#1E414B] shadow-[0_8px_32px_rgba(15,76,92,0.2)] p-1.5 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() =>
                onUpdateActiveExam((prev) => ({
                  ...prev,
                  currentIndex: Math.max(0, currentIdx - 1)
                }))
              }
              className="min-h-[46px] rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] disabled:opacity-40 text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Trước</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="min-h-[46px] rounded-xl bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer font-mono-tabular"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>
                Phiếu {completionStats.completed}/{completionStats.total}
              </span>
            </button>

            {currentIdx < examItems.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  onUpdateActiveExam((prev) => ({
                    ...prev,
                    currentIndex: Math.min(examItems.length - 1, currentIdx + 1)
                  }))
                }
                className="min-h-[46px] rounded-xl bg-[#E2E8EA] dark:bg-[#0B1B20] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="min-h-[46px] rounded-xl bg-[#C85A32] dark:bg-[#D97706] text-[#EFF3F4] text-xs font-semibold inline-flex items-center justify-center cursor-pointer"
              >
                Nộp bài
              </button>
            )}
          </div>
        </div>

        {/* Blocked Action Toast */}
        <AnimatePresence>
          {blockedActionToast && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.16 }}
              className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#142328] dark:bg-[#E7F2F4] text-[#EFF3F4] dark:text-[#061318] text-xs font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-[#F59E0B] dark:text-[#C85A32]" aria-hidden="true" />
              <span>{blockedActionToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fullscreen Exit Blur-Shield Overlay */}
        <AnimatePresence>
          {fullscreenBlockedShield && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-[58] bg-[#142328]/80 backdrop-blur-xl flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="w-full max-w-md bg-[#EFF3F4] dark:bg-[#0F2329] border-2 border-[#C85A32] dark:border-[#F59E0B] rounded-2xl p-6 text-center space-y-4 shadow-2xl"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F3DFDF] dark:bg-[#451A1A] text-[#B02A2A] dark:text-[#FCA5A5] flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                  Đã tạm ẩn đề vì thoát Toàn màn hình
                </h2>
                <p className="text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                  Phòng thi chống gian lận yêu cầu làm bài ở chế độ Toàn màn hình. Hiện đã ghi nhận{' '}
                  <strong className="text-[#B02A2A] dark:text-[#FCA5A5]">
                    {activeExam.violations}/3
                  </strong>{' '}
                  cảnh báo. Vui lòng bật lại Toàn màn hình để tiếp tục làm bài.
                </p>
                <button
                  type="button"
                  onClick={handleEnterFullscreenManually}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Quay lại Toàn màn hình</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Answer Sheet Drawer */}
        {drawerOpen && (
          <div
            className="lg:hidden fixed inset-0 z-[55] bg-[#142328]/50 backdrop-blur-sm flex items-end"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full rounded-t-2xl bg-[#EFF3F4] dark:bg-[#0F2329] border-t border-[#BFCBCE] dark:border-[#1E414B] p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#142328] dark:text-[#E7F2F4]">
                  Phiếu trả lời ({completionStats.completed}/{completionStats.total})
                </h3>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg text-[#5C7077] dark:text-[#7898A1] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] cursor-pointer"
                  aria-label="Đóng phiếu trả lời"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderAnswerGrid(() => setDrawerOpen(false))}
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setSubmitModalOpen(true);
                }}
                className="w-full py-3 rounded-xl bg-[#C85A32] dark:bg-[#D97706] text-[#EFF3F4] text-sm font-semibold cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        )}

        {/* Confirm Submit Modal */}
        <AnimatePresence>
          {submitModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[57] flex items-center justify-center p-4 bg-[#142328]/55 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="submit-exam-title"
            >
              <motion.div
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="w-full max-w-md bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 sm:p-6 space-y-4 shadow-xl"
              >
                <h2
                  id="submit-exam-title"
                  className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]"
                >
                  Xác nhận nộp bài thi Cuối Kì I?
                </h2>
                <p className="text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB]">
                  Bạn đã hoàn thành{' '}
                  <span className="font-mono-tabular font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
                    {completionStats.completed}/{completionStats.total}
                  </span>{' '}
                  câu hỏi với thời gian còn lại{' '}
                  <span className="font-mono-tabular font-bold">
                    {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
                  </span>
                  .
                </p>

                {completionStats.missingLabels.length > 0 ? (
                  <div className="p-3 rounded-lg bg-[#F2E5D2] dark:bg-[#3B2608] border border-[#B47B2B]/40 text-xs text-[#94520A] dark:text-[#FDE68A] space-y-1.5 max-h-40 overflow-y-auto">
                    <p className="font-semibold">Các câu còn chưa hoàn thiện:</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {completionStats.missingLabels.map((lbl, i) => (
                        <li key={i}>{lbl}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-[#D7ECE5] dark:bg-[#134E4A]/50 border border-[#11694E]/30 text-xs text-[#11694E] dark:text-[#5EEAD4] font-medium">
                    Bạn đã hoàn thành đầy đủ tất cả các câu hỏi trong đề.
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSubmitModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] cursor-pointer min-h-[40px]"
                  >
                    Tiếp tục làm bài
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSubmit}
                    className="px-4 py-2 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px]"
                  >
                    Chắc chắn nộp bài
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Violation Strike Modal */}
        <AnimatePresence>
          {strikeModal && !fullscreenBlockedShield && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[59] flex items-center justify-center p-4 bg-[#142328]/60 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="strike-warning-title"
            >
              <motion.div
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="w-full max-w-md bg-[#EFF3F4] dark:bg-[#0F2329] border-2 border-[#B02A2A] rounded-xl p-5 sm:p-6 space-y-4 shadow-xl"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-[#B02A2A] dark:text-[#FCA5A5] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono-tabular text-xs font-bold text-[#B02A2A] dark:text-[#FCA5A5]">
                      CẢNH BÁO VI PHẠM {strikeModal.count}/3
                    </p>
                    <h2
                      id="strike-warning-title"
                      className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4] mt-0.5"
                    >
                      Phát hiện hành vi bất thường
                    </h2>
                    <p className="text-xs sm:text-sm text-[#3E5259] dark:text-[#A9C4CB] mt-1.5 leading-relaxed">
                      Hệ thống ghi nhận: <span className="font-semibold">{strikeModal.reason}</span>. Nếu đạt 3/3 lần vi phạm, bài thi sẽ tự động kết thúc và nộp ngay lập tức.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStrikeModal(null)}
                    className="px-4 py-2 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px]"
                  >
                    Tôi đã hiểu, tiếp tục làm bài
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ================= 2. POST-EXAM REVIEW SCREEN =================
  if (reviewAttempt) {
    const modeCfg = EXAM_MODES.find((m) => m.id === reviewAttempt.mode) || EXAM_MODES[0];

    const mcReviewItems = reviewAttempt.mcIds
      .map((id, i) => {
        const q = mcMap.get(id);
        if (!q) return null;
        const chosen = reviewAttempt.mcAnswers[id];
        const optionOrder = reviewAttempt.mcOptionOrders?.[id] || [0, 1, 2, 3];
        const isCorrect = chosen === q.correctIndex;
        return { index: i + 1, q, chosen, optionOrder, isCorrect };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const tfReviewItems = (reviewAttempt.tfIds || [])
      .map((id, i) => {
        const tf = tfMap.get(id);
        if (!tf) return null;
        const ansObj = reviewAttempt.tfAnswers?.[id] || {};
        const rightCount = tf.statements.filter((st) => ansObj[st.key] === st.isTrue).length;
        const pointsEarned =
          reviewAttempt.mode === 'so-gddt-hk1'
            ? computeProgressiveTFScore(rightCount)
            : rightCount * 0.25;
        return {
          index: reviewAttempt.mcIds.length + i + 1,
          tf,
          ansObj,
          rightCount,
          pointsEarned
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const filteredMC =
      reviewFilter === 'tf'
        ? []
        : reviewFilter === 'lost'
          ? mcReviewItems.filter((item) => !item.isCorrect)
          : mcReviewItems;

    const filteredTF =
      reviewFilter === 'lost'
        ? tfReviewItems.filter((item) => item.rightCount < 4)
        : tfReviewItems;

    return (
      <div className="space-y-6">
        <section className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
            <CompassScoreBadge score={reviewAttempt.totalScore} size={172} />

            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <p className="text-xs font-medium text-[#C85A32] dark:text-[#F59E0B]">
                  Kết quả bài thi · {modeCfg.name}
                </p>
                <h1 className="font-display text-2xl font-bold text-[#142328] dark:text-[#E7F2F4] mt-1">
                  {reviewAttempt.autoSubmittedReason === 'violations'
                    ? 'Bài thi đã tự động nộp do vi phạm quy chế 3/3'
                    : reviewAttempt.autoSubmittedReason === 'timeout'
                      ? 'Hết giờ — Hệ thống đã tự động nộp bài'
                      : 'Hoàn thành bài kiểm tra Cuối Kì I'}
                </h1>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
                  <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1]">Phần I (1 đáp án)</p>
                  <p className="font-mono-tabular text-base font-bold text-[#0F4C5C] dark:text-[#2DD4BF] mt-0.5">
                    {reviewAttempt.mcScore}/{reviewAttempt.mcMax}đ
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
                  <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1]">Phần II (Đúng/Sai)</p>
                  <p className="font-mono-tabular text-base font-bold text-[#11694E] dark:text-[#34D399] mt-0.5">
                    {reviewAttempt.tfScore}/{reviewAttempt.tfMax}đ
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
                  <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1]">Thời gian làm bài</p>
                  <p className="font-mono-tabular text-base font-bold text-[#142328] dark:text-[#E7F2F4] mt-0.5">
                    {Math.floor(reviewAttempt.durationSecondsUsed / 60)}p
                    {(reviewAttempt.durationSecondsUsed % 60).toString().padStart(2, '0')}s
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]">
                  <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1]">Vi phạm quy chế</p>
                  <p
                    className={`font-mono-tabular text-base font-bold mt-0.5 ${
                      reviewAttempt.violations > 0
                        ? 'text-[#B02A2A] dark:text-[#FCA5A5]'
                        : 'text-[#11694E] dark:text-[#34D399]'
                    }`}
                  >
                    {reviewAttempt.violations}/3
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
                {reviewAttempt.topicBreakdown.map((tb) => {
                  const pct =
                    tb.totalCount > 0 ? Math.round((tb.earnedCount / tb.totalCount) * 100) : 0;
                  return (
                    <div
                      key={tb.topicId}
                      className="p-3 rounded-lg bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]"
                    >
                      <div className="flex items-center justify-between text-xs gap-1">
                        <span className="font-semibold text-[#142328] dark:text-[#E7F2F4] truncate">
                          {TOPIC_MAP[tb.topicId].shortTitle}
                        </span>
                        <span className="font-mono-tabular font-bold text-[#0F4C5C] dark:text-[#2DD4BF] shrink-0">
                          {tb.earnedCount}/{tb.totalCount}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-[#DAE2E5] dark:bg-[#132C33] overflow-hidden">
                        <div
                          className="h-full bg-[#0F4C5C] dark:bg-[#14B8A6] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClearReview();
                    void handleLaunchExamWithFullscreen(selectedMode);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-xs font-semibold cursor-pointer min-h-[40px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thi đề mới</span>
                </button>
                <button
                  type="button"
                  onClick={onClearReview}
                  className="px-4 py-2.5 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33] border border-[#BFCBCE] dark:border-[#1E414B] text-[#142328] dark:text-[#E7F2F4] text-xs font-semibold cursor-pointer min-h-[40px]"
                >
                  Chọn kiểu đề khác
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
            Chi tiết đáp án &amp; giải thích
          </h2>
          <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B]">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'lost', label: 'Câu chưa đạt' },
                { id: 'tf', label: 'Phần Đúng/Sai' }
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  reviewFilter === f.id
                    ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                    : 'text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5] dark:hover:bg-[#132C33]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredMC.length > 0 && (
          <div className="space-y-4">
            {filteredMC.map(({ index, q, chosen, optionOrder, isCorrect }) => {
              const chosenDisplayPos =
                typeof chosen === 'number' ? optionOrder.indexOf(chosen) : -1;
              const correctDisplayPos = optionOrder.indexOf(q.correctIndex);

              return (
                <article
                  key={q.id}
                  className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-[#5C7077] dark:text-[#7898A1]">
                      <span className="font-mono-tabular font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
                        Câu {index}
                      </span>
                      <span>·</span>
                      <span>
                        {TOPIC_MAP[q.topicId].shortTitle} ({q.originalLabel})
                      </span>
                    </div>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        isCorrect
                          ? 'text-[#11694E] dark:text-[#34D399]'
                          : 'text-[#B02A2A] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Đúng (+0,25đ)
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />{' '}
                          {chosenDisplayPos >= 0
                            ? `Đã chọn ${OPTION_LETTERS[chosenDisplayPos]}`
                            : 'Bỏ trống'}
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-semibold text-[#142328] dark:text-[#E7F2F4]">
                    {q.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {optionOrder.map((origIdx, dispIdx) => {
                      const opt = q.options[origIdx];
                      const isRightOpt = origIdx === q.correctIndex;
                      const isChosenOpt = chosen === origIdx;
                      let cls =
                        'bg-[#E2E8EA] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] text-[#3E5259] dark:text-[#A9C4CB]';
                      if (isRightOpt)
                        cls =
                          'bg-[#D7ECE5] dark:bg-[#134E4A]/55 border-[#11694E] dark:border-[#14B8A6] text-[#142328] dark:text-[#E7F2F4] font-medium';
                      else if (isChosenOpt && !isRightOpt)
                        cls =
                          'bg-[#F3DFDF] dark:bg-[#451A1A]/75 border-[#B02A2A] dark:border-[#F87171] text-[#142328] dark:text-[#FECACA]';

                      return (
                        <div key={origIdx} className={`p-2.5 rounded-lg border text-xs ${cls}`}>
                          <span className="font-mono-tabular font-bold mr-1.5">
                            {OPTION_LETTERS[dispIdx]}.
                          </span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-3 rounded-lg bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-xs text-[#3E5259] dark:text-[#A9C4CB] space-y-1">
                    <p className="text-[#142328] dark:text-[#E7F2F4]">
                      <span className="font-semibold text-[#11694E] dark:text-[#34D399]">
                        Đáp án {OPTION_LETTERS[correctDisplayPos >= 0 ? correctDisplayPos : q.correctIndex]}:{' '}
                      </span>
                      {q.optionExplanations[q.correctIndex]}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[#5C7077] dark:text-[#7898A1]">
                      <BookMarked className="w-3.5 h-3.5 text-[#C85A32] dark:text-[#F59E0B]" />
                      <span>{q.sourceSection}</span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filteredTF.length > 0 && (
          <div className="space-y-4">
            {filteredTF.map(({ index, tf, ansObj, rightCount, pointsEarned }) => (
              <article
                key={tf.id}
                className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
                    Câu {index} · {tf.originalLabel} ({TOPIC_MAP[tf.topicId].shortTitle})
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#11694E] dark:text-[#34D399]">
                    Đúng {rightCount}/4 ý (+{pointsEarned.toFixed(2)}đ)
                  </span>
                </div>

                <p className="p-3 rounded-lg bg-[#E2E8EA] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-xs sm:text-sm text-[#142328] dark:text-[#E7F2F4] leading-relaxed">
                  {tf.passage}
                </p>

                <div className="space-y-2">
                  {tf.statements.map((st) => {
                    const userPick = ansObj[st.key];
                    const ok = userPick === st.isTrue;
                    return (
                      <div
                        key={st.key}
                        className={`p-3 rounded-lg border text-xs space-y-1 ${
                          ok
                            ? 'bg-[#D7ECE5] dark:bg-[#134E4A]/50 border-[#11694E] dark:border-[#14B8A6]'
                            : 'bg-[#F3DFDF] dark:bg-[#451A1A]/70 border-[#B02A2A] dark:border-[#F87171]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#142328] dark:text-[#E7F2F4]">
                          <span>
                            {st.key}) {st.text}
                          </span>
                          <span className="font-mono-tabular shrink-0">
                            Chọn:{' '}
                            {typeof userPick === 'boolean' ? (userPick ? 'Đúng' : 'Sai') : 'Trống'} ·
                            Đáp án: {st.isTrue ? 'Đúng' : 'Sai'}
                          </span>
                        </div>
                        <p className="text-[#3E5259] dark:text-[#A9C4CB]">{st.explanation}</p>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}

        {filteredMC.length === 0 && filteredTF.length === 0 && (
          <div className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-8 text-center text-sm text-[#3E5259] dark:text-[#A9C4CB]">
            Không có câu hỏi nào thuộc bộ lọc này.
          </div>
        )}
      </div>
    );
  }

  // ================= 3. EXAM SETUP LOBBY =================
  const currentModeObj = EXAM_MODES.find((m) => m.id === selectedMode) || EXAM_MODES[0];

  return (
    <div className="space-y-6">
      <section className="bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-medium text-[#C85A32] dark:text-[#F59E0B]">
            Phòng thi Cuối Kì I · Rút 100% từ 75 câu TN + 6 câu Đúng/Sai đề cương HKI
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142328] dark:text-[#E7F2F4]">
            Thi thử Cuối Kì I — Chuẩn Sở GD&amp;ĐT &amp; K12Online
          </h1>
          <p className="text-sm text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
            Lựa chọn giữa 2 kiểu cấu trúc đề thi Cuối học kì I (45 phút, thang 10,0đ). Khi bấm bắt đầu, phòng thi sẽ tự động bật chế độ Toàn màn hình và khóa các thao tác gian lận trên mọi thiết bị.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXAM_MODES.map((mode) => {
            const active = selectedMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onSelectMode(mode.id)}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 cursor-pointer ${
                  active
                    ? 'bg-[#E2E8EA] dark:bg-[#132C33] border-2 border-[#0F4C5C] dark:border-[#14B8A6]'
                    : 'bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] hover:bg-[#E2E8EA] dark:hover:bg-[#132C33]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-[#C85A32] dark:text-[#F59E0B]">
                      {mode.badge} · {mode.durationMinutes} PHÚT · 10 ĐIỂM
                    </span>
                    {active && (
                      <CheckCircle2 className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
                    )}
                  </div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                    {mode.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                    {mode.subtitle}
                  </p>
                  <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                    {mode.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#BFCBCE] dark:border-[#1E414B] flex items-center justify-between gap-2 font-mono-tabular text-[11px] text-[#5C7077] dark:text-[#7898A1]">
                  <span>{mode.scoringRuleLabel}</span>
                  {mode.shuffleOptions && (
                    <Shuffle className="w-3.5 h-3.5 text-[#C85A32] dark:text-[#F59E0B] shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-[#F2E5D2] dark:bg-[#3B2608] border border-[#B47B2B]/40 text-xs text-[#94520A] dark:text-[#FDE68A] leading-relaxed space-y-1">
          <p className="font-semibold">Quy chế phòng thi chống gian lận đa thiết bị:</p>
          <p>
            1. Tự động bật Toàn màn hình và che mờ đề ngay nếu thoát Toàn màn hình giữa giờ.
            <br />
            2. Phát hiện chuyển tab/ứng dụng, mất tiêu điểm cửa sổ hoặc thu hẹp/chia đôi màn hình (3/3 tự động nộp bài).
            <br />
            3. Vô hiệu hóa sao chép, chuột phải, phím tắt tìm kiếm/DevTools và in trang. Phần Xử lý số liệu: Coming soon, câu chưa được soạn xong.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#BFCBCE] dark:border-[#1E414B]">
          <div className="text-xs text-[#5C7077] dark:text-[#7898A1]">
            Đồng hồ đếm ngược chạy theo thời gian thực ngay cả khi thiết bị tạm tắt màn hình.
          </div>
          <button
            type="button"
            onClick={() => void handleLaunchExamWithFullscreen(selectedMode)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0F4C5C] dark:bg-[#0D9488] hover:bg-[#156073] dark:hover:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E] text-sm font-semibold cursor-pointer min-h-[44px]"
          >
            <Play className="w-4 h-4" />
            <span>Bắt đầu thi Toàn màn hình ({currentModeObj.durationMinutes}:00)</span>
          </button>
        </div>
      </section>
    </div>
  );
};
