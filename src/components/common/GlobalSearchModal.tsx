import React, { useState, useEffect, useMemo } from 'react';
import { Command } from 'cmdk';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import {
  Search,
  X,
  CheckSquare,
  Target,
  Calendar,
  FolderKanban,
  BookOpen,
  User,
  Dumbbell,
  GraduationCap,
  Inbox,
  BookCheck,
  Sparkles,
  Scale,
  Timer,
  Sun,
  Moon,
  Plus,
  Repeat,
  Settings,
  Activity,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ViewType } from '../../types';

interface SearchEntry {
  id: string;
  type: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords: string[];
  view: ViewType;
  customAreaId?: string;
  icon: React.ReactNode;
}

export const GlobalSearchModal: React.FC = () => {
  const {
    isGlobalSearchOpen,
    setGlobalSearchOpen,
    setQuickCaptureOpen,
    setCurrentView,
    startFocusSession,
    updateUserSettings,
    parseAndAddTask,
    userSettings,
    tasks,
    events,
    goals,
    projects,
    dailyLogs,
    courses,
    assignments,
    exams,
    journalEntries,
    inbox,
    reviews,
    workoutLogs,
    people,
  } = useStore();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(!isGlobalSearchOpen);
      }
      if (e.key === 'Escape' && isGlobalSearchOpen) {
        setGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGlobalSearchOpen, setGlobalSearchOpen]);

  useEffect(() => {
    if (!isGlobalSearchOpen) {
      setQuery('');
    }
  }, [isGlobalSearchOpen]);

  const closeModal = () => {
    setGlobalSearchOpen(false);
    setQuery('');
  };

  const handleSelectResult = (entry: SearchEntry) => {
    setCurrentView(entry.view, entry.customAreaId);
    closeModal();
  };

  const groupedEntries = useMemo(() => {
    const groups: { heading: string; items: SearchEntry[] }[] = [];

    const pushGroup = (heading: string, items: SearchEntry[]) => {
      if (items.length > 0) {
        groups.push({ heading, items });
      }
    };

    pushGroup(
      'Tasks',
      tasks.map((t) => ({
        id: t.id,
        type: 'Task',
        group: 'Tasks',
        title: t.title,
        subtitle: t.dueDate ? `Due ${t.dueDate}` : 'Task',
        keywords: [t.description, t.dueDate, 'task'].filter(Boolean) as string[],
        view: 'tasks',
        icon: <CheckSquare className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Events',
      events.map((e) => ({
        id: e.id,
        type: 'Event',
        group: 'Events',
        title: e.title,
        subtitle: e.startDate,
        keywords: [e.startDate, e.location, e.notes, 'event', 'calendar'].filter(Boolean) as string[],
        view: 'calendar',
        icon: <Calendar className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Goals',
      goals.map((g) => ({
        id: g.id,
        type: 'Goal',
        group: 'Goals',
        title: g.title,
        subtitle: `${g.progress}% completed`,
        keywords: [g.description, 'goal'].filter(Boolean) as string[],
        view: 'goals',
        icon: <Target className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Projects',
      projects.map((p) => ({
        id: p.id,
        type: 'Project',
        group: 'Projects',
        title: p.name,
        subtitle: p.status,
        keywords: [p.description, p.status, 'project'].filter(Boolean) as string[],
        view: 'projects',
        icon: <FolderKanban className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Courses',
      courses.map((c) => ({
        id: c.id,
        type: 'Course',
        group: 'Courses',
        title: `${c.code} — ${c.name}`,
        subtitle: c.instructor,
        keywords: [c.code, c.name, c.instructor, 'course', 'academics'].filter(Boolean) as string[],
        view: 'academics',
        icon: <GraduationCap className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Assignments',
      assignments.map((a) => ({
        id: a.id,
        type: 'Assignment',
        group: 'Assignments',
        title: a.title,
        subtitle: `Due ${a.deadline}`,
        keywords: [a.deadline, 'assignment', 'academics'].filter(Boolean) as string[],
        view: 'academics',
        icon: <GraduationCap className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Exams',
      exams.map((ex) => ({
        id: ex.id,
        type: 'Exam',
        group: 'Exams',
        title: ex.title,
        subtitle: `${ex.date}${ex.time ? ` · ${ex.time}` : ''}`,
        keywords: [ex.location, ex.date, 'exam', 'academics'].filter(Boolean) as string[],
        view: 'academics',
        icon: <GraduationCap className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Workouts',
      workoutLogs.map((w) => ({
        id: w.id,
        type: 'Workout',
        group: 'Workouts',
        title: w.name,
        subtitle: `${w.date} (${w.durationMinutes}m)`,
        keywords: [w.notes, w.date, 'workout', 'gym'].filter(Boolean) as string[],
        view: 'gym',
        icon: <Dumbbell className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'People',
      people.map((p) => ({
        id: p.id,
        type: 'Person',
        group: 'People',
        title: p.name,
        subtitle: p.relationshipContext,
        keywords: [p.relationshipContext, 'person', 'communication'].filter(Boolean) as string[],
        view: 'communication',
        icon: <User className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Daily Logs',
      Object.values(dailyLogs)
        .filter((l) => Boolean(l.freeformNote?.trim()))
        .map((l) => ({
          id: l.date,
          type: 'Daily Log',
          group: 'Daily Logs',
          title: `Daily Log: ${l.date}`,
          subtitle: `${l.freeformNote.slice(0, 60)}${l.freeformNote.length > 60 ? '...' : ''}`,
          keywords: [l.freeformNote, l.date, 'daily log'].filter(Boolean) as string[],
          view: 'daily-log',
          icon: <BookOpen className="w-4 h-4 text-sage-500" />,
        }))
    );

    pushGroup(
      'Journal',
      (journalEntries || []).map((j) => ({
        id: j.id,
        type: 'Journal',
        group: 'Journal',
        title: j.title || 'Untitled Journal Entry',
        subtitle: j.content.slice(0, 60),
        keywords: [j.content, ...(j.tags || []), 'journal'].filter(Boolean) as string[],
        view: 'journal',
        icon: <Sparkles className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Inbox',
      inbox.map((i) => ({
        id: i.id,
        type: 'Inbox',
        group: 'Inbox',
        title: i.content,
        subtitle: i.createdAt,
        keywords: ['inbox'],
        view: 'inbox',
        icon: <Inbox className="w-4 h-4 text-sage-500" />,
      }))
    );

    pushGroup(
      'Reviews',
      reviews.map((r) => ({
        id: r.id,
        type: 'Review',
        group: 'Reviews',
        title: `${r.periodType.toUpperCase()} Review (${r.startDate} to ${r.endDate})`,
        subtitle: r.wentWell || r.prioritiesNextPeriod,
        keywords: [
          r.wentWell,
          r.didNotGoWell,
          r.shouldChange,
          r.prioritiesNextPeriod,
          'review',
        ].filter(Boolean) as string[],
        view: 'reviews',
        icon: <BookCheck className="w-4 h-4 text-sage-500" />,
      }))
    );

    return groups;
  }, [
    tasks,
    events,
    goals,
    projects,
    courses,
    assignments,
    exams,
    workoutLogs,
    people,
    dailyLogs,
    journalEntries,
    inbox,
    reviews,
  ]);

  const hasQuery = query.trim().length > 0;

  return (
    <AnimatePresence>
      {isGlobalSearchOpen && (
        <motion.div
          key="global-search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          onClick={closeModal}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
        >
          <motion.div
            key="global-search-dialog"
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="bg-warm-bg dark:bg-warm-bg-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-xl shadow-elevated overflow-hidden"
          >
            <Command label="Global Search" loop className="flex flex-col w-full">
              {/* Search Input Bar */}
              <div className="flex items-center px-4 py-3 border-b border-warm-border dark:border-warm-border-dark gap-3">
                <Search className="w-4 h-4 shrink-0 text-primary-secondary dark:text-stone-300" />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Search tasks, goals, courses, logs, people..."
                  className="w-full !bg-transparent border-0 text-sm text-primary-text dark:text-primary-text-dark placeholder-primary-secondary focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery('')}
                    className="p-1 rounded-lg text-primary-secondary hover:text-primary-text dark:hover:text-white transition-quiet"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close global search"
                  onClick={closeModal}
                  className="p-1 rounded-lg text-primary-secondary hover:text-primary-text dark:hover:text-white transition-quiet"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Results List / Command Palette Actions */}
              <Command.List className="max-h-96 overflow-y-auto p-2">
                <Command.Empty className="py-8 text-center text-xs text-primary-secondary dark:text-stone-300">
                  No results found for "{query}".
                </Command.Empty>

                <Command.Group
                  heading="Quick Actions"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-primary-secondary"
                >
                  {hasQuery && (
                    <Command.Item
                      value={`action:create-task ${query}`}
                      forceMount
                      onSelect={() => {
                        const raw = query.trim();
                        if (!raw) return;
                        parseAndAddTask(raw);
                        toast.success(`Task added: "${raw}"`);
                        closeModal();
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-sage-500/15 hover:bg-sage-500/10 border border-sage-500/20 mb-1"
                    >
                      <div className="flex items-center gap-3 text-xs font-medium text-sage-700 dark:text-sage-300 min-w-0">
                        <Plus className="w-4 h-4 shrink-0" />
                        <span className="truncate">Create task: &ldquo;{query.trim()}&rdquo;</span>
                      </div>
                      <span className="text-[10px] font-mono text-sage-600 dark:text-sage-300 shrink-0 ml-2">
                        Enter
                      </span>
                    </Command.Item>
                  )}

                  <Command.Item
                    value="action:start-focus Start 25m Deep Work Focus Timer"
                    keywords={['focus', 'pomodoro', 'timer', 'deep work']}
                    onSelect={() => {
                      startFocusSession();
                      setCurrentView('focus');
                      toast.success('Focus session started');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <Timer className="w-4 h-4 text-sage-500" />
                      <span>Start Deep Work Focus Session</span>
                    </div>
                    <kbd className="text-[10px] font-mono text-primary-secondary px-1.5 py-0.5 rounded bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark">Ctrl + Shift + F</kbd>
                  </Command.Item>

                  <Command.Item
                    value="action:toggle-theme Toggle Light Dark Mode Appearance"
                    keywords={['theme', 'dark', 'light', 'mode', 'appearance']}
                    onSelect={() => {
                      const isDark = document.documentElement.classList.contains('dark');
                      const nextTheme = isDark ? 'light' : 'dark';
                      document.documentElement.classList.toggle('dark', !isDark);
                      updateUserSettings({ theme: nextTheme });
                      toast.success(`Switched to ${nextTheme} theme`);
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      {userSettings.theme === 'dark' ? (
                        <Sun className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Moon className="w-4 h-4 text-sage-500" />
                      )}
                      <span>Toggle Light / Dark Theme</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary capitalize">{userSettings.theme}</span>
                  </Command.Item>

                  <Command.Item
                    value="action:quick-capture Quick Capture Thought Task Note"
                    keywords={['capture', 'new', 'task', 'thought', 'note']}
                    onSelect={() => {
                      closeModal();
                      setQuickCaptureOpen(true);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <CheckSquare className="w-4 h-4 text-sage-500" />
                      <span>Quick Capture (Thought, Task, Note)</span>
                    </div>
                    <kbd className="text-[10px] font-mono text-primary-secondary px-1.5 py-0.5 rounded bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark">Ctrl + Shift + C</kbd>
                  </Command.Item>

                  <Command.Item
                    value="action:write-journal Write Journal Entry"
                    keywords={['journal', 'write', 'diary', 'reflection']}
                    onSelect={() => {
                      setCurrentView('journal');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <BookOpen className="w-4 h-4 text-sage-500" />
                      <span>Write Journal Entry</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Journal</span>
                  </Command.Item>

                  <Command.Item
                    value="action:open-today Open Today's Canvas"
                    keywords={['today', 'canvas', 'daily']}
                    onSelect={() => {
                      setCurrentView('today');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <Calendar className="w-4 h-4 text-sage-500" />
                      <span>Open Today’s Canvas</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Today</span>
                  </Command.Item>

                  <Command.Item
                    value="action:open-habits Open Habits Tracker"
                    keywords={['habits', 'streaks', 'rituals']}
                    onSelect={() => {
                      setCurrentView('habits');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <Repeat className="w-4 h-4 text-sage-500" />
                      <span>Open Habits Tracker</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Habits</span>
                  </Command.Item>

                  <Command.Item
                    value="action:open-heatmap Open Life Heatmap"
                    keywords={['heatmap', 'activity', 'matrix']}
                    onSelect={() => {
                      setCurrentView('heatmap');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <Activity className="w-4 h-4 text-sage-500" />
                      <span>Open Life Heatmap</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Heatmap</span>
                  </Command.Item>

                  <Command.Item
                    value="action:plan-vs-reality Open Plan vs Reality"
                    keywords={['plan', 'reality', 'comparison', 'review']}
                    onSelect={() => {
                      setCurrentView('plan-vs-reality');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <Scale className="w-4 h-4 text-sage-500" />
                      <span>Open Plan vs Reality</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Plan vs Reality</span>
                  </Command.Item>

                  <Command.Item
                    value="action:open-archive Open Life Archive"
                    keywords={['archive', 'life', 'history']}
                    onSelect={() => {
                      setCurrentView('archive');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <FolderKanban className="w-4 h-4 text-sage-500" />
                      <span>Open Life Archive</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Archive</span>
                  </Command.Item>

                  <Command.Item
                    value="action:open-settings Open Settings Preferences Sync Backup"
                    keywords={['settings', 'preferences', 'sync', 'backup', 'pin']}
                    onSelect={() => {
                      setCurrentView('settings');
                      closeModal();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-left transition-quiet data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                  >
                    <div className="flex items-center gap-3 text-xs font-medium text-primary-text dark:text-white">
                      <Settings className="w-4 h-4 text-sage-500" />
                      <span>Open Settings &amp; Sync</span>
                    </div>
                    <span className="text-[11px] text-primary-secondary">Go to Settings</span>
                  </Command.Item>
                </Command.Group>

                {hasQuery &&
                  groupedEntries.map((group) => (
                    <Command.Group
                      key={group.heading}
                      heading={group.heading}
                      className="mt-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-primary-secondary"
                    >
                      {group.items.map((res) => (
                        <Command.Item
                          key={`${res.type}-${res.id}`}
                          value={`${res.title} — ${res.type} (${res.id})`}
                          keywords={res.keywords}
                          onSelect={() => handleSelectResult(res)}
                          className="w-full flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-quiet text-left group data-[selected=true]:bg-warm-subtle dark:data-[selected=true]:bg-warm-subtle-dark hover:bg-warm-subtle/70 dark:hover:bg-warm-subtle-dark/70"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark group-data-[selected=true]:bg-warm-bg dark:group-data-[selected=true]:bg-warm-bg-dark shrink-0">
                              {res.icon}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                                {res.title}
                              </div>
                              {res.subtitle && (
                                <div className="text-[11px] text-primary-secondary dark:text-stone-300 truncate">
                                  {res.subtitle}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="ml-3 shrink-0 text-[11px] capitalize font-medium text-primary-secondary dark:text-primary-secondary-dark px-2 py-0.5 rounded-lg border border-warm-border dark:border-warm-border-dark">
                            {res.type}
                          </span>
                        </Command.Item>
                      ))}
                    </Command.Group>
                  ))}
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
