import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Award,
  AlertTriangle,
  Check,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { getTodayStr, formatDateDisplay, formatDayHeader } from '../../utils/dateUtils';
import { parseISO, subYears, format } from 'date-fns';

export const DailyLogView: React.FC = () => {
  const {
    dailyLogs,
    updateDailyLog,
    addWinToLog,
    removeWinFromLog,
    addProblemToLog,
    removeProblemFromLog,
    tasks,
    activities,
    workoutLogs,
  } = useStore();

  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [newWin, setNewWin] = useState('');
  const [newProblem, setNewProblem] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const todayStr = getTodayStr();
  const existingLog = dailyLogs[selectedDate];

  const log = {
    freeformNote: existingLog?.freeformNote || '',
    mood: existingLog?.mood || 7,
    energy: existingLog?.energy || 7,
    focus: existingLog?.focus || 7,
    wins: existingLog?.wins || [],
    problems: existingLog?.problems || [],
    tomorrowIntention: existingLog?.tomorrowIntention || '',
    manualTimeline: existingLog?.manualTimeline || [],
    updatedAt: existingLog?.updatedAt || new Date().toISOString(),
  };

  const triggerSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1500);
  };

  const handlePrevDay = () => {
    const cur = parseISO(selectedDate);
    const prev = new Date(cur.setDate(cur.getDate() - 1));
    setSelectedDate(format(prev, 'yyyy-MM-dd'));
  };

  const handleNextDay = () => {
    const cur = parseISO(selectedDate);
    const next = new Date(cur.setDate(cur.getDate() + 1));
    setSelectedDate(format(next, 'yyyy-MM-dd'));
  };

  const handleAddWin = () => {
    if (!newWin.trim()) return;
    addWinToLog(selectedDate, newWin.trim());
    setNewWin('');
    triggerSaved();
  };

  const handleAddProblem = () => {
    if (!newProblem.trim()) return;
    addProblemToLog(selectedDate, newProblem.trim());
    setNewProblem('');
    triggerSaved();
  };

  const dayActivities = activities.filter((a) => a.timestamp && a.timestamp.startsWith(selectedDate));
  const dayTasks = tasks.filter((t) => t.completedAt && t.completedAt.startsWith(selectedDate));
  const dayWorkouts = workoutLogs.filter((w) => w.date === selectedDate);

  const lastYearDateStr = format(subYears(parseISO(selectedDate), 1), 'yyyy-MM-dd');
  const lastYearLog = dailyLogs[lastYearDateStr];

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrevDay}
            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark transition-quiet"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <span className="tabular-nums text-xs text-primary-secondary dark:text-primary-secondary-dark block">
              {formatDayHeader(selectedDate)}
            </span>
            <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
              {selectedDate === todayStr ? "Today's Daily Log" : formatDateDisplay(selectedDate)}
            </h1>
          </div>
          <button
            onClick={handleNextDay}
            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark transition-quiet"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          {savedToast && (
            <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-in fade-in">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
          {selectedDate !== todayStr && (
            <button
              onClick={() => setSelectedDate(todayStr)}
              className="px-3 py-1 text-xs border border-warm-border dark:border-warm-border-dark rounded-lg text-sage-600 dark:text-sage-300 font-medium hover:border-sage-500 transition-quiet"
            >
              Go to Today
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Reflections, Metrics, Wins & Challenges */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between text-xs text-primary-secondary dark:text-primary-secondary-dark">
              <span className="font-medium text-primary-text dark:text-primary-text-dark">Reflections</span>
              <span className="text-[10px] opacity-60">Auto-saved</span>
            </div>
            <textarea
              value={log.freeformNote}
              onChange={(e) => {
                updateDailyLog(selectedDate, { freeformNote: e.target.value });
                triggerSaved();
              }}
              placeholder="What happened today? How did things feel? Write freely..."
              rows={7}
              className="w-full bg-transparent text-sm leading-relaxed text-primary-text dark:text-primary-text-dark placeholder-primary-secondary focus:outline-none resize-y"
            />
          </div>

          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark font-medium">
              Daily Metrics (1 – 10)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {([
                { key: 'mood', label: 'Mood', value: log.mood },
                { key: 'energy', label: 'Energy', value: log.energy },
                { key: 'focus', label: 'Focus', value: log.focus },
              ] as const).map(({ key, label, value }) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-primary-secondary dark:text-primary-secondary-dark">{label}</span>
                    <span className="font-bold text-sage-600 dark:text-sage-300 tabular-nums">{value}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={value}
                    onChange={(e) => {
                      updateDailyLog(selectedDate, { [key]: Number(e.target.value) });
                      triggerSaved();
                    }}
                    style={{ '--slider-pct': `${((value - 1) / 9) * 100}%` } as React.CSSProperties}
                    className="mosaic-slider w-full cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Wins */}
            <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-sage-600 dark:text-sage-400 font-semibold">
                <Award className="w-4 h-4 text-sage-500" />
                <span>Wins</span>
              </div>
              <div className="space-y-1.5">
                {log.wins.length === 0 ? (
                  <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark py-1">
                    No wins added yet
                  </div>
                ) : (
                  log.wins.map((w, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs p-2 rounded-xl bg-warm-subtle/60 dark:bg-warm-subtle-dark/60 text-primary-text dark:text-primary-text-dark"
                    >
                      <span className="truncate pr-2">• {w}</span>
                      <button
                        onClick={() => {
                          removeWinFromLog(selectedDate, idx);
                          triggerSaved();
                        }}
                        className="text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add a win..."
                  value={newWin}
                  onChange={(e) => setNewWin(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddWin();
                    }
                  }}
                  className="flex-1 bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
                />
                <button
                  type="button"
                  onClick={handleAddWin}
                  className="p-1.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white font-bold transition-quiet"
                  title="Add win"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Challenges / Friction */}
            <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-primary-text dark:text-primary-text-dark font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Challenges / Friction</span>
              </div>
              <div className="space-y-1.5">
                {log.problems.length === 0 ? (
                  <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark py-1">
                    No friction points added
                  </div>
                ) : (
                  log.problems.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs p-2 rounded-xl bg-warm-subtle/60 dark:bg-warm-subtle-dark/60 text-primary-text dark:text-primary-text-dark"
                    >
                      <span className="truncate pr-2">• {p}</span>
                      <button
                        onClick={() => {
                          removeProblemFromLog(selectedDate, idx);
                          triggerSaved();
                        }}
                        className="text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add friction point..."
                  value={newProblem}
                  onChange={(e) => setNewProblem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddProblem();
                    }
                  }}
                  className="flex-1 bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
                />
                <button
                  type="button"
                  onClick={handleAddProblem}
                  className="p-1.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white font-bold transition-quiet"
                  title="Add friction point"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Activity Stream & 1 Year Ago */}
        <div className="space-y-6">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between text-xs text-primary-secondary dark:text-primary-secondary-dark border-b border-warm-border dark:border-warm-border-dark pb-2">
              <span className="font-medium text-primary-text dark:text-primary-text-dark">Activity Stream</span>
              <Sparkles className="w-3.5 h-3.5 text-sage-500" />
            </div>

            <div className="space-y-2 text-xs">
              {dayWorkouts.map((w) => (
                <div
                  key={w.id}
                  className="p-2.5 rounded-xl border border-sage-500/30 bg-sage-500/5 space-y-1"
                >
                  <div className="font-medium text-sage-700 dark:text-sage-300">🏋️ Workout: {w.name}</div>
                  <div className="text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                    {w.exercises?.length || 0} exercises completed
                  </div>
                </div>
              ))}

              {dayTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-2 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/40 flex items-center gap-2"
                >
                  <span className="text-emerald-500 font-bold text-xs">✓</span>
                  <span className="text-primary-text dark:text-primary-text-dark font-medium truncate">
                    {t.title}
                  </span>
                </div>
              ))}

              {dayActivities.map((a) => (
                <div
                  key={a.id}
                  className="p-2 rounded-xl bg-warm-subtle/40 dark:bg-warm-subtle-dark/40 flex items-center justify-between"
                >
                  <span className="text-primary-text dark:text-primary-text-dark font-medium truncate">
                    {a.title}
                  </span>
                  <span className="text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                    {a.durationMinutes}m
                  </span>
                </div>
              ))}

              {dayWorkouts.length === 0 && dayTasks.length === 0 && dayActivities.length === 0 && (
                <div className="text-center py-4 text-xs text-primary-secondary dark:text-primary-secondary-dark">
                  No activity recorded on this date.
                </div>
              )}
            </div>
          </div>

          {lastYearLog && (
            <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl p-5 space-y-2 shadow-xs">
              <div className="text-xs text-sage-600 dark:text-sage-400 font-semibold">1 Year Ago Today</div>
              <p className="text-xs text-primary-text dark:text-primary-text-dark italic leading-relaxed">
                &quot;{lastYearLog.freeformNote || 'No notes recorded.'}&quot;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
