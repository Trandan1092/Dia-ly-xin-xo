import React from 'react';
import { Home, Timer, Layers, BookOpen, BarChart3 } from 'lucide-react';
import { AppTab } from '../types/geo';

interface MobileBottomDockProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isExamRunning: boolean;
}

const DOCK_ITEMS: Array<{
  id: AppTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Trang chủ', Icon: Home },
  { id: 'exam', label: 'Thi HKI', Icon: Timer },
  { id: 'practice', label: 'Ôn tập', Icon: Layers },
  { id: 'guide', label: 'Đề cương', Icon: BookOpen },
  { id: 'results', label: 'Kết quả', Icon: BarChart3 }
];

export const MobileBottomDock: React.FC<MobileBottomDockProps> = ({
  activeTab,
  onSelectTab,
  isExamRunning
}) => {
  if (isExamRunning) return null;

  return (
    <div
      className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 pointer-events-none"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <nav
        aria-label="Thanh điều hướng di động"
        className="pointer-events-auto mx-auto max-w-md rounded-2xl bg-[#EFF3F4]/90 dark:bg-[#0F2329]/90 backdrop-blur-xl border border-white/60 dark:border-[#1E414B] shadow-[0_8px_32px_rgba(15,76,92,0.14)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)] px-1.5 py-1 grid grid-cols-5 gap-1"
      >
        {DOCK_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F4C5C] dark:bg-[#14B8A6] text-[#EFF3F4] dark:text-[#042F2E]'
                  : 'text-[#3E5259] dark:text-[#A9C4CB] hover:bg-[#DAE2E5]/70 dark:hover:bg-[#132C33]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[10.5px] font-medium leading-tight whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
