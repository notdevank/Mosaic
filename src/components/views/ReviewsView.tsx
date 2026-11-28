import React, { useState } from 'react';
import { Plus, Sparkles, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store/useStore';
import { getTodayStr } from '../../utils/dateUtils';
import { Review } from '../../types';
import { subDays, format } from 'date-fns';

export const ReviewsView: React.FC = () => {
  const { reviews, tasks, habits, activities, workoutLogs, addReview, deleteReview } = useStore();
  const [periodType, setPeriodType] = useState<'weekly' | 'monthly'>('weekly');
  const [isCreating, setIsCreating] = useState(false);

  // Reflection form states
  const [wentWell, setWentWell] = useState('');
  const [didNotGoWell, setDidNotGoWell] = useState('');
  const [shouldChange, setShouldChange] = useState('');
  const [prioritiesNextPeriod, setPrioritiesNextPeriod] = useState('');

  const todayStr = getTodayStr();
  const startDateStr = format(subDays(new Date(), periodType === 'weekly' ? 7 : 30), 'yyyy-MM-dd');

  // Auto-calculated summary metrics
  const completedTasksCount = tasks.filter(
    (t) => t.completedAt && t.completedAt >= startDateStr
  ).length;
  const studyMinutes = activities
    .filter((a) => a.type === 'study' && a.timestamp >= startDateStr)
    .reduce((acc, a) => acc + a.durationMinutes, 0);
  const workoutCount = workoutLogs.filter((w) => w.date >= startDateStr).length;

  // Calculate habit percentage
  let habitCheckIns = 0;
  habits.forEach((h) => {
    Object.keys(h.completionHistory).forEach((d) => {
      if (d >= startDateStr && h.completionHistory[d]) habitCheckIns++;
    });
  });
  const totalHabitOpportunities = (habits.length || 1) * (periodType === 'weekly' ? 7 : 30);
  const habitPercentage = Math.min(100, Math.round((habitCheckIns / totalHabitOpportunities) * 100));

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();

    addReview({
      periodType,
      startDate: startDateStr,
      endDate: todayStr,
      completedTasksCount,
      studyMinutes,
      workoutCount,
      habitPercentage,
      wentWell: wentWell.trim(),
      didNotGoWell: didNotGoWell.trim(),
      shouldChange: shouldChange.trim(),
      prioritiesNextPeriod: prioritiesNextPeriod.trim()
    });

    setWentWell('');
    setDidNotGoWell('');
    setShouldChange('');
    setPrioritiesNextPeriod('');
    setIsCreating(false);
  };

  const handleExportReview = (r: Review) => {
    const studyHours = Math.floor(r.studyMinutes / 60);
    const studyRemMins = r.studyMinutes % 60;
    const md = `# ${r.periodType === 'weekly' ? 'Weekly' : 'Monthly'} Review (${r.startDate} to ${r.endDate})

- **Tasks Completed**: ${r.completedTasksCount}
- **Study Time**: ${studyHours}h ${studyRemMins}m
- **Workouts**: ${r.workoutCount}
- **Habit Consistency**: ${r.habitPercentage}%

## What Went Well
${r.wentWell || '_None recorded_'}

## What Didn't Go Well
${r.didNotGoWell || '_None recorded_'}

## What Should Change
${r.shouldChange || '_None recorded_'}

## Priorities Next Period
${r.prioritiesNextPeriod || '_None recorded_'}
`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mosaic-${r.periodType}-review-${r.endDate}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported review as Markdown');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Reviews
          </h1>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
        >
          <Plus className="w-4 h-4" />
          <span>Start {periodType === 'weekly' ? 'Weekly' : 'Monthly'} Review</span>
        </button>
      </div>

      {/* Review Type Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setPeriodType('weekly')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-quiet ${
            periodType === 'weekly'
              ? 'bg-sage-500 text-white'
              : 'text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark'
          }`}
        >
          Weekly Review
        </button>
        <button
          onClick={() => setPeriodType('monthly')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-quiet ${
            periodType === 'monthly'
              ? 'bg-sage-500 text-white'
              : 'text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark'
          }`}
        >
          Monthly Review
        </button>
      </div>

      {/* Review Creation Wizard */}
      {isCreating && (
        <form onSubmit={handleSaveReview} className="mosaic-card p-6 space-y-6 border-sage-500/50">
          <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-3">
            <h3 className="font-serif text-xl font-medium text-primary-text dark:text-primary-text-dark">
              {periodType === 'weekly' ? 'Weekly' : 'Monthly'} Reflection (<span className="tabular-nums text-base">{startDateStr} to {todayStr}</span>)
            </h3>
            <Sparkles className="w-4 h-4 text-sage-500" />
          </div>

          {/* Auto Collated Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center p-3 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border dark:border-warm-border-dark">
            <div>
              <div className="text-lg font-serif font-bold text-sage-600 dark:text-sage-300 tabular-nums">{completedTasksCount}</div>
              <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">Tasks Completed</div>
            </div>
            <div>
              <div className="text-lg font-serif font-bold text-sage-600 dark:text-sage-300 tabular-nums">
                {Math.floor(studyMinutes / 60)}h {studyMinutes % 60}m
              </div>
              <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">Study Time</div>
            </div>
            <div>
              <div className="text-lg font-serif font-bold text-sage-600 dark:text-sage-300 tabular-nums">{workoutCount}</div>
              <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">Workouts</div>
            </div>
            <div>
              <div className="text-lg font-serif font-bold text-sage-600 dark:text-sage-300 tabular-nums">{habitPercentage}%</div>
              <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">Habit Consistency</div>
            </div>
          </div>

          {/* Qualitative Reflection Prompts */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-primary-text dark:text-primary-text-dark mb-1">
                1. What went well?
              </label>
              <textarea
                value={wentWell}
                onChange={(e) => setWentWell(e.target.value)}
                placeholder="Wins, breakthroughs, positive routines..."
                rows={2}
                className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-3 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-primary-text dark:text-primary-text-dark mb-1">
                2. What didn't go well?
              </label>
              <textarea
                value={didNotGoWell}
                onChange={(e) => setDidNotGoWell(e.target.value)}
                placeholder="Friction points, obstacles, missed habits..."
                rows={2}
                className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-3 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-primary-text dark:text-primary-text-dark mb-1">
                3. What should change?
              </label>
              <textarea
                value={shouldChange}
                onChange={(e) => setShouldChange(e.target.value)}
                placeholder="Adjustments to make for next week/month..."
                rows={2}
                className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-3 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-primary-text dark:text-primary-text-dark mb-1">
                4. Primary priorities for next period?
              </label>
              <textarea
                value={prioritiesNextPeriod}
                onChange={(e) => setPrioritiesNextPeriod(e.target.value)}
                placeholder="Key goals, focal points..."
                rows={2}
                className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-3 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-4 py-2 text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-xl transition-quiet"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-xs font-medium bg-sage-500 text-white rounded-xl shadow-subtle hover:bg-sage-600 transition-quiet"
            >
              Save Review
            </button>
          </div>
        </form>
      )}

      {/* Review Archive */}
      <div className="space-y-4">
        <h3 className="font-serif text-lg text-primary-text dark:text-primary-text-dark">
          Past Reviews Archive
        </h3>
        {reviews.length === 0 ? (
          <div className="py-8 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark border border-dashed border-warm-border dark:border-warm-border-dark rounded-xl">
            No saved reviews yet. Complete a weekly or monthly reflection to build your history!
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => {
              const studyHours = Math.floor(r.studyMinutes / 60);
              const studyRemMins = r.studyMinutes % 60;
              const hasTextNotes =
                Boolean(r.wentWell) ||
                Boolean(r.didNotGoWell) ||
                Boolean(r.shouldChange) ||
                Boolean(r.prioritiesNextPeriod);

              return (
                <div key={r.id} className="mosaic-card p-5 space-y-4 group">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-wrap text-xs">
                      <span className="capitalize font-semibold px-2 py-0.5 rounded bg-sage-500/10 text-sage-600 dark:text-sage-300">
                        {r.periodType} Review
                      </span>
                      <span className="text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                        {r.startDate} to {r.endDate}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleExportReview(r)}
                        className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-sage-600 dark:hover:text-sage-300 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                        title="Export review as Markdown"
                        aria-label="Export review as Markdown"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReview(r.id)}
                        className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 dark:hover:text-red-400 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                        title="Delete review"
                        aria-label="Delete review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Metric Pills */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                    <span className="px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark">
                      <strong className="text-sage-600 dark:text-sage-300">{r.completedTasksCount}</strong> tasks
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark">
                      <strong className="text-sage-600 dark:text-sage-300">
                        {studyHours}h {studyRemMins}m
                      </strong>{' '}
                      study
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark">
                      <strong className="text-sage-600 dark:text-sage-300">{r.workoutCount}</strong> workouts
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark text-primary-text dark:text-primary-text-dark">
                      <strong className="text-sage-600 dark:text-sage-300">{r.habitPercentage}%</strong> habits
                    </span>
                  </div>

                  {/* Qualitative Reflection Fields */}
                  {hasTextNotes ? (
                    <div className="space-y-2.5 pt-2 border-t border-warm-border/60 dark:border-warm-border-dark text-xs">
                      {r.wentWell && (
                        <div className="text-primary-text dark:text-primary-text-dark whitespace-pre-wrap">
                          <strong className="text-sage-700 dark:text-sage-300">Went Well: </strong>
                          {r.wentWell}
                        </div>
                      )}
                      {r.didNotGoWell && (
                        <div className="text-primary-text dark:text-primary-text-dark whitespace-pre-wrap">
                          <strong className="text-sage-700 dark:text-sage-300">Didn&apos;t Go Well: </strong>
                          {r.didNotGoWell}
                        </div>
                      )}
                      {r.shouldChange && (
                        <div className="text-primary-text dark:text-primary-text-dark whitespace-pre-wrap">
                          <strong className="text-sage-700 dark:text-sage-300">Should Change: </strong>
                          {r.shouldChange}
                        </div>
                      )}
                      {r.prioritiesNextPeriod && (
                        <div className="text-primary-text dark:text-primary-text-dark whitespace-pre-wrap">
                          <strong className="text-sage-700 dark:text-sage-300">Next Priorities: </strong>
                          {r.prioritiesNextPeriod}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-xs italic text-primary-secondary dark:text-primary-secondary-dark pt-1">
                      No written reflection notes recorded.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
