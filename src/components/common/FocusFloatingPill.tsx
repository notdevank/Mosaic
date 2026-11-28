import React, { useEffect, useState } from 'react';
import { Play, Pause, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store/useStore';
import { formatCountdown } from '../views/FocusView';

/**
 * Global Focus Timer watcher & compact header pill.
 * Keeps countdown accurate across view switches and auto-completes when timer reaches zero.
 */
export const FocusHeaderPill: React.FC = () => {
  const {
    focusSession,
    currentView,
    setCurrentView,
    pauseFocusSession,
    resumeFocusSession,
    completeFocusSession,
  } = useStore();

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (focusSession.status !== 'running') return;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      if (focusSession.endTimestampMs && current >= focusSession.endTimestampMs) {
        completeFocusSession();
        toast.success(
          focusSession.mode === 'focus'
            ? `Focus session "${focusSession.label}" complete and logged!`
            : 'Break finished — ready for your next focus block.'
        );
      }
    };

    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [focusSession.status, focusSession.endTimestampMs, focusSession.mode, focusSession.label, completeFocusSession]);

  if (focusSession.status === 'idle') {
    return null;
  }

  const remaining =
    focusSession.status === 'running' && focusSession.endTimestampMs
      ? Math.max(0, Math.ceil((focusSession.endTimestampMs - nowMs) / 1000))
      : focusSession.remainingSeconds;

  return (
    <div className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-sage-500/15 border border-sage-500/30 text-xs">
      <button
        type="button"
        onClick={() => setCurrentView('focus')}
        className="flex items-center gap-1.5 text-sage-700 dark:text-sage-300 font-medium hover:underline"
        title={`Open Focus Studio (${focusSession.label})`}
      >
        <Timer className={`w-3.5 h-3.5 ${focusSession.status === 'running' ? 'animate-pulse' : ''}`} />
        <span className="font-mono tabular-nums font-semibold">{formatCountdown(remaining)}</span>
        {currentView !== 'focus' && (
          <span className="hidden lg:inline truncate max-w-[110px] text-[11px] opacity-85">
            • {focusSession.label}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => (focusSession.status === 'running' ? pauseFocusSession() : resumeFocusSession())}
        aria-label={focusSession.status === 'running' ? 'Pause focus timer' : 'Resume focus timer'}
        className="p-1 rounded-md hover:bg-sage-500/20 text-sage-700 dark:text-sage-300 transition-quiet"
      >
        {focusSession.status === 'running' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
      </button>
    </div>
  );
};
