import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Home, Calendar, CheckSquare, BookOpen, Menu, X, Target, Repeat, Activity, FolderKanban, BookCheck, Inbox, Settings, Utensils, Archive, Compass, MessageSquare, TrendingUp, Dumbbell, GraduationCap, Sparkles, Timer } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ViewType } from '../../types';

export const BottomNav: React.FC = () => {
  const { currentView, setCurrentView, areas, inbox, setNewAreaOpen } = useStore();
  const [isMoreMenuOpen, setMoreMenuOpen] = useState(false);

  const mainTabs: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'today', label: 'Today', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'journal', label: 'Journal', icon: <BookCheck className="w-5 h-5" /> },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
  ];

  const moreItems: { id: ViewType; label: string; icon: React.ReactNode; customAreaId?: string }[] = [
    { id: 'focus', label: 'Focus', icon: <Timer className="w-5 h-5" /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox className="w-5 h-5" /> },
    { id: 'tasks', label: 'Tasks', icon: <CheckSquare className="w-5 h-5" /> },
    { id: 'goals', label: 'Goals', icon: <Target className="w-5 h-5" /> },
    { id: 'habits', label: 'Habits', icon: <Repeat className="w-5 h-5" /> },
    { id: 'heatmap', label: 'Life Heatmap', icon: <Activity className="w-5 h-5" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-5 h-5" /> },
    { id: 'reviews', label: 'Reviews', icon: <BookCheck className="w-5 h-5" /> },
    { id: 'plan-vs-reality', label: 'Plan vs Reality', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'areas', label: 'Areas', icon: <Compass className="w-5 h-5" /> },
    { id: 'archive', label: 'Archive', icon: <Archive className="w-5 h-5" /> },
    { id: 'academics', label: 'Academics', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'gym', label: 'Gym', icon: <Dumbbell className="w-5 h-5" /> },
    { id: 'nutrition', label: 'Nutrition', icon: <Utensils className="w-5 h-5" /> },
    { id: 'communication', label: 'People', icon: <MessageSquare className="w-5 h-5" /> },
    ...areas.filter(a => a.isCustom).map(a => ({
      id: 'custom-area' as ViewType,
      label: a.name,
      icon: <Sparkles className="w-5 h-5" />,
      customAreaId: a.id
    })),
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Slide-out Drawer for More */}
      <AnimatePresence>
        {isMoreMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="md:hidden fixed inset-0 bg-black/45 z-40 backdrop-blur-sm"
            onClick={() => setMoreMenuOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="absolute bottom-16 left-0 right-0 bg-warm-bg dark:bg-warm-bg-dark rounded-t-2xl p-5 border-t border-warm-border dark:border-warm-border-dark max-h-[75vh] overflow-y-auto shadow-elevated"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-warm-border dark:border-warm-border-dark">
                <span className="font-serif text-lg">Workspace</span>
                <button
                  onClick={() => setMoreMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-primary-secondary hover:text-primary-text rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {moreItems.map((item) => {
                  const isSelected = item.customAreaId
                    ? currentView === 'custom-area' && useStore.getState().selectedCustomAreaId === item.customAreaId
                    : currentView === item.id;
                  return (
                  <button
                    key={`${item.id}-${item.customAreaId || 'core'}`}
                    onClick={() => {
                      setCurrentView(item.id, item.customAreaId);
                      setMoreMenuOpen(false);
                    }}
                    className={`min-h-[60px] flex flex-col items-center justify-center p-3 rounded-xl border transition-quiet active:scale-[0.97] ${
                      isSelected
                        ? 'bg-sage-500/15 border-sage-500/40 text-sage-700 dark:text-sage-300'
                        : 'border-warm-border dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark'
                    }`}
                  >
                    {item.icon}
                    <span className="text-[11px] mt-1.5 font-medium truncate max-w-full">{item.label}</span>
                  </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-warm-bg dark:bg-warm-bg-dark border-t border-warm-border dark:border-warm-border-dark flex items-center justify-around z-30 px-2">
        {mainTabs.map((tab) => {
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setCurrentView(tab.id);
                setMoreMenuOpen(false);
              }}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-quiet ${
                isActive ? 'text-sage-600 dark:text-sage-300' : 'text-primary-secondary'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        <button
          onClick={() => setMoreMenuOpen(!isMoreMenuOpen)}
          className={`flex flex-col items-center justify-center flex-1 h-full transition-quiet ${
            isMoreMenuOpen ? 'text-sage-600 dark:text-sage-300' : 'text-primary-secondary'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">More</span>
        </button>
      </div>
    </>
  );
};
