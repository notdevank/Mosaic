import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, MapPin } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { format, addMonths, subMonths, startOfWeek, addDays, parseISO } from 'date-fns';
import { getDaysInMonth, getTodayStr } from '../../utils/dateUtils';

export const CalendarView: React.FC = () => {
  const {
    events,
    tasks,
    exams,
    goals,
    addEvent,
    deleteEvent,
    toggleTaskStatus,
    updateGoal,
  } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDay, setSelectedDay] = useState(getTodayStr());

  // Event modal state
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('09:00');
  const [newEventLocation, setNewEventLocation] = useState('');

  const todayStr = getTodayStr();

  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(addDays(currentDate, -7));
    } else {
      const prev = addDays(parseISO(selectedDay), -1);
      setCurrentDate(prev);
      setSelectedDay(format(prev, 'yyyy-MM-dd'));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(addDays(currentDate, 7));
    } else {
      const next = addDays(parseISO(selectedDay), 1);
      setCurrentDate(next);
      setSelectedDay(format(next, 'yyyy-MM-dd'));
    }
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDay(todayStr);
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const startOfCurrentWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfCurrentWeek, i));

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    addEvent({
      title: newEventTitle.trim(),
      startDate: selectedDay,
      startTime: newEventTime,
      location: newEventLocation.trim() || undefined,
      isAllDay: false,
      color: '#68735C',
    });

    setNewEventTitle('');
    setNewEventLocation('');
    setIsAddEventOpen(false);
  };

  // Items for selected day
  const dayEvents = events.filter((e) => e.startDate === selectedDay);
  const dayExams = exams.filter((ex) => ex.date === selectedDay);
  const dayTasks = tasks.filter((t) => t.dueDate === selectedDay || (!t.dueDate && selectedDay === todayStr));
  const dayGoals = goals.filter((g) => g.targetDate === selectedDay || (!g.targetDate && selectedDay === todayStr));

  // Time slots for Day View (00:00 to 23:00 full 24-hour day)
  const hoursList = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="space-y-6 py-6 animate-in fade-in duration-200">
      {/* Calendar Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            {viewMode === 'day'
              ? format(parseISO(selectedDay), 'EEEE, MMMM d, yyyy')
              : format(currentDate, 'MMMM yyyy')}
          </h1>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* View Mode Switcher */}
          <div className="flex items-center p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border/50 dark:border-warm-border-dark/50">
            {(['month', 'week', 'day'] as const).map((m) => {
              const isActive = viewMode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`relative px-3 py-1 text-xs font-medium rounded-lg capitalize transition-quiet ${
                    isActive
                      ? 'text-sage-600 dark:text-sage-300 font-semibold'
                      : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="calendar-view-pill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-warm-card dark:bg-warm-card-dark shadow-subtle"
                    />
                  )}
                  <span className="relative z-10">{m}</span>
                </button>
              );
            })}
          </div>

          {/* Nav buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2.5 py-1 text-xs border border-warm-border dark:border-warm-border-dark rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark transition-quiet"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main View Panel */}
        <div className="lg:col-span-2">
          {/* 1. MONTH VIEW */}
          {viewMode === 'month' && (
            <div className="mosaic-card p-4">
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-2">
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
                <div>Sun</div>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {daysInMonth.map((day) => {
                  const dateKey = format(day, 'yyyy-MM-dd');
                  const isSelected = selectedDay === dateKey;
                  const isTodayDate = todayStr === dateKey;
                  const dEvents = events.filter((e) => e.startDate === dateKey);
                  const dExams = exams.filter((ex) => ex.date === dateKey);
                  const dTasks = tasks.filter((t) => t.dueDate === dateKey || (!t.dueDate && dateKey === todayStr));
                  const dGoals = goals.filter((g) => g.targetDate === dateKey || (!g.targetDate && dateKey === todayStr));

                  const combinedItems = [
                    ...dExams.map((ex) => ({
                      id: ex.id,
                      title: ex.title,
                      icon: '📚',
                      done: false,
                      bg: 'bg-sage-500/20 text-sage-700 dark:text-sage-300 font-bold',
                    })),
                    ...dGoals.map((g) => ({
                      id: g.id,
                      title: g.title,
                      icon: '🎯',
                      done: g.status === 'completed',
                      bg:
                        g.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-700/50 dark:text-emerald-300/50 line-through'
                          : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-medium',
                    })),
                    ...dEvents.map((ev) => ({
                      id: ev.id,
                      title: ev.title,
                      icon: '📅',
                      done: false,
                      bg: 'bg-warm-subtle dark:bg-warm-subtle-dark text-primary-text dark:text-primary-text-dark border border-warm-border/40 dark:border-warm-border-dark/60',
                    })),
                    ...dTasks.map((t) => ({
                      id: t.id,
                      title: t.title,
                      icon: t.status === 'completed' ? '✅' : '✓',
                      done: t.status === 'completed',
                      bg:
                        t.status === 'completed'
                          ? 'bg-amber-500/10 text-amber-900/50 dark:text-amber-200/50 line-through'
                          : 'bg-amber-500/15 dark:bg-amber-500/25 text-amber-900 dark:text-amber-200 font-medium border border-amber-500/30',
                    })),
                  ];

                  return (
                    <button
                      key={dateKey}
                      onClick={() => setSelectedDay(dateKey)}
                      className={`min-h-[105px] p-2 rounded-xl border text-left flex flex-col justify-between transition-quiet ${
                        isSelected
                          ? 'border-sage-500 bg-sage-500/10 dark:bg-sage-500/20 shadow-subtle'
                          : isTodayDate
                            ? 'border-sage-400/50 bg-warm-subtle dark:bg-warm-subtle-dark'
                            : 'border-warm-border dark:border-warm-border-dark hover:border-sage-300'
                      }`}
                    >
                      <div className="w-full">
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-xs tabular-nums font-medium ${
                              isTodayDate
                                ? 'text-sage-600 dark:text-sage-300 font-bold'
                                : 'text-primary-text dark:text-primary-text-dark'
                            }`}
                          >
                            {format(day, 'd')}
                          </span>
                          {combinedItems.length > 0 && (
                            <span className="text-[9px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark px-1 rounded bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/40 dark:border-warm-border-dark/60">
                              {combinedItems.length}
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 overflow-hidden text-[10px]">
                          {combinedItems.slice(0, 3).map((item) => (
                            <div key={item.id} className={`px-1.5 py-0.5 rounded truncate ${item.bg}`}>
                              {item.icon} {item.title}
                            </div>
                          ))}
                          {combinedItems.length > 3 && (
                            <div className="text-[9px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark text-right pr-0.5">
                              +{combinedItems.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. WEEK VIEW */}
          {viewMode === 'week' && (
            <div className="mosaic-card p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-2">
                <span className="text-xs tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                  Week of {format(weekDays[0], 'MMM d')} – {format(weekDays[6], 'MMM d, yyyy')}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => {
                  const dateKey = format(day, 'yyyy-MM-dd');
                  const isSelected = selectedDay === dateKey;
                  const isTodayDate = todayStr === dateKey;
                  const dEvents = events.filter((e) => e.startDate === dateKey);
                  const dExams = exams.filter((ex) => ex.date === dateKey);
                  const dTasks = tasks.filter((t) => t.dueDate === dateKey || (!t.dueDate && dateKey === todayStr));
                  const dGoals = goals.filter((g) => g.targetDate === dateKey || (!g.targetDate && dateKey === todayStr));

                  return (
                    <div
                      key={dateKey}
                      onClick={() => setSelectedDay(dateKey)}
                      className={`min-h-[280px] p-2.5 rounded-xl border flex flex-col justify-between cursor-pointer transition-quiet ${
                        isSelected
                          ? 'border-sage-500 bg-sage-500/10 dark:bg-sage-500/20 shadow-subtle'
                          : isTodayDate
                            ? 'border-sage-400/50 bg-warm-subtle dark:bg-warm-subtle-dark'
                            : 'border-warm-border dark:border-warm-border-dark hover:border-sage-400/60'
                      }`}
                    >
                      <div>
                        <div className="text-center pb-2 border-b border-warm-border/50 dark:border-warm-border-dark/50">
                          <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">
                            {format(day, 'EEE')}
                          </div>
                          <div
                            className={`text-sm tabular-nums font-bold ${
                              isTodayDate
                                ? 'text-sage-600 dark:text-sage-300'
                                : 'text-primary-text dark:text-primary-text-dark'
                            }`}
                          >
                            {format(day, 'd')}
                          </div>
                        </div>

                        <div className="space-y-1.5 mt-2 overflow-y-auto max-h-48 text-[10px]">
                          {dExams.map((ex) => (
                            <div
                              key={ex.id}
                              className="p-1 rounded bg-sage-500/20 text-sage-700 dark:text-sage-300 font-bold truncate"
                            >
                              📚 {ex.title}
                            </div>
                          ))}
                          {dGoals.map((g) => (
                            <div
                              key={g.id}
                              className={`p-1 rounded truncate ${
                                g.status === 'completed'
                                  ? 'bg-emerald-500/10 text-emerald-700/50 dark:text-emerald-300/50 line-through'
                                  : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-medium'
                              }`}
                            >
                              {g.status === 'completed' ? '✅' : '🎯'} {g.title}
                            </div>
                          ))}
                          {dEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="p-1 rounded bg-warm-subtle dark:bg-warm-subtle-dark text-primary-text dark:text-primary-text-dark truncate"
                            >
                              📅 {ev.title}
                            </div>
                          ))}
                          {dTasks.map((t) => (
                            <div
                              key={t.id}
                              className={`p-1 rounded truncate ${
                                t.status === 'completed'
                                  ? 'bg-amber-500/10 text-amber-900/50 dark:text-amber-200/50 line-through'
                                  : 'bg-warm-subtle/60 dark:bg-warm-subtle-dark/60 text-primary-secondary dark:text-primary-secondary-dark'
                              }`}
                            >
                              {t.status === 'completed' ? '✅' : '✓'} {t.title}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="text-[9px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark text-center pt-2">
                        {dEvents.length + dExams.length + dTasks.length + dGoals.length} items
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. DAY VIEW */}
          {viewMode === 'day' && (
            <div className="mosaic-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-3">
                <div>
                  <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
                    Schedule for {format(parseISO(selectedDay), 'EEEE, MMMM d')}
                  </h3>
                </div>
                <button
                  onClick={() => setIsAddEventOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Event</span>
                </button>
              </div>

              {dayGoals.length > 0 && (
                <div className="bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-3 space-y-2">
                  <div className="text-xs tabular-nums text-emerald-700 dark:text-emerald-300 font-medium">
                    Goals Target Today ({dayGoals.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dayGoals.map((g) => (
                      <div
                        key={g.id}
                        className={`px-2.5 py-1 rounded-lg bg-warm-card dark:bg-warm-card-dark border text-xs flex items-center gap-2 ${
                          g.status === 'completed'
                            ? 'border-emerald-500/15 opacity-60'
                            : 'border-emerald-500/30'
                        }`}
                      >
                        <button
                          onClick={() =>
                            updateGoal(g.id, {
                              status: g.status === 'completed' ? 'active' : 'completed',
                              progress: g.status === 'completed' ? g.progress : 100,
                            })
                          }
                          className="hover:scale-110 transition-transform"
                          title="Toggle completion"
                        >
                          {g.status === 'completed' ? '✅' : '🎯'}
                        </button>
                        <span
                          className={`font-medium ${
                            g.status === 'completed'
                              ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                              : 'text-primary-text dark:text-primary-text-dark'
                          }`}
                        >
                          {g.title}
                        </span>
                        <span className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark capitalize">
                          ({g.tier})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {dayTasks.length > 0 && (
                <div className="bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark rounded-xl p-3 space-y-2">
                  <div className="text-xs tabular-nums text-primary-secondary dark:text-primary-secondary-dark font-medium">
                    Tasks Due Today ({dayTasks.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dayTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`px-2.5 py-1 rounded-lg bg-warm-card dark:bg-warm-card-dark border text-xs flex items-center gap-2 ${
                          t.status === 'completed'
                            ? 'border-warm-border/30 dark:border-warm-border-dark/30 opacity-60'
                            : 'border-warm-border dark:border-warm-border-dark'
                        }`}
                      >
                        <button
                          onClick={() => toggleTaskStatus(t.id)}
                          className="hover:scale-110 transition-transform"
                          title="Toggle completion"
                        >
                          {t.status === 'completed' ? (
                            '✅'
                          ) : (
                            <span className="text-amber-500 font-bold">○</span>
                          )}
                        </button>
                        <span
                          className={
                            t.status === 'completed'
                              ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                              : 'text-primary-text dark:text-primary-text-dark'
                          }
                        >
                          {t.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="divide-y divide-warm-border/60 dark:divide-warm-border-dark/60 max-h-[480px] overflow-y-auto pr-1">
                {hoursList.map((hour) => {
                  const hourLabel = `${hour.toString().padStart(2, '0')}:00`;
                  const hourEvents = dayEvents.filter(
                    (ev) => ev.startTime && ev.startTime.startsWith(hour.toString().padStart(2, '0'))
                  );
                  const hourExams = dayExams.filter(
                    (ex) => ex.time && ex.time.startsWith(hour.toString().padStart(2, '0'))
                  );

                  return (
                    <div key={hour} className="py-3 grid grid-cols-12 gap-3 items-start group">
                      <div className="col-span-2 text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark font-medium">
                        {hourLabel}
                      </div>
                      <div className="col-span-10 space-y-1.5">
                        {hourExams.map((ex) => (
                          <div
                            key={ex.id}
                            className="p-2.5 rounded-xl bg-sage-500/15 border border-sage-500/30 text-xs flex items-center justify-between"
                          >
                            <div>
                              <span className="font-bold text-sage-700 dark:text-sage-300">
                                📚 Exam: {ex.title}
                              </span>
                              {ex.location && (
                                <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">
                                  {ex.location}
                                </div>
                              )}
                            </div>
                            <span className="text-[10px] tabular-nums text-sage-600 dark:text-sage-300">
                              {ex.time}
                            </span>
                          </div>
                        ))}
                        {hourEvents.map((ev) => (
                          <div
                            key={ev.id}
                            className="p-2.5 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-xs flex items-center justify-between group/evt"
                          >
                            <div>
                              <span className="font-medium text-primary-text dark:text-primary-text-dark">
                                📅 {ev.title}
                              </span>
                              {ev.location && (
                                <div className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">
                                  {ev.location}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                                {ev.startTime}
                              </span>
                              <button
                                onClick={() => deleteEvent(ev.id)}
                                className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 opacity-0 group-hover/evt:opacity-100 transition-quiet"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                        {hourEvents.length === 0 && hourExams.length === 0 && (
                          <div className="h-4 border-b border-dashed border-warm-border/30 dark:border-warm-border-dark/30 text-[10px] text-primary-secondary dark:text-primary-secondary-dark opacity-0 group-hover:opacity-40">
                            + Add item at {hourLabel}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Selected Day Agenda */}
        <div className="mosaic-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-3">
            <div>
              <div className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Agenda</div>
              <div className="font-serif text-lg text-primary-text dark:text-primary-text-dark font-medium">
                {format(parseISO(selectedDay), 'EEE, MMM d, yyyy')}
              </div>
            </div>
            <button
              onClick={() => setIsAddEventOpen(true)}
              className="p-2 rounded-lg bg-sage-500 text-white hover:bg-sage-600 shadow-subtle transition-quiet"
              title="Add event for this day"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {dayGoals.map((g) => (
              <div
                key={g.id}
                className={`p-3 rounded-xl border space-y-1 ${
                  g.status === 'completed'
                    ? 'bg-emerald-500/5 border-emerald-500/15 opacity-70'
                    : 'bg-emerald-500/10 border-emerald-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-300 font-semibold">
                    {g.status === 'completed' ? '✅' : '🎯'} Goal ({g.tier})
                  </span>
                  <button
                    onClick={() =>
                      updateGoal(g.id, {
                        status: g.status === 'completed' ? 'active' : 'completed',
                        progress: g.status === 'completed' ? g.progress : 100,
                      })
                    }
                    className="text-[10px] text-emerald-600 hover:text-emerald-500 dark:text-emerald-300"
                  >
                    {g.status === 'completed' ? 'Undo' : 'Complete'}
                  </button>
                </div>
                <div
                  className={`text-xs font-medium ${
                    g.status === 'completed'
                      ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                      : 'text-primary-text dark:text-primary-text-dark'
                  }`}
                >
                  {g.title}
                </div>
              </div>
            ))}

            {dayExams.map((ex) => (
              <div
                key={ex.id}
                className="p-3 rounded-xl bg-sage-500/10 border border-sage-500/30 space-y-1"
              >
                <span className="text-[11px] text-sage-600 dark:text-sage-300 font-semibold">Exam</span>
                <div className="text-xs font-medium text-primary-text dark:text-primary-text-dark">
                  {ex.title}
                </div>
                {ex.time && (
                  <div className="text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                    {ex.time}
                  </div>
                )}
              </div>
            ))}

            {dayEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3 rounded-xl border border-warm-border dark:border-warm-border-dark space-y-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-primary-text dark:text-primary-text-dark">
                    {ev.title}
                  </span>
                  <button
                    onClick={() => deleteEvent(ev.id)}
                    className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 opacity-0 group-hover:opacity-100 transition-quiet"
                  >
                    Delete
                  </button>
                </div>
                <div className="flex items-center gap-3 text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                  {ev.startTime && <span>{ev.startTime}</span>}
                  {ev.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {ev.location}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {dayTasks.map((t) => (
              <div
                key={t.id}
                className={`p-2.5 rounded-lg flex items-center justify-between text-xs ${
                  t.status === 'completed'
                    ? 'bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 opacity-70'
                    : 'bg-warm-subtle dark:bg-warm-subtle-dark'
                }`}
              >
                <button
                  onClick={() => toggleTaskStatus(t.id)}
                  className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                >
                  <span>{t.status === 'completed' ? '✅' : '○'}</span>
                  <span
                    className={`font-medium ${
                      t.status === 'completed'
                        ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                        : 'text-primary-text dark:text-primary-text-dark'
                    }`}
                  >
                    {t.title}
                  </span>
                </button>
                <span className="text-[10px] text-primary-secondary dark:text-primary-secondary-dark">
                  {t.status === 'completed' ? 'Done' : 'Task'}
                </span>
              </div>
            ))}

            {dayEvents.length === 0 && dayExams.length === 0 && dayTasks.length === 0 && dayGoals.length === 0 && (
              <div className="py-8 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark">
                No events or deadlines for this day.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {isAddEventOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-bg dark:bg-warm-bg-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-md p-6 shadow-elevated">
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark mb-4">
              Add Event for {selectedDay}
            </h3>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <input
                type="text"
                autoFocus
                placeholder="Event title..."
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2.5 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Location (optional)"
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddEventOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-medium bg-sage-500 text-white rounded-xl shadow-subtle hover:bg-sage-600"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
