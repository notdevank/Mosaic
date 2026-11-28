import React, { useState } from 'react';
import { motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { TrendingUp, Clock, CheckCircle2, Calendar, Activity as ActivityIcon, Target } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { eachDayOfInterval, format, subDays } from 'date-fns';

const average = (nums: number[]): number | null => {
  if (nums.length === 0) return null;
  return nums.reduce((acc, n) => acc + n, 0) / nums.length;
};

export const PlanVsRealityView: React.FC = () => {
  const { tasks, events, activities, workoutLogs, dailyLogs, habits } = useStore();
  const [windowDays, setWindowDays] = useState<7 | 30>(7);

  const today = new Date();
  const windowDates = eachDayOfInterval({
    start: subDays(today, windowDays - 1),
    end: today
  }).map((d) => format(d, 'yyyy-MM-dd'));

  const windowDateSet = new Set(windowDates);
  const startStr = windowDates[0];
  const todayStr = windowDates[windowDates.length - 1];

  // Planned intention metrics
  const plannedEventCount = events.filter(
    (e) => e.startDate >= startStr && e.startDate <= todayStr
  ).length;
  const scheduledTasks = tasks.filter(
    (t) => t.dueDate && windowDateSet.has(t.dueDate)
  );
  const completedScheduledCount = scheduledTasks.filter(
    (t) => t.status === 'completed'
  ).length;
  const taskCompletionRate =
    scheduledTasks.length > 0
      ? Math.round((completedScheduledCount / scheduledTasks.length) * 100)
      : null;

  // Logged reality metrics
  const completedTasksInWindow = tasks.filter(
    (t) =>
      t.status === 'completed' &&
      t.completedAt &&
      windowDateSet.has(t.completedAt.slice(0, 10))
  ).length;

  const studyActivities = activities.filter(
    (a) => a.type === 'study' && windowDateSet.has(a.timestamp.slice(0, 10))
  );
  const totalStudyMinutesActual = studyActivities.reduce(
    (acc, a) => acc + a.durationMinutes,
    0
  );
  const studyActiveDays = new Set(
    studyActivities.map((a) => a.timestamp.slice(0, 10))
  ).size;

  const workoutLogsInWindow = workoutLogs.filter((w) => windowDateSet.has(w.date));
  const workoutActivitiesInWindow = activities.filter(
    (a) => a.type === 'workout' && windowDateSet.has(a.timestamp.slice(0, 10))
  );

  const workoutDatesSet = new Set<string>([
    ...workoutLogsInWindow.map((w) => w.date),
    ...workoutActivitiesInWindow.map((a) => a.timestamp.slice(0, 10))
  ]);

  const workoutActivityIds = new Set(workoutActivitiesInWindow.map((a) => a.id));
  const unlinkedWorkoutMinutes = workoutLogsInWindow
    .filter((w) => !w.activityId || !workoutActivityIds.has(w.activityId))
    .reduce((acc, w) => acc + w.durationMinutes, 0);
  const totalWorkoutMinutesActual =
    workoutActivitiesInWindow.reduce((acc, a) => acc + a.durationMinutes, 0) +
    unlinkedWorkoutMinutes;

  // Habit consistency in window
  let habitCheckIns = 0;
  habits.forEach((h) => {
    windowDates.forEach((d) => {
      if (h.completionHistory[d]) habitCheckIns++;
    });
  });
  const totalHabitOpportunities = habits.length * windowDays;
  const habitConsistencyPct =
    totalHabitOpportunities > 0
      ? Math.min(100, Math.round((habitCheckIns / totalHabitOpportunities) * 100))
      : null;

  // Workout vs non-workout day focus & mood correlations
  const workoutFocusRatings: number[] = [];
  const nonWorkoutFocusRatings: number[] = [];
  const workoutMoodRatings: number[] = [];
  const nonWorkoutMoodRatings: number[] = [];

  windowDates.forEach((d) => {
    const log = dailyLogs[d];
    if (!log) return;
    const isWorkoutDay = workoutDatesSet.has(d);

    if (typeof log.focus === 'number') {
      if (isWorkoutDay) workoutFocusRatings.push(log.focus);
      else nonWorkoutFocusRatings.push(log.focus);
    }
    if (typeof log.mood === 'number') {
      if (isWorkoutDay) workoutMoodRatings.push(log.mood);
      else nonWorkoutMoodRatings.push(log.mood);
    }
  });

  const avgWorkoutFocus = average(workoutFocusRatings);
  const avgNonWorkoutFocus = average(nonWorkoutFocusRatings);
  const avgWorkoutMood = average(workoutMoodRatings);
  const avgNonWorkoutMood = average(nonWorkoutMoodRatings);

  const hasPairedWorkoutRatings =
    workoutFocusRatings.length > 0 || workoutMoodRatings.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Plan vs Reality
          </h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-1 tabular-nums">
            Comparing scheduled intentions with logged behavior ({startStr} to {todayStr})
          </p>
        </div>

        {/* Window Selector */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark">
          {([7, 30] as const).map((days) => {
            const isActive = windowDays === days;
            return (
              <button
                key={days}
                type="button"
                onClick={() => setWindowDays(days)}
                className={`relative px-3 py-1 rounded-lg text-xs tabular-nums transition-quiet ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="pvr-window-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-sage-500 shadow-xs"
                  />
                )}
                <span className="relative z-10">Past {days}d</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overview Comparison Cards */}
      <NumberFlowGroup>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Planned */}
          <div className="mosaic-card p-5 space-y-3 border-warm-border dark:border-warm-border-dark">
            <div className="flex items-center gap-2 text-xs text-sage-600 dark:text-sage-300 font-semibold">
              <Calendar className="w-4 h-4" />
              <span>Planned Intention (Past {windowDays} Days)</span>
            </div>
            <div className="space-y-1.5 text-xs text-primary-text dark:text-primary-text-dark">
              <div>
                • <NumberFlow value={plannedEventCount} className="font-semibold tabular-nums" /> Scheduled Calendar Events
              </div>
              <div>
                • <NumberFlow value={scheduledTasks.length} className="font-semibold tabular-nums" /> Tasks Scheduled
              </div>
              <div>
                • <NumberFlow value={habits.length} className="font-semibold tabular-nums" /> Active {habits.length === 1 ? 'Habit' : 'Habits'} Tracked
              </div>
            </div>
          </div>

          {/* Reality */}
          <div className="mosaic-card p-5 space-y-3 border-warm-border dark:border-warm-border-dark">
            <div className="flex items-center gap-2 text-xs text-sage-600 dark:text-sage-300 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Logged Reality (Past {windowDays} Days)</span>
            </div>
            <div className="space-y-1.5 text-xs text-primary-text dark:text-primary-text-dark">
              <div>
                • <NumberFlow value={completedTasksInWindow} className="font-semibold tabular-nums" /> Tasks Completed in Window
              </div>
              <div>
                • <NumberFlow value={Math.floor(totalStudyMinutesActual / 60)} suffix="h" className="font-semibold tabular-nums" />{' '}
                <NumberFlow value={totalStudyMinutesActual % 60} suffix="m" className="font-semibold tabular-nums" /> Study Time Recorded
              </div>
              <div>
                • <NumberFlow value={workoutDatesSet.size} className="font-semibold tabular-nums" /> Workout {workoutDatesSet.size === 1 ? 'Day' : 'Days'} (
                <NumberFlow value={totalWorkoutMinutesActual} suffix="m" className="font-semibold tabular-nums" /> Logged)
              </div>
            </div>
          </div>
        </div>

        {/* Non-judgmental factual insights */}
        <div className="mosaic-card p-6 space-y-4">
          <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
            Factual Patterns &amp; Observations
          </h3>

          <div className="space-y-3 text-xs text-primary-text dark:text-primary-text-dark">
            {/* Task Completion Rate */}
            <div className="p-3.5 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark flex items-start gap-3 border border-warm-border/40 dark:border-warm-border-dark/60">
              <Target className="w-4 h-4 text-sage-600 dark:text-sage-300 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-semibold text-primary-text dark:text-primary-text-dark">
                    Task Completion Rate
                  </strong>
                  {taskCompletionRate !== null && (
                    <span className="tabular-nums text-[11px] px-2 py-0.5 rounded bg-sage-500/10 text-sage-700 dark:text-sage-300 font-semibold">
                      <NumberFlow value={taskCompletionRate} suffix="%" />
                    </span>
                  )}
                </div>
                <span className="block text-primary-secondary dark:text-primary-secondary-dark">
                  {scheduledTasks.length > 0
                    ? `${completedScheduledCount} of ${scheduledTasks.length} scheduled tasks completed (${taskCompletionRate}%). ${completedTasksInWindow} total tasks marked done during this ${windowDays}-day window.`
                    : `No tasks were scheduled with due dates in the past ${windowDays} days (${completedTasksInWindow} unscheduled/other tasks completed).`}
                </span>
              </div>
            </div>

            {/* Study & Habit Consistency Summary */}
            <div className="p-3.5 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark flex items-start gap-3 border border-warm-border/40 dark:border-warm-border-dark/60">
              <Clock className="w-4 h-4 text-sage-600 dark:text-sage-300 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-semibold text-primary-text dark:text-primary-text-dark">
                    Study &amp; Habit Consistency
                  </strong>
                  {habitConsistencyPct !== null && (
                    <span className="tabular-nums text-[11px] px-2 py-0.5 rounded bg-sage-500/10 text-sage-700 dark:text-sage-300 font-semibold">
                      <NumberFlow value={habitConsistencyPct} suffix="% habits" />
                    </span>
                  )}
                </div>
                <span className="block text-primary-secondary dark:text-primary-secondary-dark">
                  Study: {Math.floor(totalStudyMinutesActual / 60)}h {totalStudyMinutesActual % 60}m across {studyActivities.length}{' '}
                  {studyActivities.length === 1 ? 'session' : 'sessions'} on {studyActiveDays} {studyActiveDays === 1 ? 'day' : 'days'}.{' '}
                  {habitConsistencyPct !== null
                    ? `Habits: ${habitCheckIns}/${totalHabitOpportunities} check-ins completed (${habitConsistencyPct}% across ${habits.length} ${habits.length === 1 ? 'habit' : 'habits'}).`
                    : 'No active habits configured yet.'}
                </span>
              </div>
            </div>

            {/* Workout vs Non-Workout Focus & Mood */}
            <div className="p-3.5 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark flex items-start gap-3 border border-warm-border/40 dark:border-warm-border-dark/60">
              <TrendingUp className="w-4 h-4 text-sage-600 dark:text-sage-300 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <strong className="block font-semibold text-primary-text dark:text-primary-text-dark">
                  Workout vs Non-Workout Days (Focus &amp; Mood)
                </strong>
                {hasPairedWorkoutRatings ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                    <div className="rounded-lg bg-warm-card dark:bg-warm-card-dark border border-warm-border/60 dark:border-warm-border-dark p-3 space-y-1">
                      <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                        Daily Focus Rating
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-primary-secondary dark:text-primary-secondary-dark">Workout days</span>
                        <span className="tabular-nums font-semibold text-sage-700 dark:text-sage-300">
                          {avgWorkoutFocus !== null
                            ? `${avgWorkoutFocus.toFixed(1)}/10 (n=${workoutFocusRatings.length})`
                            : 'No ratings (n=0)'}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-primary-secondary dark:text-primary-secondary-dark">Non-workout days</span>
                        <span className="tabular-nums font-semibold text-primary-text dark:text-primary-text-dark">
                          {avgNonWorkoutFocus !== null
                            ? `${avgNonWorkoutFocus.toFixed(1)}/10 (n=${nonWorkoutFocusRatings.length})`
                            : 'No ratings (n=0)'}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-warm-card dark:bg-warm-card-dark border border-warm-border/60 dark:border-warm-border-dark p-3 space-y-1">
                      <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                        Daily Mood Rating
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-primary-secondary dark:text-primary-secondary-dark">Workout days</span>
                        <span className="tabular-nums font-semibold text-sage-700 dark:text-sage-300">
                          {avgWorkoutMood !== null
                            ? `${avgWorkoutMood.toFixed(1)}/10 (n=${workoutMoodRatings.length})`
                            : 'No ratings (n=0)'}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-primary-secondary dark:text-primary-secondary-dark">Non-workout days</span>
                        <span className="tabular-nums font-semibold text-primary-text dark:text-primary-text-dark">
                          {avgNonWorkoutMood !== null
                            ? `${avgNonWorkoutMood.toFixed(1)}/10 (n=${nonWorkoutMoodRatings.length})`
                            : 'No ratings (n=0)'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-primary-secondary dark:text-primary-secondary-dark">
                    <ActivityIcon className="w-3.5 h-3.5 text-sage-500 shrink-0" />
                    <span>Log workouts and daily focus ratings to unlock comparison.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </NumberFlowGroup>
    </div>
  );
};
