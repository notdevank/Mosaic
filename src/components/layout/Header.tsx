import React from 'react';
import { Search, Plus, Moon, Sun, Cloud } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatDayHeader, getTodayStr } from '../../utils/dateUtils';
import { ViewType } from '../../types';
import { FocusHeaderPill } from '../common/FocusFloatingPill';

const VIEW_LABELS: Record<ViewType, string> = {
  home: 'Home',
  inbox: 'Inbox',
  today: 'Today',
  focus: 'Focus Studio',
  journal: 'Journal',
  calendar: 'Calendar',
  tasks: 'Tasks',
  goals: 'Goals',
  habits: 'Habits',
  'daily-log': 'Daily Log',
  heatmap: 'Life Heatmap',
  projects: 'Projects',
  reviews: 'Reviews',
  'plan-vs-reality': 'Plan vs Reality',
  areas: 'Areas',
  archive: 'Archive',
  academics: 'Academics',
  gym: 'Gym & Training',
  nutrition: 'Diet & Nutrition',
  communication: 'Communication',
  'custom-area': 'Area',
  settings: 'Settings',
};

export const Header: React.FC = () => {
  const {
    currentView,
    selectedCustomAreaId,
    areas,
    setQuickCaptureOpen,
    setGlobalSearchOpen,
    userSettings,
    updateUserSettings,
    syncStatus,
    triggerSyncNow,
    setCurrentView
  } = useStore();

  const todayStr = getTodayStr();
  const syncSettings = userSettings.syncSettings;
  const customAreaName = currentView === 'custom-area'
    ? areas.find(a => a.id === selectedCustomAreaId)?.name
    : undefined;
  const activeLabel = customAreaName || VIEW_LABELS[currentView] || 'Mosaic';

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      updateUserSettings({ theme: 'light' });
    } else {
      document.documentElement.classList.add('dark');
      updateUserSettings({ theme: 'dark' });
    }
  };

  return (
    <header
      data-tauri-drag-region
      className="h-14 border-b border-warm-border/80 dark:border-warm-border-dark/80 px-4 sm:px-8 flex items-center justify-between bg-warm-bg/85 dark:bg-warm-bg-dark/85 backdrop-blur-md sticky top-0 z-20 transition-quiet select-none"
    >
      {/* Active View + Date */}
      <div className="flex items-center gap-2.5 min-w-0" data-tauri-drag-region>
        <span className="text-xs font-semibold text-primary-text dark:text-primary-text-dark truncate">
          {activeLabel}
        </span>
        <span className="hidden sm:inline text-warm-border dark:text-warm-border-dark">/</span>
        <span className="hidden sm:inline text-xs text-primary-secondary dark:text-primary-secondary-dark pointer-events-none tabular-nums">
          {formatDayHeader(todayStr)}
        </span>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-2">
        <FocusHeaderPill />

        {syncSettings && syncSettings.provider !== 'disabled' && (
          <button
            onClick={() => triggerSyncNow()}
            onContextMenu={(e) => {
              e.preventDefault();
              setCurrentView('settings');
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-[11px] font-medium text-primary-secondary hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
            title={`Sync Status: ${syncStatus} (Click to Sync, Right-Click Settings)`}
          >
            <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'synced' ? 'text-sage-500' : syncStatus === 'syncing' ? 'text-amber-500 animate-spin' : syncStatus === 'error' ? 'text-rose-500' : 'text-primary-secondary'}`} />
            <span className="capitalize hidden md:inline">{syncStatus}</span>
          </button>
        )}

        {/* Global Search Pill */}
        <button
          onClick={() => setGlobalSearchOpen(true)}
          aria-label="Open global search"
          className="flex items-center justify-between gap-3 sm:w-52 px-3 py-1.5 rounded-lg bg-warm-card/80 dark:bg-warm-card-dark/80 border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary hover:text-primary-text dark:hover:text-primary-text-dark hover:border-sage-500/40 transition-quiet active:scale-[0.98]"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search workspace...</span>
          </span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded text-primary-secondary">
            ⌘K
          </kbd>
        </button>

        {/* Quick Capture Button */}
        <button
          onClick={() => setQuickCaptureOpen(true)}
          aria-label="Quick capture"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle hover:shadow-md transition-quiet active:scale-[0.97]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Capture</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle light or dark theme"
          className="p-2 rounded-lg border border-transparent hover:border-warm-border dark:hover:border-warm-border-dark text-primary-secondary hover:text-primary-text hover:bg-warm-card/70 dark:hover:bg-warm-card-dark/70 transition-quiet active:scale-[0.94]"
          title="Toggle light/dark theme"
        >
          <Sun className="w-4 h-4 hidden dark:block text-amber-300" />
          <Moon className="w-4 h-4 block dark:hidden text-primary-secondary" />
        </button>
      </div>
    </header>
  );
};
