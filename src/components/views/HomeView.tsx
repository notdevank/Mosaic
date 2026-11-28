import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { toast } from 'sonner';
import {
  CheckSquare,
  Repeat,
  Target,
  BookOpen,
  ArrowRight,
  MessageSquare,
  Plus,
  Check,
  Calendar,
  MapPin,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Priority } from '../../types';
import { getTodayStr, formatShortDate } from '../../utils/dateUtils';

function getGreetingText(customGreeting?: string): string {
  if (customGreeting && customGreeting.trim()) {
    return customGreeting.trim();
  }
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Good Morning';
  if (h >= 12 && h < 17) return 'Good Afternoon';
  if (h >= 17 && h < 21) return 'Good Evening';
  return 'Late Night';
}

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

export const HomeView: React.FC = () => {
  const {
    userSettings,
    tasks,
    habits,
    goals,
    dailyLogs,
    events,
    people,
    toggleTaskStatus,
    toggleHabitDate,
    parseAndAddTask,
    setCurrentView,
    setQuickCaptureOpen,
  } = useStore();

  const todayStr = getTodayStr();
  const [quickTaskInput, setQuickTaskInput] = useState('');

  // Live clock
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Derived data
  const todayTasks = tasks.filter(
    (t) => (!t.dueDate || t.dueDate === todayStr) && t.status !== 'completed'
  );
  const completedToday = tasks.filter(
    (t) => t.status === 'completed' && (!t.dueDate || t.dueDate === todayStr)
  );
  const totalTodayTasks = todayTasks.length + completedToday.length;

  const todayEvents = [...events]
    .filter((e) => e.startDate === todayStr)
    .sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));

  const habitsDone = habits.filter((h) => Boolean(h.completionHistory[todayStr])).length;
  const activeGoals = goals.filter((g) => g.status === 'active');
  const goalAvgPct =
    activeGoals.length > 0
      ? Math.round(activeGoals.reduce((acc, g) => acc + Math.min(100, Math.max(0, g.progress)), 0) / activeGoals.length)
      : 0;
  const todayLog = dailyLogs[todayStr];
  const dueFollowUps = (people || []).filter(
    (p) => p.nextFollowUpDate && p.nextFollowUpDate <= todayStr
  );

  const sections = userSettings.homeSections || {
    schedule: true,
    tasks: true,
    habits: true,
    goals: true,
    dailyLog: true,
  };

  // Waking-day progress: 06:00 (360m) to 24:00 (1440m), span = 1080m
  const minutesSinceMidnight = time.getHours() * 60 + time.getMinutes();
  const dayProgress = Math.min(100, Math.max(0, ((minutesSinceMidnight - 360) / 1080) * 100));

  const taskPct = totalTodayTasks > 0 ? (completedToday.length / totalTodayTasks) * 100 : 0;
  const habitPct = habits.length > 0 ? (habitsDone / habits.length) * 100 : 0;

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTaskInput.trim();
    if (!trimmed) return;
    parseAndAddTask(trimmed);
    setQuickTaskInput('');
    toast.success('Task added');
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-2 sm:px-4 space-y-8 animate-in fade-in duration-300">
      {/* ── HERO BAND ── */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-3 min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark">
            <span className="w-1.5 h-1.5 rounded-full bg-sage-500 dark:bg-sage-300" />
            <span>{format(time, 'EEEE, MMMM d')}</span>
          </div>

          <h1 className="font-serif text-4xl md:text-5xl font-medium text-primary-text dark:text-primary-text-dark tracking-tight leading-[1.08]">
            {getGreetingText(userSettings.greeting)},{' '}
            <span className="text-sage-600 dark:text-sage-300 block sm:inline">
              {userSettings.userName || 'Devank'}.
            </span>
          </h1>

          <p className="text-sm text-primary-secondary dark:text-primary-secondary-dark max-w-md leading-relaxed">
            {todayTasks.length === 0 && totalTodayTasks > 0
              ? 'Everything on your list for today is wrapped up.'
              : todayTasks.length > 0
                ? `${todayTasks.length} ${todayTasks.length === 1 ? 'task' : 'tasks'} open today${
                    todayEvents.length > 0
                      ? ` and ${todayEvents.length} scheduled ${todayEvents.length === 1 ? 'event' : 'events'}`
                      : ''
                  }.`
                : 'A clear slate for the day ahead.'}
          </p>
        </div>

        <DayArcInstrument time={time} progress={dayProgress} />
      </header>

      {/* ── SNAPSHOT STRIP ── */}
      <NumberFlowGroup>
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <SnapshotTile
            icon={<CheckSquare className="w-4 h-4 text-sage-600 dark:text-sage-300" />}
            label="Tasks"
            value={completedToday.length}
            sub={`of ${totalTodayTasks} done`}
            progress={taskPct}
            onClick={() => setCurrentView('tasks')}
          />
          <SnapshotTile
            icon={<Repeat className="w-4 h-4 text-sage-600 dark:text-sage-300" />}
            label="Habits"
            value={habitsDone}
            sub={`of ${habits.length} today`}
            progress={habitPct}
            onClick={() => setCurrentView('habits')}
          />
          <SnapshotTile
            icon={<Target className="w-4 h-4 text-sage-600 dark:text-sage-300" />}
            label="Goals"
            value={activeGoals.length}
            sub={activeGoals.length === 1 ? 'active goal' : 'active goals'}
            progress={goalAvgPct}
            onClick={() => setCurrentView('goals')}
          />
        </section>
      </NumberFlowGroup>

      {/* ── MAIN 2-COLUMN DESKTOP GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Today's Tasks */}
          {sections.tasks && (
            <CardSection
              title="Today's tasks"
              trailing={
                totalTodayTasks > 0 ? (
                  <span className="text-xs text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                    {completedToday.length}/{totalTodayTasks}
                  </span>
                ) : undefined
              }
              action="View all"
              onAction={() => setCurrentView('tasks')}
            >
              <form onSubmit={handleQuickAddTask} className="relative">
                <input
                  type="text"
                  value={quickTaskInput}
                  onChange={(e) => setQuickTaskInput(e.target.value)}
                  placeholder="Add a task for today..."
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-xs text-primary-text dark:text-primary-text-dark placeholder:text-primary-secondary focus:outline-none focus:border-sage-500 transition-quiet"
                />
                <button
                  type="submit"
                  aria-label="Add task"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-sage-600 dark:text-sage-300 hover:bg-sage-500/10 transition-quiet active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              {totalTodayTasks === 0 ? (
                <div className="flex items-center justify-between py-4 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/50 border border-dashed border-warm-border dark:border-warm-border-dark">
                  <span className="text-xs text-primary-secondary dark:text-primary-secondary-dark">
                    No tasks scheduled for today yet.
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuickCaptureOpen(true)}
                    className="text-xs font-medium text-sage-600 dark:text-sage-300 hover:underline shrink-0 ml-3"
                  >
                    Quick capture
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-warm-border dark:border-warm-border-dark overflow-hidden divide-y divide-warm-border dark:divide-warm-border-dark">
                  {todayTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      title={task.title}
                      done={false}
                      time={task.dueTime}
                      priority={task.priority}
                      onToggle={() => toggleTaskStatus(task.id)}
                    />
                  ))}
                  {completedToday.map((task) => (
                    <TaskRow
                      key={task.id}
                      title={task.title}
                      done
                      time={task.dueTime}
                      priority={task.priority}
                      onToggle={() => toggleTaskStatus(task.id)}
                    />
                  ))}
                </div>
              )}
            </CardSection>
          )}

          {/* Today's Schedule */}
          {sections.schedule && (
            <CardSection
              title="Today's schedule"
              action="Calendar"
              onAction={() => setCurrentView('calendar')}
            >
              {todayEvents.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setCurrentView('calendar')}
                  className="w-full flex items-center justify-between py-3 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/50 border border-dashed border-warm-border dark:border-warm-border-dark text-left hover:border-sage-500/40 transition-quiet group"
                >
                  <div className="flex items-center gap-2.5 text-xs text-primary-secondary dark:text-primary-secondary-dark">
                    <Calendar className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300 shrink-0" />
                    <span>Nothing on your calendar today.</span>
                  </div>
                  <span className="text-xs font-medium text-sage-600 dark:text-sage-300 group-hover:translate-x-0.5 transition-transform shrink-0">
                    Open calendar →
                  </span>
                </button>
              ) : (
                <div className="space-y-2.5">
                  {todayEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="flex items-stretch gap-3.5 p-3 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/60 border border-warm-border/80 dark:border-warm-border-dark"
                    >
                      {/* Time rail */}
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
                        <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                          {evt.title}
                        </div>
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
            </CardSection>
          )}

          {/* Follow-ups Due */}
          {dueFollowUps.length > 0 && (
            <CardSection
              title="Follow-ups due"
              action="People"
              onAction={() => setCurrentView('communication')}
            >
              <div className="space-y-2">
                {dueFollowUps.slice(0, 4).map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setCurrentView('communication')}
                    className="w-full flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/60 border border-warm-border dark:border-warm-border-dark hover:border-sage-500/40 text-left transition-quiet active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-sage-500/15 dark:bg-sage-500/15 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                          {person.name}
                        </div>
                        {person.relationshipContext && (
                          <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark truncate">
                            {person.relationshipContext}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-sage-600 dark:text-sage-300 shrink-0 ml-3 tabular-nums">
                      {person.nextFollowUpDate === todayStr
                        ? 'Today'
                        : person.nextFollowUpDate
                          ? formatShortDate(person.nextFollowUpDate)
                          : ''}
                    </span>
                  </button>
                ))}
              </div>
            </CardSection>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Habits */}
          {sections.habits && (
            <CardSection
              title="Habits"
              trailing={
                habits.length > 0 ? (
                  <NumberFlowGroup>
                    <span className="text-xs font-medium text-sage-600 dark:text-sage-300 tabular-nums">
                      <NumberFlow value={habitsDone} /> / {habits.length}
                    </span>
                  </NumberFlowGroup>
                ) : undefined
              }
              action="All"
              onAction={() => setCurrentView('habits')}
            >
              {habits.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setCurrentView('habits')}
                  className="w-full py-3 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/50 border border-dashed border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:border-sage-500/40 text-left transition-quiet"
                >
                  Create a daily habit to track consistency →
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
                  {habits.map((habit) => {
                    const isDone = Boolean(habit.completionHistory[todayStr]);
                    return (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => toggleHabitDate(habit.id, todayStr)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs transition-quiet active:scale-[0.985] ${
                          isDone
                            ? 'bg-sage-500/10 dark:bg-sage-500/15 border-sage-500/30 text-sage-700 dark:text-sage-300'
                            : 'bg-warm-subtle/35 dark:bg-warm-subtle-dark/60 border-warm-border dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark hover:border-sage-500/35'
                        }`}
                      >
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
                        <span className={`font-medium truncate ${isDone ? 'line-through opacity-65' : ''}`}>
                          {habit.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardSection>
          )}

          {/* Focus Goals */}
          {sections.goals && (
            <CardSection
              title="Focus goals"
              action="All"
              onAction={() => setCurrentView('goals')}
            >
              {activeGoals.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setCurrentView('goals')}
                  className="w-full py-3 px-3.5 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/50 border border-dashed border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:border-sage-500/40 text-left transition-quiet"
                >
                  Set an active goal to keep front of mind →
                </button>
              ) : (
                <NumberFlowGroup>
                  <div className="space-y-4">
                    {activeGoals.slice(0, 3).map((goal) => {
                      const clamped = Math.min(100, Math.max(0, goal.progress));
                      return (
                        <div key={goal.id} className="space-y-1.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                                {goal.title}
                              </div>
                              {goal.targetDate && (
                                <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark mt-0.5 tabular-nums">
                                  Target {formatShortDate(goal.targetDate)}
                                </div>
                              )}
                            </div>
                            <NumberFlow
                              value={clamped}
                              suffix="%"
                              className="text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark tabular-nums shrink-0"
                            />
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-warm-subtle dark:bg-warm-subtle-dark overflow-hidden">
                            <motion.div
                              className="h-full rounded-full bg-sage-500 dark:bg-sage-400"
                              initial={{ width: 0 }}
                              animate={{ width: `${clamped}%` }}
                              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </NumberFlowGroup>
              )}
            </CardSection>
          )}

          {/* Daily Reflection Card */}
          {sections.dailyLog && (
            <button
              type="button"
              onClick={() => setCurrentView('daily-log')}
              className="w-full text-left group rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark p-5 flex items-center justify-between gap-4 transition-quiet hover:border-sage-500/40 active:scale-[0.99] shadow-subtle dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <BookOpen className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300 shrink-0" />
                  <span className="text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark">
                    Daily reflection
                  </span>
                  {todayLog?.mood !== undefined && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-sage-500/15 text-sage-700 dark:text-sage-300 border border-sage-500/20 tabular-nums">
                      Mood {todayLog.mood}/10
                    </span>
                  )}
                </div>
                <p className="font-sans text-sm text-primary-text dark:text-primary-text-dark line-clamp-2 leading-relaxed">
                  {todayLog?.freeformNote?.trim()
                    ? `“${todayLog.freeformNote.trim()}”`
                    : 'Write your thoughts and reflections for today...'}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-warm-subtle dark:bg-warm-subtle-dark flex items-center justify-center group-hover:bg-sage-500 group-hover:text-white text-sage-600 dark:text-sage-300 transition-all shrink-0">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface DayArcInstrumentProps {
  time: Date;
  progress: number;
}

const DayArcInstrument: React.FC<DayArcInstrumentProps> = ({ time, progress }) => {
  const arcPath = 'M 26 104 A 84 84 0 0 1 194 104';
  const circumference = Math.PI * 84;
  const dashOffset = circumference * (1 - progress / 100);
  const angle = Math.PI * (1 - progress / 100);
  const cx = 110 + 84 * Math.cos(angle);
  const cy = 104 - 84 * Math.sin(angle);
  const ticks = Array.from({ length: 19 }, (_, idx) => {
    const theta = Math.PI * (1 - idx / 18);
    const isMajor = idx % 6 === 0;
    const rInner = isMajor ? 71 : 74;
    const rOuter = 78;
    return {
      i: idx,
      isMajor,
      x1: 110 + rInner * Math.cos(theta),
      y1: 104 - rInner * Math.sin(theta),
      x2: 110 + rOuter * Math.cos(theta),
      y2: 104 - rOuter * Math.sin(theta),
    };
  });

  return (
    <div className="w-full md:w-[276px] shrink-0 rounded-2xl bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark px-5 py-4 shadow-subtle dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="relative">
        <svg
          viewBox="0 0 220 118"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`Waking day progress ${Math.round(progress)} percent`}
        >
          {ticks.map((tk) => (
            <line
              key={tk.i}
              x1={tk.x1}
              y1={tk.y1}
              x2={tk.x2}
              y2={tk.y2}
              stroke="currentColor"
              strokeWidth={tk.isMajor ? 1.5 : 1}
              strokeLinecap="round"
              className={
                tk.isMajor
                  ? 'text-primary-secondary/60 dark:text-primary-secondary-dark/60'
                  : 'text-warm-border dark:text-warm-border-dark'
              }
            />
          ))}
          <path
            d={arcPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={4.5}
            strokeLinecap="round"
            className="text-warm-subtle dark:text-warm-subtle-dark"
          />
          <motion.path
            d={arcPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={4.5}
            strokeLinecap="round"
            className="text-sage-500 dark:text-sage-400"
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ type: 'spring', stiffness: 180, damping: 28 }}
          />
          <motion.circle
            r={4.5}
            initial={false}
            animate={{ cx, cy }}
            transition={{ type: 'spring', stiffness: 180, damping: 28 }}
            className="fill-sage-500 dark:fill-sage-300 stroke-warm-card dark:stroke-warm-card-dark"
            strokeWidth={2}
          />
        </svg>

        <div className="absolute inset-x-0 bottom-3 flex flex-col items-center pointer-events-none">
          <div className="font-serif text-2xl font-medium tracking-tight text-primary-text dark:text-primary-text-dark tabular-nums leading-none">
            {format(time, 'h:mm')}
            <span className="font-sans text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark ml-1">
              {format(time, 'a')}
            </span>
          </div>
          <div className="mt-1.5 text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
            {Math.round(progress)}% of day
          </div>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-warm-border/70 dark:border-warm-border-dark flex items-center justify-between text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
        <span>06:00</span>
        <span>Waking arc</span>
        <span>24:00</span>
      </div>
    </div>
  );
};

interface CardSectionProps {
  title: string;
  action?: string;
  onAction?: () => void;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}

const CardSection: React.FC<CardSectionProps> = ({ title, action, onAction, trailing, children }) => (
  <section className="mosaic-card space-y-4">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <h2 className="text-sm font-semibold text-primary-text dark:text-primary-text-dark truncate">
          {title}
        </h2>
        {trailing}
      </div>
      {action && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-xs font-medium text-sage-600 dark:text-sage-300 hover:underline transition-quiet active:scale-[0.985] shrink-0"
        >
          {action} →
        </button>
      )}
    </div>
    {children}
  </section>
);

interface SnapshotTileProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub: string;
  progress?: number;
  onClick: () => void;
}

const SnapshotTile: React.FC<SnapshotTileProps> = ({ icon, label, value, sub, progress, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-left p-4 rounded-2xl bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark hover:border-sage-500/35 transition-quiet active:scale-[0.985] shadow-subtle dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-2.5"
  >
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark">
        {label}
      </span>
      <span className="w-7 h-7 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark flex items-center justify-center">
        {icon}
      </span>
    </div>
    <div className="flex items-baseline gap-1.5">
      <NumberFlow
        value={value}
        className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark tabular-nums"
      />
      <span className="text-xs text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
        {sub}
      </span>
    </div>
    {progress !== undefined && (
      <div className="w-full h-1 rounded-full bg-warm-subtle dark:bg-warm-subtle-dark overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-sage-500 dark:bg-sage-400"
          initial={false}
          animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        />
      </div>
    )}
  </button>
);

interface TaskRowProps {
  title: string;
  done: boolean;
  time?: string;
  priority?: Priority;
  onToggle: () => void;
}

const TaskRow: React.FC<TaskRowProps> = ({ title, done, time, priority = 'medium', onToggle }) => {
  const prio = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium;
  return (
    <div
      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-quiet ${
        done
          ? 'opacity-50 bg-warm-subtle/30 dark:bg-warm-subtle-dark/30'
          : 'hover:bg-warm-subtle/50 dark:hover:bg-warm-subtle-dark/50'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <motion.button
          type="button"
          onClick={onToggle}
          whileTap={{ scale: 0.88 }}
          aria-label={done ? `Mark "${title}" incomplete` : `Mark "${title}" complete`}
          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-quiet ${
            done
              ? 'bg-sage-500 border-sage-500 text-white'
              : 'border-warm-border dark:border-warm-border-dark hover:border-sage-500 bg-warm-card dark:bg-warm-card-dark'
          }`}
        >
          {done && <Check className="w-3 h-3 stroke-[2.5]" />}
        </motion.button>
        <span
          className={`text-xs truncate ${
            done
              ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
              : 'font-medium text-primary-text dark:text-primary-text-dark'
          }`}
        >
          {title}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {time && (
          <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
            {time}
          </span>
        )}
        {!done && (
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${prio.className}`}>
            {prio.label}
          </span>
        )}
      </div>
    </div>
  );
};
