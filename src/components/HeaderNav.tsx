import React, { useEffect, useState } from 'react';
import { Compass, Maximize2, Minimize2, X, Lock, LogOut, Sun, Moon } from 'lucide-react';
import { AppTab } from '../types/geo';
import { AppTheme, StudentProfile } from '../utils/authStorage';

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isExamRunning: boolean;
  currentUser: StudentProfile;
  onLogout: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'dashboard', label: 'Trang chủ' },
  { id: 'exam', label: 'Thi Cuối Kì I' },
  { id: 'practice', label: 'Ôn tập & Đúng/Sai' },
  { id: 'guide', label: 'Đề cương' },
  { id: 'results', label: 'Kết quả' }
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onSelectTab,
  isExamRunning,
  currentUser,
  onLogout,
  theme,
  onToggleTheme
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iosNoticeDismissed, setIosNoticeDismissed] = useState(false);
  const [showIosNotice, setShowIosNotice] = useState(false);
  const [lockNotice, setLockNotice] = useState(false);

  useEffect(() => {
    const handleFsChange = () => {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        mozFullScreenElement?: Element | null;
        msFullscreenElement?: Element | null;
      };
      setIsFullscreen(
        Boolean(
          doc.fullscreenElement ||
            doc.webkitFullscreenElement ||
            doc.mozFullScreenElement ||
            doc.msFullscreenElement
        )
      );
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    const doc = document as Document & {
      webkitExitFullscreen?: () => Promise<void>;
      mozCancelFullScreen?: () => Promise<void>;
      msExitFullscreen?: () => Promise<void>;
      webkitFullscreenElement?: Element | null;
    };
    const elem = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
      mozRequestFullScreen?: () => Promise<void>;
      msRequestFullscreen?: () => Promise<void>;
    };

    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
        return;
      }

      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        await elem.webkitRequestFullscreen();
      } else if (elem.mozRequestFullScreen) {
        await elem.mozRequestFullScreen();
      } else if (elem.msRequestFullscreen) {
        await elem.msRequestFullscreen();
      } else {
        setShowIosNotice(true);
      }
    } catch {
      setShowIosNotice(true);
    }
  };

  const showExamLockWarning = () => {
    setLockNotice(true);
    window.setTimeout(() => setLockNotice(false), 3000);
  };

  const handleNavClick = (tab: AppTab) => {
    if (isExamRunning && tab !== 'exam') {
      showExamLockWarning();
      return;
    }
    onSelectTab(tab);
  };

  const handleLogoutClick = () => {
    if (isExamRunning) {
      showExamLockWarning();
      return;
    }
    onLogout();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#E4E9EA]/90 dark:bg-[#0B1B20]/90 backdrop-blur-lg border-b border-[#BFCBCE] dark:border-[#1E414B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="inline-flex items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C5C] dark:focus-visible:ring-[#14B8A6] rounded-md"
          >
            <Compass className="w-5 h-5 text-[#0F4C5C] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#142328] dark:text-[#E7F2F4] whitespace-nowrap">
              Địa Lý 11 — Ôn thi HKI
            </span>
          </button>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-5 lg:gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              const locked = isExamRunning && item.id !== 'exam';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    active
                      ? 'text-[#0F4C5C] dark:text-[#2DD4BF] font-semibold'
                      : locked
                        ? 'text-[#5C7077]/60 dark:text-[#7898A1]/50 cursor-not-allowed'
                        : 'text-[#3E5259] dark:text-[#A9C4CB] hover:text-[#142328] dark:hover:text-[#E7F2F4]'
                  }`}
                >
                  {locked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0F4C5C] dark:bg-[#14B8A6] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF3F4] dark:bg-[#0F2329] border border-[#BFCBCE] dark:border-[#1E414B] text-xs whitespace-nowrap">
              <span className="font-semibold text-[#142328] dark:text-[#E7F2F4] max-w-[130px] truncate">
                {currentUser.fullName}
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#C85A32] dark:text-[#2DD4BF]">
                {currentUser.className}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center p-2 rounded-lg border border-[#BFCBCE] dark:border-[#1E414B] bg-[#EFF3F4] dark:bg-[#0F2329] text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#153139] transition-colors cursor-pointer min-h-[36px] min-w-[36px]"
              aria-label={theme === 'dark' ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối'}
              title={theme === 'dark' ? 'Chế độ Sáng (Warm Amber)' : 'Chế độ Tối (Optical Teal)'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#0F4C5C]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#BFCBCE] dark:border-[#1E414B] bg-[#EFF3F4] dark:bg-[#0F2329] text-xs font-medium text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#153139] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span className="hidden sm:inline">Thu gọn</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span className="hidden sm:inline">Mở rộng</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogoutClick}
              disabled={isExamRunning}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                isExamRunning
                  ? 'border-[#BFCBCE]/60 dark:border-[#1E414B]/60 bg-[#E6ECEE]/60 dark:bg-[#0B1B20]/60 text-[#5C7077]/60 cursor-not-allowed'
                  : 'border-[#BFCBCE] dark:border-[#1E414B] bg-[#EFF3F4] dark:bg-[#0F2329] text-[#142328] dark:text-[#E7F2F4] hover:bg-[#F3DFDF] hover:text-[#B02A2A] hover:border-[#B02A2A]/40 dark:hover:bg-[#451A1A] dark:hover:text-[#FECACA] cursor-pointer'
              }`}
              aria-label="Đăng xuất hoặc đổi tài khoản"
              title={
                isExamRunning
                  ? 'Khóa đổi tài khoản khi đang thi Cuối Kì I'
                  : `Đăng xuất (${currentUser.fullName} · ${currentUser.className})`
              }
            >
              {isExamRunning ? (
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden lg:inline">Đổi tài khoản</span>
            </button>
          </div>
        </div>
      </header>

      {showIosNotice && !iosNoticeDismissed && (
        <div className="bg-[#F2E5D2] border-b border-[#B47B2B]/40 text-[#94520A] text-xs px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <span>
              Trình duyệt trên thiết bị này (như iOS Safari) không hỗ trợ API toàn màn hình tự động. Bạn có thể chọn Thêm vào Màn hình chính (Add to Home Screen) để có giao diện toàn màn hình.
            </span>
            <button
              type="button"
              onClick={() => setIosNoticeDismissed(true)}
              className="p-1 rounded hover:bg-[#94520A]/10 shrink-0 cursor-pointer"
              aria-label="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {lockNotice && (
        <div className="bg-[#F3DFDF] border-b border-[#B02A2A]/30 text-[#B02A2A] text-xs font-medium px-4 py-2 text-center">
          Đang trong chế độ thi Cuối Kì I toàn màn hình: các mục điều hướng và đổi tài khoản được khóa cho tới khi bạn nộp bài.
        </div>
      )}
    </>
  );
};

