import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Toaster } from 'sonner';
import { useStore } from './store/useStore';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';
import { Header } from './components/layout/Header';
import { QuickCaptureModal } from './components/common/QuickCaptureModal';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { NewAreaModal } from './components/common/NewAreaModal';
import { PinLockScreen } from './components/common/PinLockScreen';
import { UserSetupModal } from './components/common/UserSetupModal';
import { soundManager } from './utils/soundUtils';

// Views & Areas
import { 
  HomeView, 
  TodayView, 
  FocusView,
  JournalView, 
  CalendarView, 
  TasksView, 
  GoalsView, 
  HabitsView, 
  DailyLogView, 
  HeatmapView, 
  ProjectsView, 
  ReviewsView, 
  PlanVsRealityView,
  InboxView, 
  ArchiveView, 
  AreasView, 
  SettingsView 
} from './components/views';
import { 
  AcademicsArea, 
  GymArea, 
  CommunicationArea, 
  NutritionArea, 
  CustomAreaView 
} from './components/areas';

export const App: React.FC = () => {
  const { currentView, selectedCustomAreaId, userSettings, setCurrentView } = useStore();
  const [isLocked, setIsLocked] = useState(true);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    soundManager.setEnabled(userSettings.soundEnabled !== false);
  }, [userSettings.soundEnabled]);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setCurrentView('focus');
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [setCurrentView]);

  useEffect(() => {
    // Sync dark mode class on mount and system theme changes
    const applyTheme = () => {
      const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark =
        userSettings.theme === 'dark' ||
        (userSettings.theme as string) === 'pitch-obsidian' ||
        (userSettings.theme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', shouldBeDark);
      setResolvedTheme(shouldBeDark ? 'dark' : 'light');
    };

    applyTheme();
    if (userSettings.theme !== 'system' || typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [userSettings.theme]);

  // 1st Time User Setup (Username creation)
  const isAccountSetupNeeded = !userSettings.userName && !userSettings.hasCompletedTutorial;
  if (isAccountSetupNeeded) {
    return <UserSetupModal onCompleted={() => setIsLocked(false)} />;
  }

  // Passcode PIN Prompt on Startup (Only if pinEnabled is explicitly true)
  if (isLocked && userSettings.pinEnabled && userSettings.pinCode) {
    return <PinLockScreen onUnlocked={() => setIsLocked(false)} />;
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home': return <HomeView />;
      case 'today': return <TodayView />;
      case 'focus': return <FocusView />;
      case 'journal': return <JournalView />;
      case 'calendar': return <CalendarView />;
      case 'tasks': return <TasksView />;
      case 'goals': return <GoalsView />;
      case 'habits': return <HabitsView />;
      case 'daily-log': return <DailyLogView />;
      case 'heatmap': return <HeatmapView />;
      case 'projects': return <ProjectsView />;
      case 'reviews': return <ReviewsView />;
      case 'plan-vs-reality': return <PlanVsRealityView />;
      case 'inbox': return <InboxView />;
      case 'academics': return <AcademicsArea />;
      case 'gym': return <GymArea />;
      case 'communication': return <CommunicationArea />;
      case 'nutrition': return <NutritionArea />;
      case 'custom-area': return <CustomAreaView />;
      case 'areas': return <AreasView />;
      case 'archive': return <ArchiveView />;
      case 'settings': return <SettingsView />;
      default: return <HomeView />;
    }
  };

  const activeRouteKey = currentView === 'custom-area' ? `custom-${selectedCustomAreaId || 'none'}` : currentView;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen bg-warm-bg dark:bg-warm-bg-dark text-primary-text dark:text-primary-text-dark font-sans overflow-hidden">
        {/* Desktop Persistent Sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
          <Header />
          
          <main className="flex-1 overflow-y-auto px-4 sm:px-8 pb-20 md:pb-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeRouteKey}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                {renderCurrentView()}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Mobile Navigation */}
          <BottomNav />
        </div>

        {/* Global Modals & Toasts */}
        <QuickCaptureModal />
        <GlobalSearchModal />
        <NewAreaModal />
        <Toaster position="bottom-right" richColors closeButton theme={resolvedTheme} />
      </div>
    </MotionConfig>
  );
};

export default App;
