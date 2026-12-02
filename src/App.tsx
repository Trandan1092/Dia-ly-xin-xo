/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AuthPortal } from './components/AuthPortal';
import { CartographicBackdrop } from './components/CartographicBackdrop';
import { DashboardView } from './components/DashboardView';
import { ExamView } from './components/ExamView';
import { HeaderNav } from './components/HeaderNav';
import { MobileBottomDock } from './components/MobileBottomDock';
import { PracticeSection, PracticeView } from './components/PracticeView';
import { ResultsView } from './components/ResultsView';
import { StudyGuideView } from './components/StudyGuideView';
import {
  ActiveExamSession,
  AppTab,
  ExamAttempt,
  ExamModeId,
  PracticeProgress,
  TopicId
} from './types/geo';
import {
  AppTheme,
  findProfileByUsername,
  loadActiveUsername,
  loadProfiles,
  loadSavedTheme,
  saveActiveUsername,
  saveTheme,
  StudentProfile
} from './utils/authStorage';
import { createNewExamSession, gradeExamSession } from './utils/examGenerator';
import {
  DEFAULT_PRACTICE,
  loadActiveExam,
  loadExamHistory,
  loadPracticeProgress,
  loadSelectedExamMode,
  resetAllSavedData,
  saveActiveExam,
  saveExamHistory,
  savePracticeProgress,
  saveSelectedExamMode
} from './utils/storage';

function getInitialStudent(): StudentProfile | null {
  const activeUsername = loadActiveUsername();
  if (!activeUsername) return null;
  return findProfileByUsername(activeUsername);
}

function tryEnterFullscreenOnGesture() {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void>;
    mozRequestFullScreen?: () => Promise<void>;
    msRequestFullscreen?: () => Promise<void>;
  };
  try {
    if (document.fullscreenElement) return;
    if (el.requestFullscreen) void el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) void el.webkitRequestFullscreen().catch(() => {});
    else if (el.mozRequestFullScreen) void el.mozRequestFullScreen().catch(() => {});
    else if (el.msRequestFullscreen) void el.msRequestFullscreen().catch(() => {});
  } catch {
    // Ignore unsupported browsers (e.g. iOS Safari)
  }
}

