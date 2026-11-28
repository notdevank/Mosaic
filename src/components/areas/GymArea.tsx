import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { toast } from 'sonner';
import {
  Dumbbell,
  Plus,
  Trash2,
  Check,
  Clock,
  RotateCcw,
  Play,
  Pause,
  Trophy,
  Ruler,
  BookmarkPlus,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { WeeklySplitPlanner } from '../gym/WeeklySplitPlanner';
import { getTodayStr, formatDateDisplay } from '../../utils/dateUtils';
import { Exercise, MuscleGroup, WeeklySplitDay, WorkoutLog } from '../../types';

interface SetItem {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
}

interface ExerciseEntry {
  id: string;
  name: string;
  category: string;
  sets: SetItem[];
}

const EXERCISE_CATEGORIES: { value: Exercise['category']; label: string }[] = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'legs', label: 'Legs' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'arms', label: 'Arms' },
  { value: 'core', label: 'Core' },
  { value: 'cardio', label: 'Cardio' },
];

const DEFAULT_TEMPLATES_BY_MUSCLE: Record<
  MuscleGroup,
  { title: string; exercises: { name: string; category: string; sets: SetItem[] }[] }
> = {
  chest: {
    title: 'Push / Chest Session',
    exercises: [
      {
        name: 'Barbell Bench Press',
        category: 'chest',
        sets: [
          { setNumber: 1, weightKg: 80, reps: 8, completed: false },
          { setNumber: 2, weightKg: 80, reps: 8, completed: false },
          { setNumber: 3, weightKg: 85, reps: 6, completed: false },
        ],
      },
      {
        name: 'Incline Dumbbell Press',
        category: 'chest',
        sets: [
          { setNumber: 1, weightKg: 28, reps: 10, completed: false },
          { setNumber: 2, weightKg: 30, reps: 8, completed: false },
        ],
      },
      {
        name: 'Tricep Rope Pushdown',
        category: 'arms',
        sets: [
          { setNumber: 1, weightKg: 30, reps: 12, completed: false },
          { setNumber: 2, weightKg: 35, reps: 10, completed: false },
        ],
      },
    ],
  },
  back: {
    title: 'Pull / Back Session',
    exercises: [
      {
        name: 'Wide Grip Pull-Ups',
        category: 'back',
        sets: [
          { setNumber: 1, weightKg: 0, reps: 10, completed: false },
          { setNumber: 2, weightKg: 0, reps: 8, completed: false },
        ],
      },
      {
        name: 'Bent-Over Barbell Row',
        category: 'back',
        sets: [
          { setNumber: 1, weightKg: 70, reps: 8, completed: false },
          { setNumber: 2, weightKg: 75, reps: 8, completed: false },
        ],
      },
      {
        name: 'Barbell Bicep Curl',
        category: 'arms',
        sets: [
          { setNumber: 1, weightKg: 30, reps: 10, completed: false },
          { setNumber: 2, weightKg: 35, reps: 8, completed: false },
        ],
      },
    ],
  },
  legs: {
    title: 'Legs & Lower Body Session',
    exercises: [
      {
        name: 'Barbell Back Squat',
        category: 'legs',
        sets: [
          { setNumber: 1, weightKg: 100, reps: 8, completed: false },
          { setNumber: 2, weightKg: 105, reps: 6, completed: false },
        ],
      },
      {
        name: 'Romanian Deadlift',
        category: 'legs',
        sets: [
          { setNumber: 1, weightKg: 90, reps: 8, completed: false },
          { setNumber: 2, weightKg: 95, reps: 8, completed: false },
        ],
      },
      {
        name: 'Standing Calf Raises',
        category: 'legs',
        sets: [
          { setNumber: 1, weightKg: 50, reps: 15, completed: false },
          { setNumber: 2, weightKg: 60, reps: 12, completed: false },
        ],
      },
    ],
  },
  shoulders: {
    title: 'Shoulders & Delts Session',
    exercises: [
      {
        name: 'Overhead Military Press',
        category: 'shoulders',
        sets: [
          { setNumber: 1, weightKg: 50, reps: 8, completed: false },
          { setNumber: 2, weightKg: 55, reps: 6, completed: false },
        ],
      },
      {
        name: 'Dumbbell Lateral Raises',
        category: 'shoulders',
        sets: [
          { setNumber: 1, weightKg: 12, reps: 12, completed: false },
          { setNumber: 2, weightKg: 14, reps: 10, completed: false },
        ],
      },
      {
        name: 'Face Pulls',
        category: 'shoulders',
        sets: [
          { setNumber: 1, weightKg: 25, reps: 15, completed: false },
          { setNumber: 2, weightKg: 30, reps: 12, completed: false },
        ],
      },
    ],
  },
  arms: {
    title: 'Arms & Core Session',
    exercises: [
      {
        name: 'Standing Barbell Curls',
        category: 'arms',
        sets: [
          { setNumber: 1, weightKg: 35, reps: 10, completed: false },
          { setNumber: 2, weightKg: 35, reps: 8, completed: false },
        ],
      },
      {
        name: 'Tricep Skullcrushers',
        category: 'arms',
        sets: [
          { setNumber: 1, weightKg: 30, reps: 10, completed: false },
          { setNumber: 2, weightKg: 35, reps: 8, completed: false },
        ],
      },
      {
        name: 'Weighted Ab Curls',
        category: 'core',
        sets: [
          { setNumber: 1, weightKg: 20, reps: 15, completed: false },
          { setNumber: 2, weightKg: 25, reps: 12, completed: false },
        ],
      },
    ],
  },
  abs: {
    title: 'Core & Conditioning',
    exercises: [
      {
        name: 'Hanging Leg Raises',
        category: 'core',
        sets: [
          { setNumber: 1, weightKg: 0, reps: 15, completed: false },
          { setNumber: 2, weightKg: 0, reps: 15, completed: false },
        ],
      },
      {
        name: 'Planks',
        category: 'core',
        sets: [
          { setNumber: 1, weightKg: 0, reps: 60, completed: false },
          { setNumber: 2, weightKg: 0, reps: 60, completed: false },
        ],
      },
    ],
  },
  rest: {
    title: 'Active Recovery & Rest Day',
    exercises: [
      {
        name: 'Light Mobility & Stretching',
        category: 'cardio',
        sets: [{ setNumber: 1, weightKg: 0, reps: 15, completed: false }],
      },
    ],
  },
};

function formatElapsedTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function detectWorkoutPrs(sessionExercises: ExerciseEntry[], priorLogs: WorkoutLog[]): string[] {
  const prs: string[] = [];

  for (const ex of sessionExercises) {
    const completedSets = ex.sets.filter((s) => s.completed && s.reps > 0);
    if (completedSets.length === 0) continue;

    const normalizedName = ex.name.trim().toLowerCase();
    const priorSets = priorLogs.flatMap((log) =>
      log.exercises
        .filter((e) => e.exerciseName.trim().toLowerCase() === normalizedName)
        .flatMap((e) => (e.sets || []).filter((s) => s.completed && s.reps > 0))
    );
    if (priorSets.length === 0) continue;

    const maxPriorWeight = Math.max(...priorSets.map((s) => s.weightKg));
    const maxPriorVolume = Math.max(...priorSets.map((s) => s.weightKg * s.reps));
    const maxPriorReps = Math.max(...priorSets.map((s) => s.reps));

    const bestWeightSet = completedSets.reduce(
      (best, s) => (s.weightKg > best.weightKg || (s.weightKg === best.weightKg && s.reps > best.reps) ? s : best),
      completedSets[0]
    );
    const bestVolSet = completedSets.reduce(
      (best, s) => (s.weightKg * s.reps > best.weightKg * best.reps ? s : best),
      completedSets[0]
    );

    if (bestWeightSet.weightKg > maxPriorWeight) {
      prs.push(`${ex.name} (${bestWeightSet.weightKg} kg × ${bestWeightSet.reps})`);
    } else if (bestVolSet.weightKg * bestVolSet.reps > maxPriorVolume) {
      prs.push(`${ex.name} (${bestVolSet.weightKg} kg × ${bestVolSet.reps} vol)`);
    } else if (maxPriorWeight === 0 && bestWeightSet.weightKg === 0 && bestWeightSet.reps > maxPriorReps) {
      prs.push(`${ex.name} (${bestWeightSet.reps} reps)`);
    }
  }

  return prs;
}

