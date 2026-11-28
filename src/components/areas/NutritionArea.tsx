import React, { useState, useEffect } from 'react';
import {
  Utensils,
  Plus,
  Flame,
  Activity,
  Droplets,
  Trash2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Moon,
  Apple,
} from 'lucide-react';
import { motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { toast } from 'sonner';
import { addDays, subDays, parseISO, format } from 'date-fns';
import { useStore } from '../../store/useStore';
import { MealLog, MealType } from '../../types';
import { getTodayStr, formatDateDisplay } from '../../utils/dateUtils';

const MEAL_TYPE_OPTIONS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const renderMealIcon = (mealType: MealType, isWater = false, className = 'w-4 h-4') => {
  if (isWater) return <Droplets className={className} />;
  switch (mealType) {
    case 'breakfast':
      return <Coffee className={className} />;
    case 'lunch':
      return <Utensils className={className} />;
    case 'dinner':
      return <Moon className={className} />;
    case 'snack':
    default:
      return <Apple className={className} />;
  }
};

const isPureWaterLog = (m: MealLog): boolean =>
  (typeof m.waterLiters === 'number' &&
    m.waterLiters > 0 &&
    (m.calories || 0) === 0 &&
    (m.proteinGrams || 0) === 0 &&
    (m.fatsGrams || 0) === 0) ||
  (m.waterLiters === undefined &&
    m.mealType === 'snack' &&
    m.title.toLowerCase().includes('water') &&
    (m.calories || 0) === 0 &&
    (m.proteinGrams || 0) === 0 &&
    (m.fatsGrams || 0) === 0);

const getLogWaterLiters = (m: MealLog): number =>
  m.waterLiters ?? (m.mealType === 'snack' && m.title.toLowerCase().includes('water') ? (m.carbsGrams || 0.25) : 0);

export const NutritionArea: React.FC = () => {
  const {
    mealLogs,
    nutritionGoal,
    addMealLog,
    deleteMealLog,
    updateNutritionGoal,
  } = useStore();

  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [mealType, setMealType] = useState<MealType>('breakfast');
  const [calories, setCalories] = useState<number>(450);
  const [proteinGrams, setProteinGrams] = useState<number>(30);
  const [carbsGrams, setCarbsGrams] = useState<number>(50);
  const [fatsGrams, setFatsGrams] = useState<number>(15);
  const [customWaterMl, setCustomWaterMl] = useState<string>('');

  // Nutrition Target goal edit modal states
  const [targetCals, setTargetCals] = useState(nutritionGoal.targetDailyCalories);
  const [targetProtein, setTargetProtein] = useState(nutritionGoal.targetDailyProteinGrams);
  const [targetWater, setTargetWater] = useState(nutritionGoal.targetDailyWaterLiters);

  useEffect(() => {
    if (isGoalModalOpen) {
      setTargetCals(nutritionGoal.targetDailyCalories);
      setTargetProtein(nutritionGoal.targetDailyProteinGrams);
      setTargetWater(nutritionGoal.targetDailyWaterLiters);
    }
  }, [isGoalModalOpen, nutritionGoal]);

  const todayStr = getTodayStr();

  // Filter logs for selected day
  const dayLogs = mealLogs.filter((m) => m.date === selectedDate);

  // Calculate daily totals (excluding pure water logs from carbs)
  const totalCalories = dayLogs.reduce((acc, m) => acc + (m.calories || 0), 0);
  const totalProtein = dayLogs.reduce((acc, m) => acc + (m.proteinGrams || 0), 0);
  const totalCarbs = dayLogs.reduce((acc, m) => acc + (isPureWaterLog(m) ? 0 : (m.carbsGrams || 0)), 0);
  const totalFats = dayLogs.reduce((acc, m) => acc + (m.fatsGrams || 0), 0);

  // Water intake total for selected date (supports waterLiters and legacy water logs)
  const totalWater = dayLogs.reduce((acc, m) => acc + getLogWaterLiters(m), 0);

  const shiftDate = (deltaDays: number) => {
    try {
      const base = parseISO(selectedDate);
      const next = deltaDays >= 0 ? addDays(base, deltaDays) : subDays(base, Math.abs(deltaDays));
      setSelectedDate(format(next, 'yyyy-MM-dd'));
    } catch {
      setSelectedDate(todayStr);
    }
  };

  const handleOpenGoalModal = () => {
    setTargetCals(nutritionGoal.targetDailyCalories);
    setTargetProtein(nutritionGoal.targetDailyProteinGrams);
    setTargetWater(nutritionGoal.targetDailyWaterLiters);
    setIsGoalModalOpen(true);
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const trimmedTitle = title.trim();
    const kcal = Number(calories) || 0;

    addMealLog({
      date: selectedDate,
      mealType,
      title: trimmedTitle,
      calories: kcal,
      proteinGrams: Number(proteinGrams) || 0,
      carbsGrams: Number(carbsGrams) || 0,
      fatsGrams: Number(fatsGrams) || 0,
    });

    toast.success(`Logged "${trimmedTitle}" (${kcal} kcal)`);
    setTitle('');
    setIsAddingMeal(false);
  };

  const handleQuickAddWater = (liters: number = 0.25) => {
    if (!Number.isFinite(liters) || liters <= 0) return;
    const ml = Math.round(liters * 1000);
    addMealLog({
      date: selectedDate,
      mealType: 'snack',
      title: `Water Intake (+${ml}ml)`,
      calories: 0,
      proteinGrams: 0,
      carbsGrams: 0,
      fatsGrams: 0,
      waterLiters: Number(liters.toFixed(3)),
    });
    toast.success(`Added ${ml}ml water`);
  };

  const handleCustomWaterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ml = Number(customWaterMl);
    if (!Number.isFinite(ml) || ml <= 0) return;
    handleQuickAddWater(ml / 1000);
    setCustomWaterMl('');
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    updateNutritionGoal({
      targetDailyCalories: Math.max(1, Number(targetCals) || 2000),
      targetDailyProteinGrams: Math.max(1, Number(targetProtein) || 100),
      targetDailyWaterLiters: Math.max(0.5, Number(targetWater) || 2),
    });
    toast.success('Nutrition targets updated.');
    setIsGoalModalOpen(false);
  };

  const calPercent = Math.min(100, Math.round((totalCalories / Math.max(1, nutritionGoal.targetDailyCalories)) * 100));
  const proPercent = Math.min(100, Math.round((totalProtein / Math.max(1, nutritionGoal.targetDailyProteinGrams)) * 100));
  const watPercent = Math.min(100, Math.round((totalWater / Math.max(0.1, nutritionGoal.targetDailyWaterLiters)) * 100));

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sage-500/10 text-sage-600 dark:text-sage-300">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
              Diet &amp; Nutrition
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenGoalModal}
            className="p-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-stone-300 hover:text-primary-text dark:hover:text-white hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet active:scale-[0.985]"
            title="Adjust target goals"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsAddingMeal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.985]"
          >
            <Plus className="w-4 h-4" />
            <span>Log Meal</span>
          </button>
        </div>
      </div>

      {/* Date Navigation */}
      <div className="mosaic-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-stone-300 hover:text-primary-text dark:hover:text-white hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet active:scale-[0.985]"
            title="Previous day"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs tabular-nums text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
            aria-label="Select date"
          />
          <button
            type="button"
            onClick={() => shiftDate(1)}
            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-stone-300 hover:text-primary-text dark:hover:text-white hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet active:scale-[0.985]"
            title="Next day"
            aria-label="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs tabular-nums text-primary-secondary dark:text-stone-300">
            {formatDateDisplay(selectedDate)}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDate(todayStr)}
            disabled={selectedDate === todayStr}
            className={`px-3 py-1 rounded-lg text-xs border transition-quiet active:scale-[0.985] ${
              selectedDate === todayStr
                ? 'bg-sage-500/15 border-sage-500/30 text-sage-700 dark:text-sage-300 font-semibold'
                : 'bg-warm-subtle dark:bg-warm-subtle-dark border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-stone-300 hover:text-primary-text dark:hover:text-white hover:border-sage-500'
            }`}
          >
            Today
          </button>
        </div>
      </div>

      {/* Summary Metric Bars */}
      <NumberFlowGroup>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="mosaic-card p-5 space-y-2">
            <div className="flex items-center justify-between text-xs uppercase text-primary-secondary dark:text-stone-300">
              <span className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-sage-500" /> Calories
              </span>
              <span className="font-bold text-primary-text dark:text-primary-text-dark inline-flex items-baseline gap-1 tabular-nums">
                <NumberFlow value={totalCalories} />
                <span>/ {nutritionGoal.targetDailyCalories} kcal</span>
              </span>
            </div>
            <div className="w-full bg-warm-subtle dark:bg-warm-subtle-dark rounded-full h-2 overflow-hidden">
              <motion.div
                className="bg-sage-500 h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${calPercent}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              />
            </div>
          </div>

          <div className="mosaic-card p-5 space-y-2">
            <div className="flex items-center justify-between text-xs uppercase text-primary-secondary dark:text-stone-300">
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-sage-500" /> Protein
              </span>
              <span className="font-bold text-primary-text dark:text-primary-text-dark inline-flex items-baseline gap-1 tabular-nums">
                <NumberFlow value={totalProtein} />
                <span>/ {nutritionGoal.targetDailyProteinGrams} g</span>
              </span>
            </div>
            <div className="w-full bg-warm-subtle dark:bg-warm-subtle-dark rounded-full h-2 overflow-hidden">
              <motion.div
                className="bg-sage-500 h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${proPercent}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              />
            </div>
          </div>

          <div className="mosaic-card p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs uppercase text-primary-secondary dark:text-stone-300">
              <span className="flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-sage-500" /> Water
              </span>
              <span className="font-bold text-primary-text dark:text-primary-text-dark inline-flex items-baseline gap-1 tabular-nums">
                <NumberFlow value={totalWater} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
                <span>/ {nutritionGoal.targetDailyWaterLiters} L</span>
              </span>
            </div>
            <div className="w-full bg-warm-subtle dark:bg-warm-subtle-dark rounded-full h-2 overflow-hidden">
              <motion.div
                className="bg-sage-500 h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${watPercent}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              />
            </div>
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleQuickAddWater(0.25)}
                  className="px-2 py-0.5 rounded text-[10px] tabular-nums bg-sage-500/10 dark:bg-sage-500/20 text-sage-600 dark:text-sage-300 font-bold hover:bg-sage-500/20 transition-quiet active:scale-[0.985]"
                  title="Add 250ml water"
                >
                  +250ml
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAddWater(0.5)}
                  className="px-2 py-0.5 rounded text-[10px] tabular-nums bg-sage-500/10 dark:bg-sage-500/20 text-sage-600 dark:text-sage-300 font-bold hover:bg-sage-500/20 transition-quiet active:scale-[0.985]"
                  title="Add 500ml water"
                >
                  +500ml
                </button>
              </div>
              <form onSubmit={handleCustomWaterSubmit} className="flex items-center gap-1">
                <input
                  type="number"
                  min={50}
                  step={50}
                  placeholder="ml"
                  value={customWaterMl}
                  onChange={(e) => setCustomWaterMl(e.target.value)}
                  className="w-14 bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded px-1.5 py-0.5 text-[10px] tabular-nums text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
                  aria-label="Custom water amount in milliliters"
                />
                <button
                  type="submit"
                  className="px-1.5 py-0.5 rounded text-[10px] border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-stone-300 hover:border-sage-500 transition-quiet active:scale-[0.985]"
                  title="Add custom ml"
                >
                  +
                </button>
              </form>
            </div>
          </div>
        </div>
      </NumberFlowGroup>

      {/* Add Meal Inline Form */}
      {isAddingMeal && (
        <form onSubmit={handleAddMeal} className="mosaic-card p-5 space-y-4 border-sage-500/40">
          <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-2">
            <h3 className="font-serif text-lg text-primary-text dark:text-primary-text-dark font-medium">
              Log Meal / Eating Entry
            </h3>
            <span className="text-xs tabular-nums text-primary-secondary dark:text-stone-300">{selectedDate}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                Meal Type
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-600 dark:text-sage-400 pointer-events-none">
                  {renderMealIcon(mealType, false, 'w-3.5 h-3.5')}
                </span>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as MealType)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl pl-8 pr-8 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                >
                  {MEAL_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                Description / Food
              </label>
              <input
                type="text"
                autoFocus
                placeholder="e.g. Oatmeal with protein powder, berries & almonds..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                Calories (kcal)
              </label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                Protein (g)
              </label>
              <input
                type="number"
                value={proteinGrams}
                onChange={(e) => setProteinGrams(Number(e.target.value))}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                Carbs (g)
              </label>
              <input
                type="number"
                value={carbsGrams}
                onChange={(e) => setCarbsGrams(Number(e.target.value))}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                Fats (g)
              </label>
              <input
                type="number"
                value={fatsGrams}
                onChange={(e) => setFatsGrams(Number(e.target.value))}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAddingMeal(false)}
              className="px-4 py-1.5 text-xs text-primary-secondary dark:text-stone-300 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-xl transition-quiet active:scale-[0.985]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 text-xs bg-sage-500 text-white rounded-xl font-medium shadow-subtle hover:bg-sage-600 transition-quiet active:scale-[0.985]"
            >
              Save Meal Entry
            </button>
          </div>
        </form>
      )}

      {/* Logged Meals List */}
      <div className="mosaic-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-warm-border dark:border-warm-border-dark pb-3">
          <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
            Meals Logged for {formatDateDisplay(selectedDate)}
          </h3>
          <div className="flex items-center gap-2 text-xs tabular-nums text-primary-secondary dark:text-stone-300">
            <span>
              Macros: {totalProtein}g P | {totalCarbs}g C | {totalFats}g F
            </span>
          </div>
        </div>

        {dayLogs.length === 0 ? (
          <div className="py-8 text-center text-xs text-primary-secondary dark:text-stone-300 border border-dashed border-warm-border dark:border-warm-border-dark rounded-xl">
            No meals logged for this day yet. Tap &ldquo;Log Meal&rdquo; above to record your eating.
          </div>
        ) : (
          <div className="space-y-2">
            {dayLogs.map((meal) => {
              const isWater = isPureWaterLog(meal);
              const waterAmt = getLogWaterLiters(meal);
              return (
                <div
                  key={meal.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/50 dark:border-warm-border-dark/50 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-sage-500/10 dark:bg-sage-500/15 text-sage-600 dark:text-sage-400 flex items-center justify-center shrink-0">
                      {renderMealIcon(meal.mealType, isWater, 'w-4 h-4')}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-primary-text dark:text-primary-text-dark capitalize truncate">
                          {isWater ? 'Hydration' : meal.mealType}: {meal.title}
                        </span>
                      </div>
                      <div className="text-[11px] tabular-nums text-primary-secondary dark:text-stone-300">
                        {isWater
                          ? `${waterAmt.toFixed(2)} L water`
                          : `${meal.calories || 0} kcal • ${meal.proteinGrams || 0}g Protein • ${meal.carbsGrams || 0}g Carbs • ${meal.fatsGrams || 0}g Fat`}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteMealLog(meal.id)}
                    className="p-1.5 text-primary-secondary dark:text-stone-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-quiet shrink-0"
                    title="Delete meal log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Targets Modal */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-md p-6 shadow-elevated animate-in fade-in zoom-in-95 duration-150">
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark mb-4">
              Set Daily Nutrition Targets
            </h3>
            <form onSubmit={handleSaveGoals} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Target Daily Calories (kcal)
                </label>
                <input
                  type="number"
                  value={targetCals}
                  onChange={(e) => setTargetCals(Number(e.target.value))}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Target Daily Protein (g)
                </label>
                <input
                  type="number"
                  value={targetProtein}
                  onChange={(e) => setTargetProtein(Number(e.target.value))}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Target Daily Water (Liters)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={targetWater}
                  onChange={(e) => setTargetWater(Number(e.target.value))}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark tabular-nums focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="px-4 py-1.5 text-xs text-primary-secondary dark:text-stone-300 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-xl transition-quiet active:scale-[0.985]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-sage-500 text-white rounded-xl text-xs font-medium shadow-subtle hover:bg-sage-600 transition-quiet active:scale-[0.985]"
                >
                  Save Targets
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
