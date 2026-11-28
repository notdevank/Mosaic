import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { toast } from 'sonner';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Coffee,
  Sparkles,
  Trash2,
  CheckSquare,
} from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '../../store/useStore';
import { FocusModeType } from '../../types';
import { getTodayStr } from '../../utils/dateUtils';

const MODE_OPTIONS: { id: FocusModeType; label: string; defaultMins: number }[] = [
  { id: 'focus', label: 'Deep Work', defaultMins: 25 },
  { id: 'short_break', label: 'Short Break', defaultMins: 5 },
  { id: 'long_break', label: 'Long Break', defaultMins: 15 },
];

const FOCUS_PRESETS = [15, 25, 50, 90];
const BREAK_PRESETS = [5, 10, 15];

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusView: React.FC = () => {
  const {
    focusSession,
    tasks,
    areas,
    activities,
    startFocusSession,
    pauseFocusSession,
    resumeFocusSession,
    resetFocusSession,
    completeFocusSession,
    deleteActivity,
  } = useStore();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [draftLabel, setDraftLabel] = useState(focusSession.label || 'Deep Work');
  const [selectedTaskId, setSelectedTaskId] = useState(focusSession.linkedTaskId || '');
  const [selectedAreaId, setSelectedAreaId] = useState(focusSession.linkedAreaId || '');
  const [customMinutes, setCustomMinutes] = useState('');
  const [markTaskOnFinish, setMarkTaskOnFinish] = useState(false);

  useEffect(() => {
    setDraftLabel(focusSession.label || 'Deep Work');
    setSelectedTaskId(focusSession.linkedTaskId || '');
    setSelectedAreaId(focusSession.linkedAreaId || '');
  }, [focusSession.label, focusSession.linkedTaskId, focusSession.linkedAreaId]);

  useEffect(() => {
    if (focusSession.status !== 'running') return;
    const id = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(id);
  }, [focusSession.status]);

  const liveRemaining =
    focusSession.status === 'running' && focusSession.endTimestampMs
      ? Math.max(0, Math.ceil((focusSession.endTimestampMs - nowMs) / 1000))
      : focusSession.remainingSeconds;

  const progressPct =
    focusSession.durationSeconds > 0
      ? Math.min(100, Math.max(0, ((focusSession.durationSeconds - liveRemaining) / focusSession.durationSeconds) * 100))
      : 0;

  const activeTasks = tasks.filter((t) => t.status !== 'completed' && t.status !== 'cancelled');
  const focusActivities = activities.filter((a) => a.source === 'Focus Studio').slice(0, 12);
  const todayStr = getTodayStr();
  const todayFocusSessions = focusSession.lastSessionDate === todayStr ? focusSession.completedSessionsToday : 0;
  const todayFocusMinutes = focusSession.lastSessionDate === todayStr ? focusSession.completedMinutesToday : 0;

  const ringRadius = 104;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progressPct / 100) * ringCircumference;

  const presets = focusSession.mode === 'focus' ? FOCUS_PRESETS : BREAK_PRESETS;

  const handleStart = () => {
    if (focusSession.status === 'paused') {
      resumeFocusSession();
      return;
    }
    const mins = Math.max(1, Math.round(focusSession.durationSeconds / 60));
    startFocusSession({
      minutes: mins,
      mode: focusSession.mode,
      label: draftLabel,
      linkedTaskId: selectedTaskId || undefined,
      linkedAreaId: selectedAreaId || undefined,
    });
  };

  const handleSelectMode = (mode: FocusModeType, mins: number) => {
    resetFocusSession(mins, mode);
    if (mode === 'focus' && (!draftLabel || draftLabel === 'Short Break' || draftLabel === 'Long Break')) {
      setDraftLabel('Deep Work');
    } else if (mode === 'short_break') {
      setDraftLabel('Short Break');
    } else if (mode === 'long_break') {
      setDraftLabel('Long Break');
    }
  };

  const handleApplyCustomMinutes = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customMinutes, 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 240) {
      toast.error('Enter a duration between 1 and 240 minutes.');
      return;
    }
    resetFocusSession(parsed, focusSession.mode);
    setCustomMinutes('');
  };

  const handleCompleteEarly = () => {
    const elapsed = Math.max(60, focusSession.durationSeconds - liveRemaining);
    completeFocusSession({
      markTaskComplete: markTaskOnFinish && Boolean(focusSession.linkedTaskId || selectedTaskId),
      elapsedSeconds: elapsed,
    });
    toast.success(
      focusSession.mode === 'focus'
        ? `Logged ${Math.max(1, Math.round(elapsed / 60))}m focus session`
        : 'Break finished'
    );
  };

  const handleTaskPick = (taskId: string) => {
    setSelectedTaskId(taskId);
    const t = tasks.find((item) => item.id === taskId);
    if (t) {
      setDraftLabel(t.title);
      if (t.areaId) setSelectedAreaId(t.areaId);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Focus Studio
          </h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-0.5">
            Deliberate time blocks that automatically log to your Life Heatmap and reviews.
          </p>
        </div>

        <NumberFlowGroup>
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark text-xs shadow-subtle">
              <Timer className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300" />
              <span className="tabular-nums font-medium text-primary-text dark:text-primary-text-dark">
                <NumberFlow value={todayFocusSessions} />
              </span>
              <span className="text-primary-secondary dark:text-primary-secondary-dark">
                {todayFocusSessions === 1 ? 'session' : 'sessions'}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark text-xs shadow-subtle">
              <Sparkles className="w-3.5 h-3.5 text-sage-600 dark:text-sage-300" />
              <span className="tabular-nums font-medium text-primary-text dark:text-primary-text-dark">
                <NumberFlow value={todayFocusMinutes} suffix="m" />
              </span>
              <span className="text-primary-secondary dark:text-primary-secondary-dark">today</span>
            </div>
          </div>
        </NumberFlowGroup>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Timer Card */}
        <div className="lg:col-span-7 mosaic-card p-6 space-y-6 flex flex-col items-center">
          {/* Mode Switcher */}
          <div className="flex items-center p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border/60 dark:border-warm-border-dark">
            {MODE_OPTIONS.map((opt) => {
              const isActive = focusSession.mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={focusSession.status === 'running'}
                  onClick={() => handleSelectMode(opt.id, opt.defaultMins)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium transition-quiet disabled:opacity-60 ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="focus-mode-pill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-sage-500 shadow-subtle"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {opt.id !== 'focus' && <Coffee className="w-3 h-3" />}
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Progress Ring */}
          <div className="relative w-60 h-60 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
              <circle
                cx="120"
                cy="120"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-warm-subtle dark:text-warm-subtle-dark"
              />
              <circle
                cx="120"
                cy="120"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="text-sage-500 dark:text-sage-400 transition-[stroke-dashoffset] duration-300"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span className="text-[11px] uppercase tracking-wider text-primary-secondary dark:text-primary-secondary-dark font-medium">
                {focusSession.status === 'running'
                  ? 'In Progress'
                  : focusSession.status === 'paused'
                    ? 'Paused'
                    : 'Ready'}
              </span>
              <div
                data-testid="focus-countdown"
                className="font-mono text-5xl font-semibold tracking-tight text-primary-text dark:text-primary-text-dark tabular-nums mt-1"
              >
                {formatCountdown(liveRemaining)}
              </div>
              <span className="text-xs text-sage-600 dark:text-sage-300 font-medium truncate max-w-[170px] mt-1.5">
                {focusSession.status === 'idle' ? draftLabel : focusSession.label}
              </span>
            </div>
          </div>

          {/* Preset Duration Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {presets.map((mins) => {
              const isSelected = Math.round(focusSession.durationSeconds / 60) === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  disabled={focusSession.status === 'running'}
                  onClick={() => resetFocusSession(mins, focusSession.mode)}
                  className={`px-3 py-1 rounded-lg text-xs tabular-nums border transition-quiet disabled:opacity-50 ${
                    isSelected
                      ? 'bg-sage-500/15 border-sage-500/40 text-sage-700 dark:text-sage-300 font-semibold'
                      : 'bg-warm-subtle/50 dark:bg-warm-subtle-dark border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white'
                  }`}
                >
                  {mins}m
                </button>
              );
            })}

            <form onSubmit={handleApplyCustomMinutes} className="flex items-center gap-1">
              <input
                type="number"
                min={1}
                max={240}
                disabled={focusSession.status === 'running'}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                placeholder="Custom"
                aria-label="Custom minutes"
                className="w-20 px-2.5 py-1 rounded-lg bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-xs tabular-nums text-primary-text dark:text-primary-text-dark"
              />
            </form>
          </div>

          {/* Transport Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {focusSession.status === 'running' ? (
              <button
                type="button"
                onClick={pauseFocusSession}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-subtle transition-quiet active:scale-[0.98]"
              >
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStart}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold shadow-subtle transition-quiet active:scale-[0.98]"
              >
                <Play className="w-4 h-4" />
                <span>{focusSession.status === 'paused' ? 'Resume' : 'Start Session'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => resetFocusSession()}
              aria-label="Reset timer"
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {(focusSession.status === 'running' || focusSession.status === 'paused') && (
              <button
                type="button"
                onClick={handleCompleteEarly}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sage-500/15 border border-sage-500/30 text-sage-700 dark:text-sage-300 text-xs font-semibold hover:bg-sage-500/20 transition-quiet"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Finish &amp; Log</span>
              </button>
            )}
          </div>
        </div>

        {/* Session Context & History */}
        <div className="lg:col-span-5 space-y-5">
          <div className="mosaic-card p-5 space-y-4">
            <h2 className="font-serif text-base font-medium text-primary-text dark:text-primary-text-dark">
              Session Intention
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  What are you focusing on?
                </label>
                <input
                  type="text"
                  value={draftLabel}
                  disabled={focusSession.status === 'running'}
                  onChange={(e) => setDraftLabel(e.target.value)}
                  placeholder="e.g. Ship v1.1 release notes"
                  className="w-full rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Link to Task (optional)
                </label>
                <select
                  value={selectedTaskId}
                  disabled={focusSession.status === 'running'}
                  onChange={(e) => handleTaskPick(e.target.value)}
                  aria-label="Link focus session to task"
                  className="w-full rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                >
                  <option value="">No linked task</option>
                  {activeTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Life Area
                </label>
                <select
                  value={selectedAreaId}
                  disabled={focusSession.status === 'running'}
                  onChange={(e) => setSelectedAreaId(e.target.value)}
                  aria-label="Link focus session to area"
                  className="w-full rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                >
                  <option value="">General Workspace</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedTaskId && (
                <label className="flex items-center gap-2 pt-1 text-xs text-primary-secondary dark:text-primary-secondary-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markTaskOnFinish}
                    onChange={(e) => setMarkTaskOnFinish(e.target.checked)}
                    className="rounded accent-sage-500"
                  />
                  <CheckSquare className="w-3.5 h-3.5 text-sage-500" />
                  <span>Mark linked task complete when finished</span>
                </label>
              )}
            </div>
          </div>

          {/* Recent Focus Sessions */}
          <div className="mosaic-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-medium text-primary-text dark:text-primary-text-dark">
                Logged Focus Sessions
              </h2>
              <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                {focusActivities.length} recent
              </span>
            </div>

            {focusActivities.length === 0 ? (
              <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark py-4 text-center border border-dashed border-warm-border dark:border-warm-border-dark rounded-xl">
                Complete a session to log focus time to your Life Heatmap.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {focusActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                        {act.title.replace(/^Focus:\s*/, '')}
                      </div>
                      <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                        {format(new Date(act.timestamp), 'MMM d, h:mm a')} • {act.durationMinutes}m
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteActivity(act.id)}
                      aria-label={`Delete focus session ${act.title}`}
                      className="p-1 text-primary-secondary hover:text-rose-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-quiet"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
