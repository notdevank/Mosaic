import React from 'react';
import { motion } from 'motion/react';
import {
  Home,
  Calendar,
  CheckSquare,
  Target,
  Repeat,
  BookOpen,
  Activity as HeatmapIcon,
  FolderKanban,
  BookCheck,
  Inbox,
  Settings,
  GraduationCap,
  Dumbbell,
  MessageSquare,
  Trash2,
  Sparkles,
  Compass,
  Utensils,
  Archive,
  TrendingUp,
  Timer
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ViewType } from '../../types';
import { MosaicAmbientBG } from '../common/MosaicAmbientBG';
import { MosaicPixelGrid } from '../common/MosaicPixelGrid';

const SPRING = { type: 'spring' as const, stiffness: 460, damping: 36, mass: 0.8 };

export const Sidebar: React.FC = () => {
  const {
    currentView,
    selectedCustomAreaId,
    setCurrentView,
    areas,
    deleteCustomArea,
    inbox
  } = useStore();

  const unprocessedInboxCount = inbox.filter(i => i.status === 'inbox').length;

  const dailyNavItems: { id: ViewType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox className="w-4 h-4" />, badge: unprocessedInboxCount },
    { id: 'today', label: 'Today', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'focus', label: 'Focus', icon: <Timer className="w-4 h-4" /> },
    { id: 'journal', label: 'Journal', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" /> },
  ];

  const workspaceNavItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'tasks', label: 'Tasks', icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'goals', label: 'Goals', icon: <Target className="w-4 h-4" /> },
    { id: 'habits', label: 'Habits', icon: <Repeat className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <BookCheck className="w-4 h-4" /> },
    { id: 'plan-vs-reality', label: 'Plan vs Reality', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'heatmap', label: 'Life Heatmap', icon: <HeatmapIcon className="w-4 h-4" /> },
    { id: 'areas', label: 'Areas', icon: <Compass className="w-4 h-4" /> },
    { id: 'archive', label: 'Archive', icon: <Archive className="w-4 h-4" /> },
  ];

  const getAreaIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap': return <GraduationCap className="w-4 h-4" />;
      case 'Dumbbell': return <Dumbbell className="w-4 h-4" />;
      case 'Utensils': return <Utensils className="w-4 h-4" />;
      case 'FolderKanban': return <FolderKanban className="w-4 h-4" />;
      case 'MessageSquare': return <MessageSquare className="w-4 h-4" />;
      default: return <Compass className="w-4 h-4" />;
    }
  };

  const coreAreas = areas.filter(a => !a.isCustom && a.id !== 'projects');
  const customAreas = areas.filter(a => a.isCustom);

  const renderActivePill = () => (
    <>
      <motion.div
        layoutId="sidebar-active-bg"
        transition={SPRING}
        className="absolute inset-0 rounded-lg bg-sage-500/15 dark:bg-sage-500/20 border border-sage-500/25 dark:border-sage-500/30 shadow-[0_1px_2px_rgba(0,0,0,0.03)] -z-10"
      />
      <motion.div
        layoutId="sidebar-active-pill"
        transition={SPRING}
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-sage-500 dark:bg-sage-300"
      />
    </>
  );

  const renderNavButton = (item: { id: ViewType; label: string; icon: React.ReactNode; badge?: number }) => {
    const isActive = currentView === item.id;
    return (
      <button
        key={item.id}
        onClick={() => setCurrentView(item.id)}
        className={`w-full flex items-center justify-between px-3 py-1 rounded-lg text-[13px] transition-quiet relative group active:scale-[0.99] ${
          isActive
            ? 'text-sage-700 dark:text-sage-300 font-semibold'
            : 'text-primary-text/80 dark:text-zinc-400 font-medium hover:bg-warm-subtle/80 dark:hover:bg-warm-subtle-dark/80 hover:text-primary-text dark:hover:text-white'
        }`}
      >
        {isActive && renderActivePill()}

        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`transition-colors duration-150 shrink-0 ${isActive ? 'text-sage-600 dark:text-sage-300' : 'text-primary-secondary dark:text-zinc-400 group-hover:text-primary-text dark:group-hover:text-white'}`}>
            {item.icon}
          </span>
          <span className="truncate">{item.label}</span>
        </div>

        {item.badge && item.badge > 0 ? (
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-sage-500 text-white tabular-nums">
            {item.badge}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <aside className="w-64 border-r border-warm-border dark:border-warm-border-dark h-screen flex flex-col bg-warm-bg dark:bg-warm-bg-dark select-none shrink-0 transition-quiet relative overflow-hidden">
      <MosaicAmbientBG />

      <div className="relative z-10 flex flex-col h-full py-3.5 px-3 overflow-y-auto">
        {/* Brand Mark */}
        <button
          type="button"
          data-tauri-drag-region
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-3 px-2.5 py-1.5 mb-3 cursor-pointer group rounded-xl text-left transition-quiet hover:bg-warm-subtle/50 dark:hover:bg-warm-subtle-dark/50 active:scale-[0.98]"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sage-500 to-sage-600 flex items-center justify-center text-white group-hover:scale-105 transition-transform duration-200 shadow-subtle ring-1 ring-black/5 dark:ring-white/10">
            <div className="grid grid-cols-2 gap-1 w-4 h-4">
              <div className="bg-white/95 rounded-[2px] group-hover:scale-90 transition-transform duration-200" />
              <div className="bg-white/65 rounded-[2px] group-hover:scale-90 transition-transform duration-200 delay-75" />
              <div className="bg-white/45 rounded-[2px] group-hover:scale-90 transition-transform duration-200 delay-100" />
              <div className="bg-white/95 rounded-[2px] group-hover:scale-90 transition-transform duration-200 delay-150" />
            </div>
          </div>
          <div>
            <h1 className="font-serif tracking-tight text-xl font-medium text-primary-text dark:text-primary-text-dark leading-none">
              Mosaic
            </h1>
            <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark tracking-tight">
              Personal workspace
            </span>
          </div>
        </button>

        {/* Daily Navigation */}
        <nav aria-label="Daily navigation" className="space-y-0.5">
          <div className="px-3 text-[11px] font-medium text-primary-secondary/80 dark:text-primary-secondary-dark/80 mb-1">
            Daily
          </div>
          {dailyNavItems.map(renderNavButton)}
        </nav>

        <div className="my-2 border-t border-warm-border/70 dark:border-warm-border-dark/60" />

        {/* Workspace Navigation */}
        <nav aria-label="Workspace navigation" className="space-y-0.5">
          <div className="px-3 text-[11px] font-medium text-primary-secondary/80 dark:text-primary-secondary-dark/80 mb-1">
            Workspace
          </div>
          {workspaceNavItems.map(renderNavButton)}
        </nav>

        <div className="my-2 border-t border-warm-border/70 dark:border-warm-border-dark/60" />

        {/* Areas Section */}
        <div className="space-y-0.5 flex-1">
          <div className="px-3 text-[11px] font-medium text-primary-secondary/80 dark:text-primary-secondary-dark/80 mb-1">
            Life Areas
          </div>

          {coreAreas.map((area) => {
            const isAreaActive = currentView === (area.id as ViewType);
            return (
              <button
                key={area.id}
                onClick={() => setCurrentView(area.id as ViewType)}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-quiet relative group active:scale-[0.99] ${
                  isAreaActive
                    ? 'text-sage-700 dark:text-sage-300 font-semibold'
                    : 'text-primary-text/80 dark:text-zinc-400 font-medium hover:bg-warm-subtle/80 dark:hover:bg-warm-subtle-dark/80 hover:text-primary-text dark:hover:text-white'
                }`}
              >
                {isAreaActive && renderActivePill()}
                <span className={`transition-colors duration-150 shrink-0 ${isAreaActive ? 'text-sage-600 dark:text-sage-300' : 'text-primary-secondary dark:text-zinc-400 group-hover:text-primary-text dark:group-hover:text-white'}`}>
                  {getAreaIcon(area.icon)}
                </span>
                <span className="truncate">{area.name}</span>
              </button>
            );
          })}

          {customAreas.map((area) => {
            const isAreaActive = currentView === 'custom-area' && selectedCustomAreaId === area.id;
            return (
              <div
                key={area.id}
                className={`group w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] transition-quiet relative ${
                  isAreaActive
                    ? 'text-sage-700 dark:text-sage-300 font-semibold'
                    : 'text-primary-text/80 dark:text-zinc-400 font-medium hover:bg-warm-subtle/80 dark:hover:bg-warm-subtle-dark/80 hover:text-primary-text dark:hover:text-white'
                }`}
              >
                {isAreaActive && renderActivePill()}
                <button
                  onClick={() => setCurrentView('custom-area', area.id)}
                  className="flex items-center gap-2.5 flex-1 text-left min-w-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sage-500 shrink-0" />
                  <span className="truncate">{area.name}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete custom area "${area.name}"?`)) {
                      deleteCustomArea(area.id);
                      if (isAreaActive) setCurrentView('home');
                    }
                  }}
                  aria-label={`Delete ${area.name}`}
                  className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 hover:text-rose-500 transition-quiet p-1"
                  title="Delete area"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Pixel Clock Display */}
        <MosaicPixelGrid />

        {/* Footer / Settings */}
        <div className="pt-3 border-t border-warm-border/70 dark:border-warm-border-dark/60 mt-auto">
          <button
            onClick={() => setCurrentView('settings')}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-quiet relative group active:scale-[0.99] ${
              currentView === 'settings'
                ? 'text-sage-700 dark:text-sage-300 font-semibold'
                : 'text-primary-text/80 dark:text-zinc-400 font-medium hover:bg-warm-subtle/80 dark:hover:bg-warm-subtle-dark/80 hover:text-primary-text dark:hover:text-white'
            }`}
          >
            {currentView === 'settings' && renderActivePill()}
            <Settings className={`w-4 h-4 transition-transform duration-200 ${currentView === 'settings' ? 'text-sage-600 dark:text-sage-300 rotate-90' : 'text-primary-secondary dark:text-zinc-400 group-hover:rotate-45'}`} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