export default function App() {
  const [theme, setTheme] = useState<AppTheme>(() => loadSavedTheme());
  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(() => getInitialStudent());

  const [practice, setPractice] = useState<PracticeProgress>(() =>
    currentUser ? loadPracticeProgress(currentUser.username) : DEFAULT_PRACTICE
  );
  const [activeExam, setActiveExam] = useState<ActiveExamSession | null>(() =>
    currentUser ? loadActiveExam(currentUser.username) : null
  );
  const [examHistory, setExamHistory] = useState<ExamAttempt[]>(() =>
    currentUser ? loadExamHistory(currentUser.username) : []
  );
  const [selectedMode, setSelectedMode] = useState<ExamModeId>(() =>
    currentUser ? loadSelectedExamMode(currentUser.username) : 'so-gddt-hk1'
  );

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    const user = getInitialStudent();
    return user && loadActiveExam(user.username) ? 'exam' : 'dashboard';
  });
  const [practiceTopicFilter, setPracticeTopicFilter] = useState<TopicId | 'all'>('all');
  const [practiceSection, setPracticeSection] = useState<PracticeSection>('mc');
  const [reviewAttempt, setReviewAttempt] = useState<ExamAttempt | null>(null);

  const isExamRunning = Boolean(currentUser && activeExam);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!currentUser) return;
    savePracticeProgress(currentUser.username, practice);
  }, [currentUser, practice]);

  useEffect(() => {
    if (!currentUser) return;
    saveActiveExam(currentUser.username, activeExam);
  }, [currentUser, activeExam]);

  useEffect(() => {
    if (!currentUser) return;
    saveExamHistory(currentUser.username, examHistory);
  }, [currentUser, examHistory]);

  useEffect(() => {
    if (!currentUser) return;
    saveSelectedExamMode(currentUser.username, selectedMode);
  }, [currentUser, selectedMode]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleAuthenticated = useCallback((profile: StudentProfile) => {
    const userPractice = loadPracticeProgress(profile.username);
    const userActiveExam = loadActiveExam(profile.username);
    const userHistory = loadExamHistory(profile.username);
    const userMode = loadSelectedExamMode(profile.username);

    setCurrentUser(profile);
    setPractice(userPractice);
    setActiveExam(userActiveExam);
    setExamHistory(userHistory);
    setSelectedMode(userMode);
    setReviewAttempt(null);
    setActiveTab(userActiveExam ? 'exam' : 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = useCallback(() => {
    if (isExamRunning) return;
    saveActiveUsername(null);
    setCurrentUser(null);
    setActiveExam(null);
    setReviewAttempt(null);
    setPractice(DEFAULT_PRACTICE);
    setExamHistory([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isExamRunning]);

  const handleSelectTab = useCallback(
    (tab: AppTab) => {
      if (isExamRunning && tab !== 'exam') return;
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isExamRunning]
  );

  const handleStartExam = useCallback((mode: ExamModeId) => {
    tryEnterFullscreenOnGesture();
    const newSession = createNewExamSession(mode);
    setSelectedMode(mode);
    setReviewAttempt(null);
    setActiveExam(newSession);
    setActiveTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResumeExam = useCallback(() => {
    tryEnterFullscreenOnGesture();
    setActiveTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUpdateActiveExam = useCallback(
    (updater: (prev: ActiveExamSession) => ActiveExamSession) => {
      setActiveExam((prev) => (prev ? updater(prev) : prev));
    },
    []
  );

  const handleSubmitExam = useCallback(
    (reason: 'timeout' | 'violations' | null) => {
      setActiveExam((current) => {
        if (!current) return null;
        const graded = gradeExamSession(current, reason);
        setExamHistory((prev) => [graded, ...prev]);
        setReviewAttempt(graded);
        return null;
      });
      setActiveTab('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleStartPractice = useCallback(
    (topicFilter: TopicId | 'all' = 'all', section: PracticeSection = 'mc') => {
      if (isExamRunning) return;
      setPracticeTopicFilter(topicFilter);
      setPracticeSection(section);
      setActiveTab('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isExamRunning]
  );

  const handleInspectAttempt = useCallback(
    (attempt: ExamAttempt) => {
      if (isExamRunning) return;
      setReviewAttempt(attempt);
      setActiveTab('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isExamRunning]
  );

  const handleResetAll = useCallback(() => {
    if (!currentUser) return;
    resetAllSavedData(currentUser.username);
    setPractice(DEFAULT_PRACTICE);
    setActiveExam(null);
    setExamHistory([]);
    setReviewAttempt(null);
    setSelectedMode('so-gddt-hk1');
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-screen geo-atlas-bg text-[#142328] dark:text-[#E7F2F4] relative flex flex-col">
        <CartographicBackdrop />
        <AuthPortal
          initialProfiles={loadProfiles()}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAuthenticated={handleAuthenticated}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen geo-atlas-bg text-[#142328] dark:text-[#E7F2F4] relative flex flex-col">
      <CartographicBackdrop />

      <HeaderNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isExamRunning={isExamRunning}
        currentUser={currentUser}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            practice={practice}
            activeExam={activeExam}
            examHistory={examHistory}
            selectedMode={selectedMode}
            onSelectMode={setSelectedMode}
            onStartExam={handleStartExam}
            onResumeExam={handleResumeExam}
            onStartPractice={handleStartPractice}
            onOpenGuide={() => handleSelectTab('guide')}
          />
        )}

        {activeTab === 'exam' && (
          <ExamView
            selectedMode={selectedMode}
            onSelectMode={setSelectedMode}
            activeExam={activeExam}
            reviewAttempt={reviewAttempt}
            onStartExam={handleStartExam}
            onUpdateActiveExam={handleUpdateActiveExam}
            onSubmitExam={handleSubmitExam}
            onClearReview={() => setReviewAttempt(null)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            practice={practice}
            initialTopicFilter={practiceTopicFilter}
            initialSection={practiceSection}
            onUpdatePractice={setPractice}
          />
        )}

        {activeTab === 'guide' && <StudyGuideView />}

        {activeTab === 'results' && (
          <ResultsView
            practice={practice}
            examHistory={examHistory}
            onPracticeTopic={(tid) => handleStartPractice(tid, 'mc')}
            onGoExam={() => {
              setReviewAttempt(null);
              handleSelectTab('exam');
            }}
            onInspectAttempt={handleInspectAttempt}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <MobileBottomDock
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isExamRunning={isExamRunning}
      />
    </div>
  );
}
