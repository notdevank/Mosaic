import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { toast } from 'sonner';
import {
  BookOpen,
  Plus,
  Check,
  CheckSquare,
  Repeat,
  Calendar,
  MapPin,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Priority } from '../../types';
import { getTodayStr } from '../../utils/dateUtils';

const PRIORITY_STYLES: Record<Priority, { label: string; className: string }> = {
  high: {
    label: 'High',
    className:
      'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
  },
  medium: {
    label: 'Medium',
    className:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
  },
  low: {
    label: 'Low',
    className:
      'bg-warm-subtle dark:bg-warm-subtle-dark text-primary-secondary dark:text-primary-secondary-dark border-warm-border dark:border-warm-border-dark',
  },
};

export const TodayView: React.FC = () => {
  const {
    tasks,
    habits,
    events,
    dailyLogs,
    updateDailyLog,
    toggleTaskStatus,
    toggleHabitDate,
    parseAndAddTask,
    setCurrentView,
  } = useStore();

  const todayStr = getTodayStr();
  const todayDate = new Date();
  const [quickTaskInput, setQuickTaskInput] = useState('');
  const [recentlySaved, setRecentlySaved] = useState(false);

  const todayLog = dailyLogs[todayStr] || {
    date: todayStr,
    freeformNote: '',
    mood: 7,
    energy: 7,
    wins: [],
    problems: [],
    tomorrowIntention: '',
    manualTimeline: [],
    updatedAt: new Date().toISOString(),
  };

  const moodVal = todayLog.mood ?? 7;
  const energyVal = todayLog.energy ?? 7;

  const todayTasks = tasks.filter(
    (t) => (!t.dueDate || t.dueDate === todayStr) && t.status !== 'completed'
  );
  const completedTodayTasks = tasks.filter(
    (t) => t.status === 'completed' && (!t.dueDate || t.dueDate === todayStr)
  );
  const totalTodayTasks = completedTodayTasks.length + todayTasks.length;

  const todayEvents = [...events]
    .filter((e) => e.startDate === todayStr)
    .sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));

  const habitsCompletedToday = habits.filter((h) => Boolean(h.completionHistory[todayStr])).length;

  useEffect(() => {
    if (!recentlySaved) return;
    const timer = setTimeout(() => setRecentlySaved(false), 1600);
    return () => clearTimeout(timer);
  }, [recentlySaved, todayLog.updatedAt]);

  const handleLogUpdate = (updates: Partial<typeof todayLog>) => {
    updateDailyLog(todayStr, updates);
    setRecentlySaved(true);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTaskInput.trim();
    if (!trimmed) return;
    parseAndAddTask(trimmed);
    setQuickTaskInput('');
    toast.success('Task added');
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-2 sm:px-4 space-y-8 animate-in fade-in duration-200">
      {/* ── HEADER ── */}
      <header className="border-b border-warm-border dark:border-warm-border-dark pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark">
            {format(todayDate, 'EEEE, MMMM d, yyyy')}
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-medium text-primary-text dark:text-primary-text-dark tracking-tight">
            Today
          </h1>
        </div>

        <NumberFlowGroup>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark shadow-subtle">
              <CheckSquare className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300" />
              <span className="tabular-nums text-primary-text dark:text-primary-text-dark font-medium">
                <NumberFlow value={completedTodayTasks.length} />/{totalTodayTasks}
              </span>
              <span>Tasks</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark shadow-subtle">
              <Repeat className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300" />
              <span className="tabular-nums text-primary-text dark:text-primary-text-dark font-medium">
                <NumberFlow value={habitsCompletedToday} />/{habits.length}
              </span>
              <span>Habits</span>
            </div>
          </div>
        </NumberFlowGroup>
      </header>

      {/* ── 2-COLUMN DESKTOP GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Daily Log + Schedule */}
        <div className="lg:col-span-7 space-y-6">
          {/* Daily Log Card */}
          <section className="mosaic-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sage-600 dark:text-sage-300" />
                <h2 className="text-sm font-semibold text-primary-text dark:text-primary-text-dark">
                  Daily log
                </h2>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    recentlySaved ? 'bg-sage-500' : 'bg-sage-500/40'
                  }`}
                />
                <span>{recentlySaved ? 'Saved' : 'Auto-saved'}</span>
              </div>
            </div>

            <textarea
              value={todayLog.freeformNote}
              onChange={(e) => handleLogUpdate({ freeformNote: e.target.value })}
              placeholder="How is today unfolding? Capture thoughts, wins, or anything on your mind..."
              rows={6}
              className="w-full rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark border border-warm-border/80 dark:border-warm-border-dark px-4 py-3 font-sans text-sm leading-relaxed text-primary-text dark:text-primary-text-dark placeholder:text-primary-secondary focus:outline-none focus:border-sage-500 resize-none transition-quiet"
            />

            {/* Mood & Energy Sliders */}
            <NumberFlowGroup>
              <div className="pt-3 border-t border-warm-border/70 dark:border-warm-border-dark grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="today-mood-slider"
                      className="font-medium text-primary-secondary dark:text-primary-secondary-dark"
                    >
                      Mood
                    </label>
                    <NumberFlow
                      value={moodVal}
                      suffix="/10"
                      className="text-xs font-medium text-primary-text dark:text-primary-text-dark tabular-nums"
                    />
                  </div>
                  <input
                    id="today-mood-slider"
                    type="range"
                    min={1}
                    max={10}
                    value={moodVal}
                    onChange={(e) =>
                      handleLogUpdate({ mood: parseInt(e.target.value, 10) })
                    }
                    className="mosaic-slider w-full"
                    style={
                      {
                        '--slider-pct': `${((moodVal - 1) / 9) * 100}%`,
                      } as React.CSSProperties
                    }
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="today-energy-slider"
                      className="font-medium text-primary-secondary dark:text-primary-secondary-dark"
                    >
                      Energy
                    </label>
                    <NumberFlow
                      value={energyVal}
                      suffix="/10"
                      className="text-xs font-medium text-primary-text dark:text-primary-text-dark tabular-nums"
                    />
                  </div>
                  <input
                    id="today-energy-slider"
                    type="range"
                    min={1}
                    max={10}
                    value={energyVal}
                    onChange={(e) =>
                      handleLogUpdate({ energy: parseInt(e.target.value, 10) })
                    }
                    className="mosaic-slider w-full"
                    style={
                      {
                        '--slider-pct': `${((energyVal - 1) / 9) * 100}%`,
                      } as React.CSSProperties
                    }
                  />
                </div>
              </div>
            </NumberFlowGroup>
          </section>

          {/* Schedule Section */}
          <section className="mosaic-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-primary-text dark:text-primary-text-dark">
                Schedule
              </h2>
              <button
                type="button"
                onClick={() => setCurrentView('calendar')}
                className="text-xs font-medium text-sage-600 dark:text-sage-300 hover:underline transition-quiet"
              >
                Calendar →
              </button>
            </div>

            {todayEvents.length === 0 ? (
              <button
                type="button"
                onClick={() => setCurrentView('calendar')}
                className="w-full flex items-center justify-between py-3 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/50 border border-dashed border-warm-border dark:border-warm-border-dark text-left hover:border-sage-500/40 transition-quiet group"
              >
                <div className="flex items-center gap-2.5 text-xs text-primary-secondary dark:text-primary-secondary-dark">
                  <Calendar className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300 shrink-0" />
                  <span>No events scheduled for today.</span>
                </div>
                <span className="text-xs font-medium text-sage-600 dark:text-sage-300 group-hover:translate-x-0.5 transition-transform shrink-0">
                  Add event →
                </span>
              </button>
            ) : (
              <div className="space-y-2.5">
                {todayEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-stretch gap-3.5 p-3 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/60 border border-warm-border/80 dark:border-warm-border-dark"
                  >
                    <div className="w-16 shrink-0 flex flex-col justify-center text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                      {evt.isAllDay || !evt.startTime ? (
                        <span>All day</span>
                      ) : (
                        <>
                          <span className="text-primary-text dark:text-primary-text-dark font-medium">
                            {evt.startTime}
                          </span>
                          {evt.endTime && <span className="opacity-70">{evt.endTime}</span>}
                        </>
                      )}
                    </div>
                    <div
                      className="w-1 rounded-full shrink-0"
                      style={{ backgroundColor: evt.color || 'var(--accent-sage)' }}
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <span className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                        {evt.title}
                      </span>
                      {evt.location && (
                        <div className="flex items-center gap-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark mt-0.5 truncate">
                          <MapPin className="w-3 h-3 shrink-0 opacity-75" />
                          <span className="truncate">{evt.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Tasks + Habits */}
        <div className="lg:col-span-5 space-y-6">
          {/* Tasks Section */}
          <section className="mosaic-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-primary-text dark:text-primary-text-dark">
                  Tasks
                </h2>
                {totalTodayTasks > 0 && (
                  <span className="text-xs text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                    {completedTodayTasks.length}/{totalTodayTasks}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('tasks')}
                className="text-xs font-medium text-sage-600 dark:text-sage-300 hover:underline transition-quiet"
              >
                All tasks →
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} className="relative">
              <input
                type="text"
                value={quickTaskInput}
                onChange={(e) => setQuickTaskInput(e.target.value)}
                placeholder="Add task..."
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-xs focus:outline-none focus:border-sage-500 text-primary-text dark:text-primary-text-dark placeholder:text-primary-secondary transition-quiet"
              />
              <button
                type="submit"
                aria-label="Add task"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-sage-600 dark:text-sage-300 hover:bg-sage-500/10 transition-quiet active:scale-95"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="rounded-xl border border-warm-border dark:border-warm-border-dark overflow-hidden divide-y divide-warm-border dark:divide-warm-border-dark">
              {totalTodayTasks === 0 ? (
                <div className="p-4 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark">
                  No tasks for today.
                </div>
              ) : (
                <>
                  {todayTasks.map((task) => {
                    const prio = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-warm-subtle/50 dark:hover:bg-warm-subtle-dark/50 transition-quiet"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => toggleTaskStatus(task.id)}
                            aria-label={`Mark "${task.title}" complete`}
                            className="w-4 h-4 rounded border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark hover:border-sage-500 flex items-center justify-center shrink-0 transition-quiet"
                          />
                          <span className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                            {task.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {task.dueTime && (
                            <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                              {task.dueTime}
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${prio.className}`}>
                            {prio.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {completedTodayTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 opacity-55 bg-warm-subtle/30 dark:bg-warm-subtle-dark/30 transition-quiet"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          onClick={() => toggleTaskStatus(task.id)}
                          aria-label={`Mark "${task.title}" incomplete`}
                          className="w-4 h-4 rounded bg-sage-500 border border-sage-500 text-white flex items-center justify-center shrink-0 transition-quiet"
                        >
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        </motion.button>
                        <span className="text-xs font-medium line-through text-primary-secondary dark:text-primary-secondary-dark truncate">
                          {task.title}
                        </span>
                      </div>
                      {task.dueTime && (
                        <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums shrink-0">
                          {task.dueTime}
                        </span>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>

          {/* Habits Section */}
          <section className="mosaic-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-primary-text dark:text-primary-text-dark">
                Habits
              </h2>
              <NumberFlowGroup>
                <span className="text-xs font-medium text-sage-600 dark:text-sage-300 tabular-nums">
                  <NumberFlow value={habitsCompletedToday} />/{habits.length}
                </span>
              </NumberFlowGroup>
            </div>

            {habits.length === 0 ? (
              <button
                type="button"
                onClick={() => setCurrentView('habits')}
                className="w-full py-3 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/50 border border-dashed border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:border-sage-500/40 text-left transition-quiet"
              >
                No habits configured yet. Add one →
              </button>
            ) : (
              <div className="space-y-2">
                {habits.map((habit) => {
                  const isDone = Boolean(habit.completionHistory[todayStr]);
                  return (
                    <button
                      key={habit.id}
                      type="button"
                      onClick={() => toggleHabitDate(habit.id, todayStr)}
                      className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-xs text-left transition-quiet active:scale-[0.985] ${
                        isDone
                          ? 'bg-sage-500/10 dark:bg-sage-500/15 border-sage-500/30 text-sage-700 dark:text-sage-300 font-medium'
                          : 'bg-warm-subtle/35 dark:bg-warm-subtle-dark/60 border-warm-border dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark hover:border-sage-500/40'
                      }`}
                    >
                      <span className={`truncate ${isDone ? 'line-through opacity-70' : ''}`}>
                        {habit.name}
                      </span>
                      <motion.div
                        initial={false}
                        animate={{ scale: isDone ? [0.85, 1.08, 1] : 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-quiet ${
                          isDone
                            ? 'bg-sage-500 border-sage-500 text-white'
                            : 'border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark'
                        }`}
                      >
                        {isDone && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                      </motion.div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
