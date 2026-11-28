import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { Target, Plus, Trash2, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store/useStore';
import { GoalTier } from '../../types';
import { getTodayStr } from '../../utils/dateUtils';
import { triggerMosaicCompletionEffect } from '../../utils/mosaicEffects';

const TIERS: { id: GoalTier; label: string }[] = [
  { id: 'long_term', label: 'Long-term' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'daily', label: 'Daily' },
];

const TIER_LABELS: Record<GoalTier, string> = {
  long_term: 'Long-term',
  yearly: 'Yearly',
  monthly: 'Monthly',
  weekly: 'Weekly',
  daily: 'Daily',
};

export const GoalsView: React.FC = () => {
  const { goals, areas, addGoal, updateGoal, deleteGoal } = useStore();
  const [selectedTier, setSelectedTier] = useState<GoalTier | 'all'>('all');

  // Add Goal state
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tier, setTier] = useState<GoalTier>('monthly');
  const [areaId, setAreaId] = useState('');
  const [targetDate, setTargetDate] = useState(getTodayStr());

  const handleOpenAdd = () => {
    if (selectedTier !== 'all') {
      setTier(selectedTier);
    }
    setIsAdding(true);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addGoal({
      title: title.trim(),
      description: description.trim(),
      tier,
      areaId: areaId || undefined,
      targetDate,
      status: 'active',
    });

    toast.success(`Goal "${title.trim()}" created`);
    setTitle('');
    setDescription('');
    setIsAdding(false);
  };

  const filteredGoals =
    selectedTier === 'all' ? goals : goals.filter((g) => g.tier === selectedTier);

  const filterTabs: { id: GoalTier | 'all'; label: string }[] = [
    { id: 'all', label: 'All Tiers' },
    ...TIERS,
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Goals
          </h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-0.5">
            Track outcomes across horizons from daily focus to long-term vision.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Tier Filter Segmented Bar */}
      <div className="inline-flex items-center gap-1 bg-warm-subtle dark:bg-warm-subtle-dark p-1 rounded-xl overflow-x-auto max-w-full">
        {filterTabs.map((tab) => {
          const isActive = selectedTier === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTier(tab.id)}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-quiet active:scale-[0.98] ${
                isActive
                  ? 'text-white'
                  : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="goals-tier-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                  className="absolute inset-0 bg-sage-500 rounded-lg shadow-subtle"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Add Goal Form */}
      <AnimatePresence initial={false}>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleCreateGoal}
            className="mosaic-card p-5 space-y-4 border-sage-500/40"
          >
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
              Create Goal
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                autoFocus
                placeholder="Goal title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2.5 text-xs text-primary-text dark:text-primary-text-dark"
              />
              <input
                type="text"
                placeholder="Description (optional)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Tier
                  </label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as GoalTier)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                  >
                    {TIERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Area
                  </label>
                  <select
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                  >
                    <option value="">No Area</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-xs text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-xl transition-quiet"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs bg-sage-500 hover:bg-sage-600 text-white rounded-xl font-medium shadow-subtle transition-quiet active:scale-[0.98]"
              >
                Save Goal
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Goal Cards / Empty State */}
      {filteredGoals.length === 0 ? (
        <div className="mosaic-card py-12 px-6 text-center border-dashed space-y-3">
          <div className="w-10 h-10 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark flex items-center justify-center mx-auto text-sage-600 dark:text-sage-300">
            <Target className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-primary-text dark:text-primary-text-dark">
              {selectedTier === 'all'
                ? 'No goals set yet'
                : `No ${TIER_LABELS[selectedTier].toLowerCase()} goals yet`}
            </p>
            <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark max-w-sm mx-auto">
              Define a clear target with measurable progress to stay anchored on what matters.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Goal</span>
          </button>
        </div>
      ) : (
        <NumberFlowGroup>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGoals.map((goal) => {
              const area = areas.find((a) => a.id === goal.areaId);

              return (
                <div key={goal.id} className="mosaic-card space-y-3 group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-sage-500/10 text-sage-600 dark:text-sage-300 border border-sage-500/20 font-medium">
                          {TIER_LABELS[goal.tier]}
                        </span>
                        {area && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] bg-warm-subtle dark:bg-warm-subtle-dark text-primary-secondary dark:text-primary-secondary-dark border border-warm-border/60 dark:border-warm-border-dark">
                            {area.name}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
                        {goal.title}
                      </h3>
                      {goal.description && (
                        <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark line-clamp-2">
                          {goal.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        deleteGoal(goal.id);
                        toast.success(`Deleted "${goal.title}"`);
                      }}
                      aria-label={`Delete goal ${goal.title}`}
                      title="Delete goal"
                      className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 dark:hover:text-red-400 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Progress Slider / Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                      <span>Progress</span>
                      <NumberFlow
                        value={goal.progress}
                        suffix="%"
                        className="font-semibold text-primary-text dark:text-primary-text-dark tabular-nums"
                      />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={goal.progress}
                      aria-label={`Progress for ${goal.title}`}
                      style={{ '--slider-pct': `${goal.progress}%` } as React.CSSProperties}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateGoal(goal.id, { progress: val });
                        if (val === 100 && goal.progress !== 100) {
                          triggerMosaicCompletionEffect('goal', e);
                          toast.success(`Goal "${goal.title}" reached 100%!`);
                        }
                      }}
                      className="mosaic-slider w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      <span>Target</span>
                    </span>
                    <input
                      type="date"
                      value={goal.targetDate || ''}
                      onChange={(e) =>
                        updateGoal(goal.id, { targetDate: e.target.value || undefined })
                      }
                      aria-label={`Target date for ${goal.title}`}
                      className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark rounded-lg px-2 py-0.5 text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums"
                      title="Set or change target date"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </NumberFlowGroup>
      )}
    </div>
  );
};
