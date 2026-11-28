import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { Plus, Trash2, Check, Flame, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store/useStore';
import { getTodayStr, calculateStreak } from '../../utils/dateUtils';
import { format, startOfWeek, addDays } from 'date-fns';

export const HabitsView: React.FC = () => {
  const { habits, areas, addHabit, toggleHabitDate, deleteHabit } = useStore();
  const todayStr = getTodayStr();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [areaId, setAreaId] = useState('');

  // Get current week days (Monday - Sunday)
  const startOfCurrentWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfCurrentWeek, i));

  // Summary metrics
  const activeHabitsCount = habits.length;
  const checkedInTodayCount = habits.filter((h) => Boolean(h.completionHistory[todayStr])).length;
  const bestActiveStreak = habits.reduce(
    (max, h) => Math.max(max, calculateStreak(h.completionHistory).current),
    0
  );

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addHabit({
      name: name.trim(),
      frequency: 'daily',
      targetCount: 5,
      startDate: todayStr,
      areaId: areaId || undefined,
    });

    toast.success(`Habit "${name.trim()}" created`);
    setName('');
    setAreaId('');
    setIsAdding(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Habits
          </h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-0.5">
            Consistency over intensity. Build rituals that stick.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* 3-Stat Summary Strip */}
      <NumberFlowGroup>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-3 space-y-0.5">
            <div className="text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark">
              Active habits
            </div>
            <NumberFlow
              value={activeHabitsCount}
              className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark tabular-nums"
            />
          </div>

          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-3 space-y-0.5">
            <div className="text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark">
              Checked in today
            </div>
            <div className="flex items-baseline gap-1">
              <NumberFlow
                value={checkedInTodayCount}
                className="font-serif text-2xl font-medium text-sage-600 dark:text-sage-300 tabular-nums"
              />
              <span className="text-xs tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                / {activeHabitsCount}
              </span>
            </div>
          </div>

          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-3 space-y-0.5">
            <div className="text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark">
              Best active streak
            </div>
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500 shrink-0" />
              <NumberFlow
                value={bestActiveStreak}
                suffix="d"
                className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark tabular-nums"
              />
            </div>
          </div>
        </div>
      </NumberFlowGroup>

      {/* Inline Add Habit Form */}
      <AnimatePresence initial={false}>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleAddHabit}
            className="mosaic-card p-4 space-y-3 border-sage-500/40"
          >
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                autoFocus
                placeholder="Habit name (e.g. Read 20 pages, Journal)..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark w-full"
              />
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                aria-label="Habit area"
                className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark w-full sm:w-auto"
              >
                <option value="">No Area</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-1.5 text-xs text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-lg transition-quiet"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 text-xs bg-sage-500 hover:bg-sage-600 text-white rounded-lg font-medium shadow-subtle transition-quiet active:scale-[0.98]"
              >
                Create Habit
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Habits Matrix Grid / Empty State */}
      {habits.length === 0 ? (
        <div className="mosaic-card py-12 px-6 text-center border-dashed space-y-3">
          <div className="w-10 h-10 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark flex items-center justify-center mx-auto text-sage-600 dark:text-sage-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-primary-text dark:text-primary-text-dark">
              No habits tracked yet
            </p>
            <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark max-w-sm mx-auto">
              Start with one small daily ritual to track your weekly rhythm and streaks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Habit</span>
          </button>
        </div>
      ) : (
        <div className="mosaic-card p-5 space-y-4">
          {/* Header row: Days of the current week */}
          <div className="grid grid-cols-12 gap-2 items-center text-[11px] text-primary-secondary dark:text-primary-secondary-dark border-b border-warm-border dark:border-warm-border-dark pb-3">
            <div className="col-span-4 sm:col-span-4 font-sans font-medium">Habit</div>
            <div className="col-span-6 sm:col-span-5 grid grid-cols-7 text-center gap-1 items-center">
              {weekDays.map((d) => {
                const dStr = format(d, 'yyyy-MM-dd');
                const isTodayDay = dStr === todayStr;
                return (
                  <div
                    key={dStr}
                    className={`py-1 rounded-lg text-[10px] ${
                      isTodayDay
                        ? 'bg-sage-500/10 dark:bg-sage-500/15 text-sage-600 dark:text-sage-300 font-semibold'
                        : 'text-primary-secondary dark:text-primary-secondary-dark'
                    }`}
                  >
                    {format(d, 'EEE')[0]}
                  </div>
                );
              })}
            </div>
            <div className="col-span-2 sm:col-span-3 text-right font-sans font-medium">Streak</div>
          </div>

          {/* Habit Rows */}
          <div className="space-y-1">
            {habits.map((habit) => {
              const streak = calculateStreak(habit.completionHistory);
              const totalChecks = Object.values(habit.completionHistory).filter(Boolean).length;

              return (
                <div
                  key={habit.id}
                  className="grid grid-cols-12 gap-2 items-center group py-2 border-b border-warm-border/40 dark:border-warm-border-dark/40 last:border-0"
                >
                  {/* Habit info */}
                  <div className="col-span-4 sm:col-span-4 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                      {habit.name}
                    </div>
                    <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                      {totalChecks} total check-ins
                    </div>
                  </div>

                  {/* Week Day Checkboxes */}
                  <div className="col-span-6 sm:col-span-5 grid grid-cols-7 gap-1 text-center items-center">
                    {weekDays.map((d) => {
                      const dStr = format(d, 'yyyy-MM-dd');
                      const isDone = Boolean(habit.completionHistory[dStr]);
                      const isTodayDay = dStr === todayStr;

                      return (
                        <div
                          key={dStr}
                          className={`py-1 flex items-center justify-center ${
                            isTodayDay ? 'bg-sage-500/10 dark:bg-sage-500/15 rounded-lg' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleHabitDate(habit.id, dStr)}
                            aria-label={`Mark ${habit.name} on ${format(d, 'EEEE, MMM d')}`}
                            aria-pressed={isDone}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-quiet active:scale-90 ${
                              isDone
                                ? 'bg-sage-500 border-sage-500 text-white shadow-subtle'
                                : 'bg-warm-card dark:bg-warm-card-dark border-warm-border dark:border-warm-border-dark hover:border-sage-500 text-transparent'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Streak Badge + Delete */}
                  <div className="col-span-2 sm:col-span-3 flex items-center justify-end gap-2 text-right">
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark text-xs tabular-nums font-semibold text-sage-600 dark:text-sage-300">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>{streak.current}d</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        deleteHabit(habit.id);
                        toast.success(`Deleted "${habit.name}"`);
                      }}
                      aria-label={`Delete habit ${habit.name}`}
                      className="text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 dark:hover:text-red-400 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet p-1.5"
                      title="Delete habit"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