export const GymArea: React.FC = () => {
  const {
    exercises: catalogExercises,
    workoutPlans,
    weeklySplit,
    workoutLogs,
    bodyMeasurements,
    addExercise,
    addWorkoutPlan,
    recordWorkoutLog,
    deleteWorkoutLog,
    addBodyMeasurement,
    deleteBodyMeasurement,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'log' | 'split' | 'history' | 'measurements'>('log');

  const todayAbbr = new Date().toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dayKey =
    ({ MON: 'MON', TUE: 'TUE', WED: 'WED', THU: 'THU', FRI: 'FRI', SAT: 'SAT', SUN: 'SUN' } as Record<string, string>)[
      todayAbbr
    ] || 'MON';
  const todaySplit: WeeklySplitDay =
    (weeklySplit || []).find((s) => s.day === dayKey) || { day: dayKey as WeeklySplitDay['day'], muscleGroup: 'chest' };

  const [sessionTitle, setSessionTitle] = useState('Workout Session');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [sessionExercises, setSessionExercises] = useState<ExerciseEntry[]>([]);

  // Stopwatch & duration state
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [manualDurationEdited, setManualDurationEdited] = useState(false);

  // Add exercise state
  const [catalogSelection, setCatalogSelection] = useState('');
  const [customExName, setCustomExName] = useState('');
  const [customExCategory, setCustomExCategory] = useState<Exercise['category']>('chest');
  const [saveToCatalog, setSaveToCatalog] = useState(false);

  // Body measurement state
  const [measDate, setMeasDate] = useState(getTodayStr());
  const [measWeight, setMeasWeight] = useState('');
  const [measBodyFat, setMeasBodyFat] = useState('');
  const [measNotes, setMeasNotes] = useState('');

  const syncWithTodaysSplit = () => {
    const template = DEFAULT_TEMPLATES_BY_MUSCLE[todaySplit.muscleGroup] || DEFAULT_TEMPLATES_BY_MUSCLE.chest;
    setSelectedPlanId('');
    setSessionTitle(
      todaySplit.customFocus && todaySplit.customFocus.trim()
        ? `${template.title} — ${todaySplit.customFocus}`
        : template.title
    );
    setSessionExercises(
      template.exercises.map((ex, idx) => ({
        id: `ex-template-${idx}-${Date.now()}`,
        name: ex.name,
        category: ex.category,
        sets: ex.sets.map((s) => ({ ...s })),
      }))
    );
  };

  const handlePlanSelect = (planId: string) => {
    if (!planId) {
      syncWithTodaysSplit();
      return;
    }
    const plan = (workoutPlans || []).find((p) => p.id === planId);
    if (!plan) return;
    setSelectedPlanId(plan.id);
    setSessionTitle(plan.name);
    setSessionExercises(
      plan.exercises.map((ex, idx) => {
        const match = (catalogExercises || []).find(
          (c) => c.id === ex.exerciseId || c.name.trim().toLowerCase() === ex.exerciseName.trim().toLowerCase()
        );
        const setCount = Math.max(1, ex.targetSets || 3);
        return {
          id: ex.exerciseId || `ex-plan-${idx}-${Date.now()}`,
          name: ex.exerciseName,
          category: match?.category || 'strength',
          sets: Array.from({ length: setCount }, (_, sIdx) => ({
            setNumber: sIdx + 1,
            weightKg: ex.targetWeightKg ?? 0,
            reps: ex.targetReps || 10,
            completed: false,
          })),
        };
      })
    );
  };

  useEffect(() => {
    syncWithTodaysSplit();
  }, [todaySplit.muscleGroup]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const t = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [isTimerRunning]);

  useEffect(() => {
    if (!manualDurationEdited && elapsedSeconds > 0) {
      setDurationMinutes(Math.max(1, Math.round(elapsedSeconds / 60)));
    }
  }, [elapsedSeconds, manualDurationEdited]);

  const resetTimer = () => {
    setIsTimerRunning(false);
    setElapsedSeconds(0);
    setManualDurationEdited(false);
    setDurationMinutes(45);
  };

  const totalVolumeKg = sessionExercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((sAcc, s) => (s.completed ? sAcc + s.weightKg * s.reps : sAcc), 0),
    0
  );
  const completedSetsCount = sessionExercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSetsCount = sessionExercises.reduce((sum, ex) => sum + ex.sets.length, 0);

  const handleCatalogPick = (exerciseId: string) => {
    setCatalogSelection(exerciseId);
    const found = (catalogExercises || []).find((ex) => ex.id === exerciseId);
    if (!found) return;
    const count = Math.max(1, found.defaultSets || 3);
    setSessionExercises((prev) => [
      ...prev,
      {
        id: `${found.id}-${Date.now()}`,
        name: found.name,
        category: found.category,
        sets: Array.from({ length: count }, (_, idx) => ({
          setNumber: idx + 1,
          weightKg: 20,
          reps: 10,
          completed: false,
        })),
      },
    ]);
    setCatalogSelection('');
  };

  const handleAddCustomExercise = () => {
    const trimmed = customExName.trim();
    if (!trimmed) return;
    if (saveToCatalog) {
      const exists = (catalogExercises || []).some(
        (ex) => ex.name.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (!exists) {
        addExercise({ name: trimmed, category: customExCategory, defaultSets: 3 });
      }
    }
    setSessionExercises([
      ...sessionExercises,
      {
        id: `ex-${Date.now()}`,
        name: trimmed,
        category: customExCategory,
        sets: [{ setNumber: 1, weightKg: 20, reps: 10, completed: false }],
      },
    ]);
    setCustomExName('');
    setSaveToCatalog(false);
  };

  const handleRemoveExercise = (exId: string) => {
    setSessionExercises(sessionExercises.filter((ex) => ex.id !== exId));
  };

  const handleAddSet = (exId: string) => {
    setSessionExercises(
      sessionExercises.map((ex) => {
        if (ex.id === exId) {
          const lastSet = ex.sets[ex.sets.length - 1] || { weightKg: 20, reps: 10 };
          return {
            ...ex,
            sets: [
              ...ex.sets,
              {
                setNumber: ex.sets.length + 1,
                weightKg: lastSet.weightKg,
                reps: lastSet.reps,
                completed: false,
              },
            ],
          };
        }
        return ex;
      })
    );
  };

  const handleRemoveSet = (exId: string, setIdx: number) => {
    setSessionExercises(
      sessionExercises.map((ex) => {
        if (ex.id === exId) {
          const remaining = ex.sets.filter((_, idx) => idx !== setIdx);
          return {
            ...ex,
            sets: remaining.map((s, idx) => ({ ...s, setNumber: idx + 1 })),
          };
        }
        return ex;
      })
    );
  };

  const updateSetField = (
    exId: string,
    setIdx: number,
    field: keyof SetItem,
    value: number | boolean
  ) => {
    setSessionExercises(
      sessionExercises.map((ex) => {
        if (ex.id === exId) {
          const updated = [...ex.sets];
          updated[setIdx] = { ...updated[setIdx], [field]: value };
          return { ...ex, sets: updated };
        }
        return ex;
      })
    );
  };

  const handleSaveAsPlan = () => {
    if (sessionExercises.length === 0) return;
    const planName = sessionTitle.trim() || 'Custom Workout Plan';
    addWorkoutPlan({
      name: planName,
      description: `${sessionExercises.length} exercises saved from Workout Logger`,
      exercises: sessionExercises.map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        targetSets: ex.sets.length || 3,
        targetReps: ex.sets[0]?.reps || 10,
        targetWeightKg: ex.sets[0]?.weightKg ?? 0,
      })),
    });
    toast.success(`Saved "${planName}" to Workout Plans.`);
  };

  const handleFinishWorkout = () => {
    if (sessionExercises.length === 0) return;
    const finalMinutes = Math.max(
      1,
      manualDurationEdited || elapsedSeconds === 0
        ? Number(durationMinutes) || 1
        : Math.round(elapsedSeconds / 60) || 1
    );
    const prs = detectWorkoutPrs(sessionExercises, workoutLogs || []);

    recordWorkoutLog({
      planId: selectedPlanId || undefined,
      name: sessionTitle.trim() || 'Workout Session',
      date: getTodayStr(),
      durationMinutes: finalMinutes,
      prsRecorded: prs.length > 0 ? prs : undefined,
      exercises: sessionExercises.map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: ex.sets.map((s, idx) => ({
          setNumber: idx + 1,
          weightKg: s.weightKg,
          reps: s.reps,
          completed: s.completed,
        })),
      })),
    });

    setIsTimerRunning(false);
    setElapsedSeconds(0);
    setManualDurationEdited(false);
    setDurationMinutes(45);
    toast.success(`Workout session recorded (${finalMinutes} mins).`, {
      description: prs.length > 0 ? `New PRs: ${prs.join(', ')}` : undefined,
    });
    setActiveTab('history');
  };

  const handleLogMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const wVal = Number(measWeight);
    if (!Number.isFinite(wVal) || wVal <= 0) return;
    const bfVal = measBodyFat.trim() !== '' ? Number(measBodyFat) : undefined;
    addBodyMeasurement({
      date: measDate || getTodayStr(),
      weightKg: Number(wVal.toFixed(1)),
      bodyFatPercentage:
        bfVal !== undefined && Number.isFinite(bfVal) ? Number(bfVal.toFixed(1)) : undefined,
      notes: measNotes.trim() || undefined,
    });
    setMeasWeight('');
    setMeasBodyFat('');
    setMeasNotes('');
    toast.success(`Body measurement logged (${wVal.toFixed(1)} kg).`);
  };

  const sortedMeasurements = [...(bodyMeasurements || [])].sort((a, b) =>
    a.date !== b.date ? b.date.localeCompare(a.date) : b.id.localeCompare(a.id)
  );

  const tabs: { id: 'log' | 'split' | 'history' | 'measurements'; label: string }[] = [
    { id: 'log', label: 'Workout Logger' },
    { id: 'split', label: 'Weekly Split' },
    { id: 'history', label: `History (${workoutLogs?.length || 0})` },
    { id: 'measurements', label: 'Body Measurements' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-primary-text dark:text-white tracking-tight">
            Gym &amp; Workout
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border dark:border-warm-border-dark">
          {tabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-quiet active:scale-[0.985] ${
                  isActive
                    ? 'text-white font-bold'
                    : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="gym-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-sage-500 shadow-xs"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. WORKOUT LOGGER TAB */}
      {activeTab === 'log' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-warm-border/60 dark:border-warm-border-dark/60 pb-4">
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Routine Name..."
                className="font-serif text-2xl font-semibold bg-transparent text-primary-text dark:text-white focus:outline-none flex-1"
              />
              <span className="text-xs tabular-nums text-primary-secondary dark:text-primary-secondary-dark shrink-0">
                {formatDateDisplay(getTodayStr())}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-warm-border/60 dark:border-warm-border-dark/60 pb-4">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <select
                  value={selectedPlanId}
                  onChange={(e) => handlePlanSelect(e.target.value)}
                  className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-white focus:outline-none focus:border-sage-500 min-w-[210px]"
                  aria-label="Load workout plan"
                >
                  <option value="">Load Saved Plan (Today: {todaySplit.muscleGroup.toUpperCase()})</option>
                  {(workoutPlans || []).map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} ({plan.exercises.length} exercises)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={syncWithTodaysSplit}
                  className="px-3 py-1.5 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white hover:border-sage-500 transition-quiet active:scale-[0.985] flex items-center gap-1.5"
                  title="Sync session with today's weekly split"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sync Today&apos;s Split</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveAsPlan}
                disabled={sessionExercises.length === 0}
                className="px-3 py-1.5 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white hover:border-sage-500 disabled:opacity-40 transition-quiet active:scale-[0.985] flex items-center gap-1.5 self-start sm:self-auto"
                title="Save current exercises as a reusable workout plan"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save as Plan</span>
              </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-primary-secondary dark:text-primary-secondary-dark">
              <NumberFlowGroup>
                <div className="flex items-center gap-6">
                  <div>
                    <span className="block text-[10px] uppercase text-primary-secondary dark:text-primary-secondary-dark">
                      Total Volume
                    </span>
                    <span className="text-base font-serif font-bold text-sage-600 dark:text-sage-400 inline-flex items-baseline tabular-nums">
                      <NumberFlow value={totalVolumeKg} suffix=" kg" />
                    </span>
                  </div>
                  <div className="h-6 w-[1px] bg-warm-border dark:bg-warm-border-dark" />
                  <div>
                    <span className="block text-[10px] uppercase text-primary-secondary dark:text-primary-secondary-dark">
                      Progress
                    </span>
                    <span className="text-sm font-bold text-primary-text dark:text-white inline-flex items-baseline gap-1 tabular-nums">
                      <NumberFlow value={completedSetsCount} />
                      <span>/ {totalSetsCount} sets</span>
                    </span>
                  </div>
                </div>
              </NumberFlowGroup>

              <div className="flex flex-wrap items-center gap-2.5 bg-warm-subtle/60 dark:bg-warm-subtle-dark/60 border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2">
                <div className="flex items-center gap-1.5 text-primary-text dark:text-white font-bold font-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-sage-500" />
                  <span>{formatElapsedTime(elapsedSeconds)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTimerRunning((r) => !r)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-quiet active:scale-[0.985] ${
                    isTimerRunning
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                      : 'bg-sage-500 text-white hover:bg-sage-600'
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isTimerRunning ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="px-2 py-1 rounded-lg border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white transition-quiet active:scale-[0.985]"
                  title="Reset timer"
                >
                  Reset
                </button>
                <div className="h-4 w-[1px] bg-warm-border dark:bg-warm-border-dark" />
                <label className="flex items-center gap-1.5 text-[11px]">
                  <span>Duration</span>
                  <input
                    type="number"
                    min={1}
                    value={durationMinutes}
                    onChange={(e) => {
                      setManualDurationEdited(true);
                      setDurationMinutes(Math.max(1, Number(e.target.value) || 1));
                    }}
                    className="w-14 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg py-0.5 px-1.5 text-center font-bold tabular-nums text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                  />
                  <span>min</span>
                </label>
              </div>
            </div>
          </div>

          {/* Exercise Cards */}
          <div className="space-y-4">
            {sessionExercises.map((ex, idx) => (
              <div
                key={ex.id}
                className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-5 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-warm-border/60 dark:border-warm-border-dark/60 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-sage-500/10 text-sage-600 dark:text-sage-300 text-xs tabular-nums font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-primary-text dark:text-white">
                        {ex.name}
                      </h3>
                      <span className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark uppercase tracking-widest">
                        {ex.category}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveExercise(ex.id)}
                    className="p-1 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 transition-quiet"
                    title="Remove Exercise"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="grid grid-cols-12 gap-2 text-[10px] text-primary-secondary dark:text-primary-secondary-dark uppercase tracking-widest px-3 pb-1">
                    <span className="col-span-2">SET</span>
                    <span className="col-span-4 text-center">WEIGHT (KG)</span>
                    <span className="col-span-4 text-center">REPS</span>
                    <span className="col-span-2 text-right">DONE</span>
                  </div>

                  {ex.sets.map((s, sIdx) => (
                    <div
                      key={sIdx}
                      className={`grid grid-cols-12 gap-2 items-center px-3 py-2 rounded-xl border transition-all tabular-nums text-xs ${
                        s.completed
                          ? 'bg-sage-500/10 border-sage-500/30'
                          : 'bg-warm-subtle/40 dark:bg-warm-subtle-dark/40 border-warm-border/40 dark:border-warm-border-dark/40'
                      }`}
                    >
                      <span className="col-span-2 font-bold text-primary-secondary dark:text-primary-secondary-dark">
                        {s.setNumber}
                      </span>
                      <div className="col-span-4 flex items-center justify-center">
                        <input
                          type="number"
                          step="2.5"
                          value={s.weightKg}
                          onChange={(e) => updateSetField(ex.id, sIdx, 'weightKg', Number(e.target.value))}
                          className="w-20 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg py-1 text-center font-bold text-primary-text dark:text-white focus:outline-none focus:border-sage-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                      <div className="col-span-4 flex items-center justify-center">
                        <input
                          type="number"
                          value={s.reps}
                          onChange={(e) => updateSetField(ex.id, sIdx, 'reps', Number(e.target.value))}
                          className="w-20 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg py-1 text-center font-bold text-primary-text dark:text-white focus:outline-none focus:border-sage-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                      <div className="col-span-2 flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateSetField(ex.id, sIdx, 'completed', !s.completed)}
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-quiet active:scale-90 ${
                            s.completed
                              ? 'bg-sage-500 border-sage-500 text-white font-bold shadow-xs'
                              : 'border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:border-sage-500'
                          }`}
                        >
                          ✓
                        </button>
                        {ex.sets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSet(ex.id, sIdx)}
                            className="text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 text-xs px-1"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleAddSet(ex.id)}
                  className="text-xs text-sage-600 dark:text-sage-400 hover:underline flex items-center gap-1 font-medium pt-1"
                >
                  + Add Set
                </button>
              </div>
            ))}
          </div>

          {/* Quick Add Exercise Box */}
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-4 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <select
                value={catalogSelection}
                onChange={(e) => handleCatalogPick(e.target.value)}
                className="w-full sm:w-64 bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2 text-xs text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                aria-label="Pick from exercise catalog"
              >
                <option value="">+ Quick add from catalog...</option>
                {(catalogExercises || []).map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} ({ex.category})
                  </option>
                ))}
              </select>

              <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark hidden sm:inline">
                or custom:
              </span>

              <input
                type="text"
                value={customExName}
                onChange={(e) => setCustomExName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomExercise()}
                placeholder="Type custom exercise name..."
                className="w-full sm:flex-1 bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
              />
              <select
                value={customExCategory}
                onChange={(e) => setCustomExCategory(e.target.value as Exercise['category'])}
                className="bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2 text-xs text-primary-text dark:text-white focus:outline-none"
              >
                {EXERCISE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddCustomExercise}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-xs font-medium text-primary-text dark:text-white hover:border-sage-500 transition-quiet active:scale-[0.985]"
              >
                + Add Exercise
              </button>
            </div>

            {customExName.trim().length > 0 && (
              <label className="inline-flex items-center gap-2 text-[11px] text-primary-secondary dark:text-primary-secondary-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToCatalog}
                  onChange={(e) => setSaveToCatalog(e.target.checked)}
                  className="rounded border-warm-border dark:border-warm-border-dark accent-sage-500"
                />
                <span>Save &ldquo;{customExName.trim()}&rdquo; to exercise catalog</span>
              </label>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleFinishWorkout}
              disabled={sessionExercises.length === 0}
              className="px-6 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 disabled:opacity-40 text-white text-xs font-bold shadow-xs transition-quiet active:scale-[0.985] flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Finish &amp; Save Workout</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. WEEKLY SPLIT TAB */}
      {activeTab === 'split' && <WeeklySplitPlanner />}

      {/* 3. HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {(workoutLogs || []).length === 0 ? (
            <div className="p-8 rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark text-center space-y-3 text-primary-secondary dark:text-primary-secondary-dark">
              <Dumbbell className="w-10 h-10 mx-auto stroke-[1.5] text-sage-500/50" />
              <div className="font-serif text-base text-primary-text dark:text-white">
                No workout logs recorded
              </div>
              <button
                onClick={() => setActiveTab('log')}
                className="px-4 py-2 rounded-xl bg-sage-500 text-white text-xs font-medium"
              >
                Log First Session
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {workoutLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-5 rounded-2xl bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-serif text-base font-semibold text-primary-text dark:text-white">
                        {log.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                        <span>{formatDateDisplay(log.date)}</span>
                        <span>•</span>
                        <span>{log.durationMinutes} min</span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteWorkoutLog(log.id)}
                      className="p-1 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 transition-quiet"
                      title="Delete workout log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {log.prsRecorded && log.prsRecorded.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {log.prsRecorded.map((pr, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sage-500/15 border border-sage-500/30 text-sage-700 dark:text-sage-300 text-[11px] font-medium"
                        >
                          <Trophy className="w-3 h-3" />
                          <span>PR: {pr}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {log.exercises.map((ex, idx) => {
                      const doneCount = ex.sets?.filter((s) => s.completed).length || ex.sets?.length || 0;
                      const firstSet = ex.sets?.[0];
                      return (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 flex items-center justify-between gap-2"
                        >
                          <span className="text-primary-text dark:text-white truncate font-medium">
                            • {ex.exerciseName}
                          </span>
                          <span className="text-primary-secondary dark:text-primary-secondary-dark text-[11px] tabular-nums shrink-0">
                            {doneCount} sets {firstSet ? `(${firstSet.weightKg} kg × ${firstSet.reps})` : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. BODY MEASUREMENTS TAB */}
      {activeTab === 'measurements' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <form
            onSubmit={handleLogMeasurement}
            className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-5 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2 border-b border-warm-border/60 dark:border-warm-border-dark/60 pb-3">
              <Ruler className="w-4 h-4 text-sage-500" />
              <h2 className="font-serif text-lg font-semibold text-primary-text dark:text-white">
                Log Body Measurement
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={measDate}
                  onChange={(e) => setMeasDate(e.target.value)}
                  required
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2 text-xs tabular-nums text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  required
                  placeholder="e.g. 74.5"
                  value={measWeight}
                  onChange={(e) => setMeasWeight(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2 text-xs tabular-nums text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Body Fat (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="70"
                  placeholder="Optional e.g. 15.2"
                  value={measBodyFat}
                  onChange={(e) => setMeasBodyFat(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-2 text-xs tabular-nums text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                placeholder="Notes (optional, e.g. morning fasted)..."
                value={measNotes}
                onChange={(e) => setMeasNotes(e.target.value)}
                className="flex-1 bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-xs transition-quiet active:scale-[0.985] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Log Measurement</span>
              </button>
            </div>
          </form>

          {sortedMeasurements.length === 0 ? (
            <div className="p-8 rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark text-center space-y-2 text-primary-secondary dark:text-primary-secondary-dark">
              <Ruler className="w-9 h-9 mx-auto stroke-[1.5] text-sage-500/50" />
              <div className="font-serif text-base text-primary-text dark:text-white">
                No body measurements recorded
              </div>
              <p className="text-xs">
                Log your weight and body fat percentage above to track changes over time.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedMeasurements.map((m, idx) => {
                const prev = sortedMeasurements[idx + 1];
                const weightDelta = prev ? Number((m.weightKg - prev.weightKg).toFixed(1)) : null;
                const bfDelta =
                  prev && m.bodyFatPercentage !== undefined && prev.bodyFatPercentage !== undefined
                    ? Number((m.bodyFatPercentage - prev.bodyFatPercentage).toFixed(1))
                    : null;

                return (
                  <div
                    key={m.id}
                    className="p-4 rounded-2xl bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark flex items-center justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                          {formatDateDisplay(m.date)}
                        </span>
                        <span className="text-sm tabular-nums font-bold text-primary-text dark:text-white">
                          {m.weightKg.toFixed(1)} kg
                        </span>
                        {weightDelta !== null && (
                          <span
                            className={`text-[11px] tabular-nums px-2 py-0.5 rounded-lg border ${
                              weightDelta === 0
                                ? 'bg-warm-subtle dark:bg-warm-subtle-dark border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark'
                                : weightDelta < 0
                                  ? 'bg-sage-500/10 border-sage-500/30 text-sage-700 dark:text-sage-300'
                                  : 'bg-warm-subtle dark:bg-warm-subtle-dark border-warm-border dark:border-warm-border-dark text-primary-text dark:text-white'
                            }`}
                          >
                            {weightDelta > 0 ? `+${weightDelta.toFixed(1)}` : weightDelta.toFixed(1)} kg
                          </span>
                        )}
                        {m.bodyFatPercentage !== undefined && (
                          <span className="text-xs tabular-nums text-primary-text dark:text-white">
                            {m.bodyFatPercentage.toFixed(1)}% BF
                            {bfDelta !== null && (
                              <span className="ml-1.5 text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                                ({bfDelta > 0 ? `+${bfDelta.toFixed(1)}` : bfDelta.toFixed(1)}%)
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      {m.notes && (
                        <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark truncate">
                          {m.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteBodyMeasurement(m.id)}
                      className="p-1.5 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 transition-quiet shrink-0"
                      title="Delete measurement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
