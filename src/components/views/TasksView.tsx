import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckSquare, Trash2, ChevronDown, Repeat, Search, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store/useStore';
import { TaskStatus, Priority, RecurrenceType } from '../../types';
import { getTodayStr } from '../../utils/dateUtils';

const PRIORITY_STYLES: Record<Priority, string> = {
  high: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
  medium: 'bg-sage-500/10 text-sage-700 dark:text-sage-300 border-sage-500/30',
  low: 'bg-warm-subtle dark:bg-warm-subtle-dark text-primary-secondary dark:text-primary-secondary-dark border-warm-border dark:border-warm-border-dark',
};

const RECURRENCE_OPTIONS: { value: RecurrenceType; label: string }[] = [
  { value: 'none', label: 'No repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const STATUS_TABS: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const TasksView: React.FC = () => {
  const {
    tasks,
    areas,
    projects,
    addTask,
    toggleTaskStatus,
    deleteTask,
    updateTask,
    startFocusSession,
    setCurrentView,
  } = useStore();
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [filterAreaId, setFilterAreaId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const todayStr = getTodayStr();

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newAreaId, setNewAreaId] = useState('');
  const [newProjectId, setNewProjectId] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newRecurrence, setNewRecurrence] = useState<RecurrenceType>('none');
  const [newDueDate, setNewDueDate] = useState(getTodayStr());

  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addTask({
      title: newTitle.trim(),
      status: 'todo',
      priority: newPriority,
      subtasks: [],
      areaId: newAreaId || undefined,
      projectId: newProjectId || undefined,
      recurrence: newRecurrence !== 'none' ? { type: newRecurrence } : undefined,
      dueDate: newDueDate || getTodayStr(),
    });

    toast.success(`Task "${newTitle.trim()}" added`);
    setNewTitle('');
    setNewPriority('medium');
    setNewRecurrence('none');
    setNewProjectId('');
    setNewDueDate(getTodayStr());
  };

  const handleAddSubtask = (taskId: string) => {
    const draft = (subtaskDrafts[taskId] || '').trim();
    if (!draft) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newSub = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: draft,
      completed: false,
    };

    updateTask(taskId, {
      subtasks: [...task.subtasks, newSub],
    });
    setSubtaskDrafts((prev) => ({ ...prev, [taskId]: '' }));
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updated = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    updateTask(taskId, { subtasks: updated });
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    updateTask(taskId, {
      subtasks: task.subtasks.filter((s) => s.id !== subtaskId),
    });
  };

  const filtered = tasks.filter((t) => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterAreaId !== 'all' && t.areaId !== filterAreaId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${t.title} ${t.description || ''} ${t.notes || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header & Area Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Tasks
          </h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-0.5">
            Capture, prioritize, and break down your next actions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-primary-secondary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tasks..."
              aria-label="Filter tasks by keyword"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark text-xs text-primary-text dark:text-primary-text-dark"
            />
          </div>
          <select
            value={filterAreaId}
            onChange={(e) => setFilterAreaId(e.target.value)}
            aria-label="Filter tasks by area"
            className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark font-medium"
          >
            <option value="all">All Areas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Status Filter Segmented Bar */}
      <div className="inline-flex items-center gap-1 bg-warm-subtle dark:bg-warm-subtle-dark p-1 rounded-xl overflow-x-auto max-w-full">
        {STATUS_TABS.map((tab) => {
          const isActive = filterStatus === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilterStatus(tab.value)}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-quiet active:scale-[0.98] ${
                isActive
                  ? 'text-white'
                  : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="tasks-status-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                  className="absolute inset-0 bg-sage-500 rounded-lg shadow-subtle"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inline Quick Add Form */}
      <form onSubmit={handleAddTask} className="mosaic-card flex flex-col gap-3 p-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            placeholder="Add a task..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="flex-1 bg-transparent text-xs text-primary-text dark:text-primary-text-dark placeholder:text-primary-secondary dark:placeholder:text-primary-secondary-dark"
          />

          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98] shrink-0"
          >
            Add Task
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-warm-border/50 dark:border-warm-border-dark/60">
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as Priority)}
            aria-label="New task priority"
            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1 text-[11px] text-primary-text dark:text-primary-text-dark"
          >
            <option value="low">Priority: Low</option>
            <option value="medium">Priority: Medium</option>
            <option value="high">Priority: High</option>
          </select>

          <select
            value={newAreaId}
            onChange={(e) => setNewAreaId(e.target.value)}
            aria-label="New task area"
            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark"
          >
            <option value="">Area...</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            value={newProjectId}
            onChange={(e) => setNewProjectId(e.target.value)}
            aria-label="New task project"
            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark"
          >
            <option value="">Project...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={newRecurrence}
            onChange={(e) => setNewRecurrence(e.target.value as RecurrenceType)}
            aria-label="New task recurrence"
            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark"
          >
            {RECURRENCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            aria-label="New task due date"
            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2 py-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark tabular-nums"
          />
        </div>
      </form>

      {/* Compact Task Rows */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark border border-dashed border-warm-border dark:border-warm-border-dark rounded-xl">
          No tasks found matching your filter criteria.
        </div>
      ) : (
        <div className="divide-y divide-warm-border dark:divide-warm-border-dark border border-warm-border dark:border-warm-border-dark rounded-xl bg-warm-card dark:bg-warm-card-dark overflow-hidden">
          {filtered.map((task) => {
            const isDone = task.status === 'completed';
            const isExpanded = expandedTaskId === task.id;
            const area = areas.find((a) => a.id === task.areaId);
            const recurrenceType: RecurrenceType = task.recurrence?.type || 'none';
            const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

            return (
              <div key={task.id} className="group transition-quiet">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-warm-subtle/60 dark:hover:bg-warm-subtle-dark/60 transition-quiet">
                  {/* Left: Checkbox + Title */}
                  <div className="flex items-center gap-3 flex-1 min-w-[180px]">
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(task.id)}
                      aria-label={
                        isDone
                          ? `Mark ${task.title} as incomplete`
                          : `Mark ${task.title} as complete`
                      }
                      aria-pressed={isDone}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-quiet active:scale-90 shrink-0 ${
                        isDone
                          ? 'bg-sage-500 border-sage-500 text-white'
                          : 'border-warm-border dark:border-warm-border-dark hover:border-sage-500'
                      }`}
                    >
                      {isDone && <CheckSquare className="w-3 h-3" />}
                    </button>
                    <span
                      className={`text-xs truncate ${
                        isDone
                          ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                          : 'text-primary-text dark:text-primary-text-dark font-medium'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>

                  {/* Right: Metadata & Controls */}
                  <div className="flex items-center flex-wrap gap-2 shrink-0 text-xs text-primary-secondary dark:text-primary-secondary-dark">
                    {task.dueDate && task.dueDate < todayStr && !isDone && task.status !== 'cancelled' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">
                        Overdue
                      </span>
                    )}

                    {/* Inline Status Selector */}
                    <select
                      value={task.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as TaskStatus;
                        if (nextStatus === 'completed' || (task.status === 'completed' && nextStatus === 'todo')) {
                          toggleTaskStatus(task.id);
                        } else {
                          updateTask(task.id, { status: nextStatus });
                        }
                      }}
                      aria-label={`Status for ${task.title}`}
                      className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark rounded-md px-2 py-0.5 text-[10px] text-primary-secondary dark:text-primary-secondary-dark"
                    >
                      <option value="todo">Todo</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Done</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    {/* Inline Priority Badge/Selector */}
                    <select
                      value={task.priority}
                      onChange={(e) =>
                        updateTask(task.id, { priority: e.target.value as Priority })
                      }
                      aria-label={`Priority for ${task.title}`}
                      className={`border rounded-md px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${PRIORITY_STYLES[task.priority]}`}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>

                    {area && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] bg-warm-subtle dark:bg-warm-subtle-dark text-primary-secondary dark:text-primary-secondary-dark border border-warm-border/50 dark:border-warm-border-dark">
                        {area.name}
                      </span>
                    )}

                    {/* Inline Project Selector */}
                    <select
                      value={task.projectId || ''}
                      onChange={(e) =>
                        updateTask(task.id, { projectId: e.target.value || undefined })
                      }
                      aria-label={`Project for ${task.title}`}
                      className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark rounded-md px-2 py-0.5 text-[10px] text-primary-secondary dark:text-primary-secondary-dark max-w-[130px]"
                      title="Link to project"
                    >
                      <option value="">No project</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>

                    {/* Inline Recurrence Selector */}
                    <div className="inline-flex items-center gap-1">
                      {recurrenceType !== 'none' && (
                        <Repeat className="w-3 h-3 text-sage-500 shrink-0" />
                      )}
                      <select
                        value={recurrenceType}
                        onChange={(e) => {
                          const nextType = e.target.value as RecurrenceType;
                          updateTask(task.id, {
                            recurrence: nextType === 'none' ? undefined : { type: nextType },
                          });
                        }}
                        aria-label={`Recurrence for ${task.title}`}
                        className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark rounded-md px-2 py-0.5 text-[10px] text-primary-secondary dark:text-primary-secondary-dark"
                        title="Task recurrence"
                      >
                        {RECURRENCE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="date"
                      value={task.dueDate || ''}
                      onChange={(e) =>
                        updateTask(task.id, { dueDate: e.target.value || undefined })
                      }
                      aria-label={`Due date for ${task.title}`}
                      className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark rounded-md px-2 py-0.5 text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark"
                      title="Set or change due date"
                    />

                    <button
                      type="button"
                      onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                      aria-label={`Toggle subtasks for ${task.title}`}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 p-1 rounded-lg hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                      title="Subtasks"
                    >
                      {task.subtasks.length > 0 && (
                        <span className="text-[10px] tabular-nums">
                          {completedSubtasks}/{task.subtasks.length}
                        </span>
                      )}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {!isDone && task.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          startFocusSession({
                            linkedTaskId: task.id,
                            linkedAreaId: task.areaId,
                            label: task.title,
                          });
                          setCurrentView('focus');
                          toast.success(`Focus started: "${task.title}"`);
                        }}
                        aria-label={`Start focus timer for ${task.title}`}
                        title="Start 25m Focus session"
                        className="p-1 rounded-lg hover:text-sage-600 dark:hover:text-sage-300 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet"
                      >
                        <Timer className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        deleteTask(task.id);
                        toast.success(`Deleted "${task.title}"`);
                      }}
                      aria-label={`Delete task ${task.title}`}
                      className="p-1 rounded-lg hover:text-red-500 dark:hover:text-red-400 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtasks Accordion */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-10 py-3 bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border-t border-warm-border dark:border-warm-border-dark space-y-2">
                        {task.subtasks.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                              <input
                                type="checkbox"
                                checked={sub.completed}
                                onChange={() => handleToggleSubtask(task.id, sub.id)}
                                className="rounded border-warm-border dark:border-warm-border-dark text-sage-500 focus:ring-sage-500"
                              />
                              <span
                                className={`truncate ${
                                  sub.completed
                                    ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                                    : 'text-primary-text dark:text-primary-text-dark'
                                }`}
                              >
                                {sub.title}
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteSubtask(task.id, sub.id)}
                              className="p-1 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 dark:hover:text-red-400 transition-quiet"
                              title="Delete subtask"
                              aria-label={`Delete subtask ${sub.title}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Add subtask..."
                            value={subtaskDrafts[task.id] || ''}
                            onChange={(e) =>
                              setSubtaskDrafts((prev) => ({
                                ...prev,
                                [task.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddSubtask(task.id);
                              }
                            }}
                            className="bg-transparent border-b border-warm-border dark:border-warm-border-dark text-xs text-primary-text dark:text-primary-text-dark placeholder:text-primary-secondary dark:placeholder:text-primary-secondary-dark py-1 flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSubtask(task.id)}
                            className="px-2.5 py-0.5 rounded-md bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark text-[10px] text-primary-secondary dark:text-primary-secondary-dark hover:text-sage-600 dark:hover:text-sage-300 transition-quiet active:scale-95"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
