import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Calendar, Flame, Award, Trash2 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { getPastYearDays, formatShortDate, calculateStreak } from '../../utils/dateUtils';
import { format } from 'date-fns';

export const HeatmapView: React.FC = () => {
  const { activities, habits, tasks, dailyLogs, areas, deleteActivity } = useStore();
  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>('all');
  const [selectedDayDetail, setSelectedDayDetail] = useState<string | null>(null);

  const pastYearDays = useMemo(() => getPastYearDays(), []);

  // Compute activity intensity per day (0 - 4 scale)
  const getDayIntensity = (dateStr: string): number => {
    let score = 0;

    const dayActs = activities.filter(a => {
      if (!a.timestamp.startsWith(dateStr)) return false;
      if (selectedAreaFilter === 'all') return true;
      return a.areaId === selectedAreaFilter;
    });
    score += dayActs.length;

    habits.forEach(h => {
      if (Boolean(h.completionHistory[dateStr])) {
        if (selectedAreaFilter === 'all' || h.areaId === selectedAreaFilter) {
          score += 1;
        }
      }
    });

    const dayTasks = tasks.filter(t => {
      if (!t.completedAt || !t.completedAt.startsWith(dateStr)) return false;
      if (selectedAreaFilter === 'all') return true;
      return t.areaId === selectedAreaFilter;
    });
    score += dayTasks.length;

    if (dailyLogs[dateStr]?.freeformNote) score += 1;

    if (score === 0) return 0;
    if (score <= 1) return 1;
    if (score <= 3) return 2;
    if (score <= 5) return 3;
    return 4;
  };

  // Build habit history map for streak calculation
  const habitCompletionMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    pastYearDays.forEach(d => {
      const dStr = format(d, 'yyyy-MM-dd');
      if (getDayIntensity(dStr) > 0) map[dStr] = true;
    });
    return map;
  }, [pastYearDays, activities, habits, tasks, dailyLogs, selectedAreaFilter]);

  const { current: currentStreak, best: bestStreak } = calculateStreak(habitCompletionMap);
  const activeDaysCount = Object.keys(habitCompletionMap).length;

  // Group past 365 days into 53 week columns
  const weeks = useMemo(() => {
    const w: Date[][] = [];
    let currentWeek: Date[] = [];

    pastYearDays.forEach((day, index) => {
      currentWeek.push(day);
      if (currentWeek.length === 7 || index === pastYearDays.length - 1) {
        w.push(currentWeek);
        currentWeek = [];
      }
    });
    return w;
  }, [pastYearDays]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header & Category Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">Activity Heatmap</h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-0.5">
            Consistency matrix across study, gym, habits, and tasks
          </p>
        </div>

        {/* Filter Area Tabs */}
        <div className="flex items-center gap-1 p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border/50 dark:border-warm-border-dark/50 overflow-x-auto max-w-full">
          {[{ id: 'all', name: 'All Activity' }, ...areas].map((tab) => {
            const isActive = selectedAreaFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedAreaFilter(tab.id)}
                className={`relative px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition-quiet ${
                  isActive
                    ? 'text-sage-600 dark:text-sage-300 font-semibold'
                    : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="heatmap-area-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-warm-card dark:bg-warm-card-dark shadow-subtle"
                  />
                )}
                <span className="relative z-10">{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="mosaic-card flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sage-500/10 dark:bg-sage-500/20 text-sage-600 dark:text-sage-300">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-serif font-medium text-primary-text dark:text-primary-text-dark tabular-nums">
              {activeDaysCount} Days
            </div>
            <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Active past 365 days</div>
          </div>
        </div>

        <div className="mosaic-card flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sage-500/10 dark:bg-sage-500/20 text-sage-600 dark:text-sage-300">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-serif font-medium text-primary-text dark:text-primary-text-dark tabular-nums">
              {currentStreak} Days
            </div>
            <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Current active streak</div>
          </div>
        </div>

        <div className="mosaic-card flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sage-500/10 dark:bg-sage-500/20 text-sage-600 dark:text-sage-300">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-serif font-medium text-primary-text dark:text-primary-text-dark tabular-nums">
              {bestStreak} Days
            </div>
            <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Best active streak</div>
          </div>
        </div>
      </div>

      {/* Contribution Matrix */}
      <div className="mosaic-card p-6 space-y-4">
        <div className="flex items-center justify-between text-xs text-primary-secondary dark:text-primary-secondary-dark">
          <span className="font-semibold text-xs tabular-nums">Past 365 Days</span>
          <div className="flex items-center gap-1.5 text-[10px]">
            <span>Less</span>
            <span className="w-3 h-3 rounded-[3px] bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/60" />
            <span className="w-3 h-3 rounded-[3px] bg-sage-500/30" />
            <span className="w-3 h-3 rounded-[3px] bg-sage-500/60" />
            <span className="w-3 h-3 rounded-[3px] bg-sage-500" />
            <span className="w-3 h-3 rounded-[3px] bg-sage-400 shadow-xs" />
            <span>More</span>
          </div>
        </div>

        {/* Month Labels */}
        <div className="grid grid-cols-12 text-[11px] text-primary-secondary dark:text-primary-secondary-dark pl-6 text-center">
          {months.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>

        {/* Matrix Grid */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col justify-between text-[10px] text-primary-secondary dark:text-primary-secondary-dark h-28 py-0.5 select-none shrink-0 w-4">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          <div className="flex-1 grid grid-flow-col auto-cols-fr gap-1">
            {weeks.map((week, wIndex) => (
              <div key={wIndex} className="flex flex-col gap-1">
                {week.map((day) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const intensity = getDayIntensity(dateStr);

                  let cellClass =
                    'bg-warm-subtle dark:bg-warm-subtle-dark hover:bg-warm-border dark:hover:bg-warm-border-dark';
                  if (intensity === 1) cellClass = 'bg-sage-500/30 hover:bg-sage-500/40';
                  else if (intensity === 2) cellClass = 'bg-sage-500/60 hover:bg-sage-500/70';
                  else if (intensity === 3) cellClass = 'bg-sage-500 hover:bg-sage-600';
                  else if (intensity === 4) cellClass = 'bg-sage-400 hover:bg-sage-300 shadow-xs';

                  return (
                    <button
                      key={dateStr}
                      onClick={() => setSelectedDayDetail(dateStr)}
                      className={`w-full aspect-square rounded-[3px] transition-all duration-150 hover:scale-125 hover:z-10 focus:outline-none ${cellClass}`}
                      title={`${formatShortDate(dateStr)}: ${intensity > 0 ? `${intensity} activities` : 'No activity'}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Day Inspection Drawer */}
      {selectedDayDetail && (
        <div className="mosaic-card p-5 space-y-3 animate-in fade-in duration-150 border-sage-500/40">
          <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-2">
            <span className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
              Activity for {formatShortDate(selectedDayDetail)}
            </span>
            <button
              onClick={() => setSelectedDayDetail(null)}
              className="text-xs text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark"
            >
              Close
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {activities.filter(a => a.timestamp.startsWith(selectedDayDetail)).length === 0 &&
              !dailyLogs[selectedDayDetail]?.freeformNote && (
                <p className="text-primary-secondary dark:text-primary-secondary-dark italic py-2">
                  No activity recorded on this day.
                </p>
              )}

            {activities
              .filter(a => a.timestamp.startsWith(selectedDayDetail))
              .map(a => (
                <div
                  key={a.id}
                  className="group p-2.5 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark flex items-center justify-between"
                >
                  <span className="text-primary-text dark:text-primary-text-dark font-medium">{a.title}</span>
                  <div className="flex items-center gap-2">
                    {a.durationMinutes > 0 && (
                      <span className="tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                        {a.durationMinutes}m
                      </span>
                    )}
                    <button
                      onClick={() => deleteActivity(a.id)}
                      className="p-1 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 opacity-0 group-hover:opacity-100 transition-quiet"
                      title="Delete activity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

            {dailyLogs[selectedDayDetail]?.freeformNote && (
              <div className="p-3 rounded-xl bg-sage-500/10 dark:bg-sage-500/20 border border-sage-500/30 italic text-sage-800 dark:text-sage-200">
                &quot;{dailyLogs[selectedDayDetail].freeformNote}&quot;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
