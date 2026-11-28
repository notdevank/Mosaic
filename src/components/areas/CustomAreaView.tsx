import React from 'react';
import {
  Sparkles,
  CheckSquare,
  Target,
  Repeat,
  Calendar,
  FolderKanban,
  Plus,
  Check,
  Trash2,
  Minus,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatDateDisplay, getTodayStr } from '../../utils/dateUtils';

export const CustomAreaView: React.FC = () => {
  const {
    selectedCustomAreaId,
    areas,
    tasks,
    goals,
    habits,
    projects,
    events,
    setQuickCaptureOpen,
    toggleTaskStatus,
    deleteTask,
    updateGoal,
    toggleMilestone,
    toggleHabitDate,
    deleteEvent,
  } = useStore();

  const area = areas.find((a) => a.id === selectedCustomAreaId);
  if (!area) {
    return (
      <div className="py-12 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark">
        Area not found.
      </div>
    );
  }

  const todayStr = getTodayStr();
  const areaTasks = tasks.filter((t) => t.areaId === area.id);
  const areaGoals = goals.filter((g) => g.areaId === area.id);
  const areaHabits = habits.filter((h) => h.areaId === area.id);
  const areaProjects = projects.filter((p) => p.areaId === area.id);
  const areaEvents = events.filter((e) => e.areaId === area.id);

  const adjustGoalProgress = (goalId: string, currentProgress: number, delta: number) => {
    const nextProgress = Math.max(0, Math.min(100, currentProgress + delta));
    updateGoal(goalId, {
      progress: nextProgress,
      status: nextProgress >= 100 ? 'completed' : 'active',
    });
  };

  const toggleGoalComplete = (goalId: string, isComplete: boolean, currentProgress: number) => {
    if (isComplete) {
      updateGoal(goalId, {
        status: 'active',
        progress: currentProgress === 100 ? 0 : currentProgress,
      });
    } else {
      updateGoal(goalId, { status: 'completed', progress: 100 });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sage-500 text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
              {area.name}
            </h1>
            <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">
              {area.description || 'Custom Area Domain'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setQuickCaptureOpen(true, area.id)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Sub-Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tasks */}
        <div className="mosaic-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs tabular-nums uppercase text-primary-secondary dark:text-primary-secondary-dark">
            <CheckSquare className="w-4 h-4 text-sage-500" />
            <span>Tasks ({areaTasks.length})</span>
          </div>
          <div className="space-y-1.5">
            {areaTasks.map((t) => {
              const isDone = t.status === 'completed';
              return (
                <div
                  key={t.id}
                  className="p-2.5 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/50 flex items-center justify-between gap-2 text-xs group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(t.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-quiet ${
                        isDone
                          ? 'bg-sage-500 border-sage-500 text-white'
                          : 'border-warm-border dark:border-warm-border-dark hover:border-sage-500'
                      }`}
                      aria-label={isDone ? 'Mark task incomplete' : 'Mark task complete'}
                    >
                      {isDone && <Check className="w-3 h-3" />}
                    </button>
                    <span
                      className={`truncate ${
                        isDone
                          ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                          : 'text-primary-text dark:text-primary-text-dark'
                      }`}
                    >
                      {t.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {t.dueDate && (
                      <span className="tabular-nums text-[10px] text-primary-secondary dark:text-primary-secondary-dark">
                        {formatDateDisplay(t.dueDate)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteTask(t.id)}
                      className="p-1 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-quiet"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {areaTasks.length === 0 && (
              <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark italic">
                No tasks in this area.
              </div>
            )}
          </div>
        </div>

        {/* Goals */}
        <div className="mosaic-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs tabular-nums uppercase text-primary-secondary dark:text-primary-secondary-dark">
            <Target className="w-4 h-4 text-sage-500" />
            <span>Goals ({areaGoals.length})</span>
          </div>
          <div className="space-y-2">
            {areaGoals.map((g) => {
              const isComplete = g.status === 'completed' || g.progress >= 100;
              return (
                <div
                  key={g.id}
                  className="p-3 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/50 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-medium truncate ${
                        isComplete
                          ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                          : 'text-primary-text dark:text-primary-text-dark'
                      }`}
                    >
                      {g.title}
                    </span>
                    <span className="tabular-nums text-[11px] font-bold text-sage-600 dark:text-sage-300 shrink-0">
                      {g.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-warm-border dark:bg-warm-border-dark h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-sage-500 h-full transition-all duration-200"
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => adjustGoalProgress(g.id, g.progress, -10)}
                        className="px-2 py-0.5 rounded border border-warm-border dark:border-warm-border-dark text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white hover:border-sage-500 transition-quiet flex items-center gap-0.5"
                        title="Decrease progress by 10%"
                      >
                        <Minus className="w-2.5 h-2.5" />
                        <span>10%</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustGoalProgress(g.id, g.progress, 10)}
                        className="px-2 py-0.5 rounded border border-warm-border dark:border-warm-border-dark text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white hover:border-sage-500 transition-quiet flex items-center gap-0.5"
                        title="Increase progress by 10%"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>10%</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleGoalComplete(g.id, isComplete, g.progress)}
                      className={`px-2 py-0.5 rounded text-[10px] border transition-quiet flex items-center gap-1 ${
                        isComplete
                          ? 'bg-sage-500/15 border-sage-500/30 text-sage-700 dark:text-sage-300 font-semibold'
                          : 'border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:border-sage-500 hover:text-primary-text dark:hover:text-white'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5" />
                      <span>{isComplete ? 'Completed' : 'Complete'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
            {areaGoals.length === 0 && (
              <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark italic">
                No goals in this area.
              </div>
            )}
          </div>
        </div>

        {/* Projects */}
        <div className="mosaic-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs tabular-nums uppercase text-primary-secondary dark:text-primary-secondary-dark">
            <FolderKanban className="w-4 h-4 text-sage-500" />
            <span>Projects ({areaProjects.length})</span>
          </div>
          <div className="space-y-2">
            {areaProjects.map((p) => {
              const doneCount = p.milestones.filter((m) => m.completed).length;
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/50 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-primary-text dark:text-primary-text-dark truncate">
                      {p.name}
                    </span>
                    <span className="tabular-nums text-[10px] text-primary-secondary dark:text-primary-secondary-dark shrink-0">
                      {doneCount}/{p.milestones.length} milestones
                    </span>
                  </div>
                  {p.milestones.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-warm-border/40 dark:border-warm-border-dark/40">
                      {p.milestones.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMilestone(p.id, m.id)}
                          className="w-full flex items-center gap-2 text-left py-0.5 text-[11px] hover:opacity-80 transition-quiet"
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                              m.completed
                                ? 'bg-sage-500 border-sage-500 text-white'
                                : 'border-warm-border dark:border-warm-border-dark'
                            }`}
                          >
                            {m.completed && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span
                            className={`truncate ${
                              m.completed
                                ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                                : 'text-primary-text dark:text-primary-text-dark'
                            }`}
                          >
                            {m.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {areaProjects.length === 0 && (
              <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark italic">
                No projects in this area.
              </div>
            )}
          </div>
        </div>

        {/* Habits */}
        <div className="mosaic-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs tabular-nums uppercase text-primary-secondary dark:text-primary-secondary-dark">
            <Repeat className="w-4 h-4 text-sage-500" />
            <span>Habits ({areaHabits.length})</span>
          </div>
          <div className="space-y-1.5">
            {areaHabits.map((h) => {
              const checkedToday = !!h.completionHistory[todayStr];
              return (
                <div
                  key={h.id}
                  className="p-2.5 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/50 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-primary-text dark:text-primary-text-dark truncate">
                      {h.name}
                    </div>
                    <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark uppercase">
                      {h.frequency}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleHabitDate(h.id, todayStr)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1 shrink-0 transition-quiet ${
                      checkedToday
                        ? 'bg-sage-500 border-sage-500 text-white font-semibold'
                        : 'border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:border-sage-500 hover:text-primary-text dark:hover:text-white'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{checkedToday ? 'Done' : 'Check in'}</span>
                  </button>
                </div>
              );
            })}
            {areaHabits.length === 0 && (
              <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark italic">
                No habits in this area.
              </div>
            )}
          </div>
        </div>

        {/* Events */}
        <div className="mosaic-card p-5 space-y-3 md:col-span-2">
          <div className="flex items-center gap-2 text-xs tabular-nums uppercase text-primary-secondary dark:text-primary-secondary-dark">
            <Calendar className="w-4 h-4 text-sage-500" />
            <span>Events ({areaEvents.length})</span>
          </div>
          <div className="space-y-1.5">
            {areaEvents.map((ev) => {
              const timeStr = ev.isAllDay
                ? 'All day'
                : [ev.startTime, ev.endTime].filter(Boolean).join(' – ');
              return (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/50 flex items-center justify-between gap-3 text-xs group"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-medium text-primary-text dark:text-primary-text-dark truncate">
                      {ev.title}
                    </div>
                    <div className="text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark flex flex-wrap items-center gap-2">
                      <span>{formatDateDisplay(ev.startDate)}</span>
                      {timeStr && <span>• {timeStr}</span>}
                      {ev.location && <span>• {ev.location}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    className="p-1 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-quiet shrink-0"
                    title="Delete event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            {areaEvents.length === 0 && (
              <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark italic">
                No events in this area.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
