import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import {
  Plus,
  Trash2,
  Calendar,
  Pencil,
  CheckSquare,
  X,
  Check,
  FolderKanban,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store/useStore';
import { Project, ProjectStatus } from '../../types';
import { getTodayStr, formatDateDisplay } from '../../utils/dateUtils';

const PROJECT_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: 'planning', label: 'Planning' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
];

export const ProjectsView: React.FC = () => {
  const {
    projects,
    areas,
    tasks,
    addProject,
    updateProject,
    toggleMilestone,
    deleteProject,
    toggleTaskStatus,
  } = useStore();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [areaId, setAreaId] = useState('');
  const [deadline, setDeadline] = useState(getTodayStr());

  // Per-project inline milestone drafts
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({});

  // Inline project edit state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAreaId, setEditAreaId] = useState('');
  const [editDeadline, setEditDeadline] = useState('');

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addProject({
      name: name.trim(),
      description: description.trim() || undefined,
      areaId: areaId || undefined,
      deadline: deadline || undefined,
      status: 'active',
      milestones: [],
    });

    toast.success(`Project "${name.trim()}" created`);
    setName('');
    setDescription('');
    setAreaId('');
    setDeadline(getTodayStr());
    setIsAdding(false);
  };

  const startEditingProject = (proj: Project) => {
    setEditingProjectId(proj.id);
    setEditName(proj.name);
    setEditDescription(proj.description || '');
    setEditAreaId(proj.areaId || '');
    setEditDeadline(proj.deadline || '');
  };

  const handleSaveProjectEdit = (e: React.FormEvent, projId: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateProject(projId, {
      name: editName.trim(),
      description: editDescription.trim() || undefined,
      areaId: editAreaId || undefined,
      deadline: editDeadline || undefined,
    });
    toast.success(`Project "${editName.trim()}" updated`);
    setEditingProjectId(null);
  };

  const handleAddMilestone = (proj: Project) => {
    const draft = (milestoneDrafts[proj.id] || '').trim();
    if (!draft) return;

    const newMilestone = {
      id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: draft,
      completed: false,
    };

    updateProject(proj.id, {
      milestones: [...proj.milestones, newMilestone],
    });

    setMilestoneDrafts((prev) => ({ ...prev, [proj.id]: '' }));
  };

  const handleDeleteMilestone = (proj: Project, milestoneId: string) => {
    updateProject(proj.id, {
      milestones: proj.milestones.filter((m) => m.id !== milestoneId),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
            Projects
          </h1>
          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark mt-0.5">
            Organize multi-step initiatives, milestones, and linked tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Create Project Form */}
      <AnimatePresence initial={false}>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleCreateProject}
            className="mosaic-card p-5 space-y-3 border-sage-500/40"
          >
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
              Create Project
            </h3>
            <input
              type="text"
              autoFocus
              placeholder="Project name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2.5 text-xs text-primary-text dark:text-primary-text-dark"
            />
            <input
              type="text"
              placeholder="Description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-xs text-primary-text dark:text-primary-text-dark tabular-nums"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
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
                Save Project
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="mosaic-card py-12 px-6 text-center border-dashed space-y-3">
          <div className="w-10 h-10 rounded-xl bg-warm-subtle dark:bg-warm-subtle-dark flex items-center justify-center mx-auto text-sage-600 dark:text-sage-300">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-primary-text dark:text-primary-text-dark">
              No projects yet
            </p>
            <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark max-w-sm mx-auto">
              Create one to organize milestones, track completion, and group linked tasks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <NumberFlowGroup>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projects.map((proj) => {
              const area = areas.find((a) => a.id === proj.areaId);
              const linkedTasks = tasks.filter((t) => t.projectId === proj.id);
              const doneTasksCount = linkedTasks.filter((t) => t.status === 'completed').length;
              const isEditing = editingProjectId === proj.id;
              const totalMs = proj.milestones.length;
              const doneMs = proj.milestones.filter((m) => m.completed).length;
              const msPct = totalMs > 0 ? Math.round((doneMs / totalMs) * 100) : 0;

              return (
                <div key={proj.id} className="mosaic-card space-y-4 group">
                  {isEditing ? (
                    <form onSubmit={(e) => handleSaveProjectEdit(e, proj.id)} className="space-y-3">
                      <input
                        type="text"
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Project name..."
                        className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs font-medium text-primary-text dark:text-primary-text-dark"
                      />
                      <input
                        type="text"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Description..."
                        className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editAreaId}
                          onChange={(e) => setEditAreaId(e.target.value)}
                          aria-label="Edit project area"
                          className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1.5 text-[11px] text-primary-text dark:text-primary-text-dark"
                        >
                          <option value="">No Area</option>
                          {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={editDeadline}
                          onChange={(e) => setEditDeadline(e.target.value)}
                          aria-label="Edit project deadline"
                          className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1.5 text-[11px] text-primary-text dark:text-primary-text-dark tabular-nums"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProjectId(null)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] text-primary-secondary dark:text-primary-secondary-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark rounded-lg transition-quiet"
                        >
                          <X className="w-3 h-3" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-3 py-1 text-[11px] bg-sage-500 hover:bg-sage-600 text-white rounded-lg font-medium transition-quiet active:scale-[0.98]"
                        >
                          <Check className="w-3 h-3" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <select
                            value={proj.status}
                            onChange={(e) =>
                              updateProject(proj.id, { status: e.target.value as ProjectStatus })
                            }
                            aria-label={`Status for ${proj.name}`}
                            className="text-[10px] pl-2 py-0.5 rounded-md bg-sage-500/10 text-sage-600 dark:text-sage-300 font-semibold border border-sage-500/20 cursor-pointer"
                          >
                            {PROJECT_STATUSES.map((st) => (
                              <option key={st.value} value={st.value}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                          {area && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] bg-warm-subtle dark:bg-warm-subtle-dark text-primary-secondary dark:text-primary-secondary-dark border border-warm-border/60 dark:border-warm-border-dark">
                              {area.name}
                            </span>
                          )}
                          {proj.deadline && (
                            <span className="inline-flex items-center gap-1 text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                              <Calendar className="w-3 h-3" />
                              {formatDateDisplay(proj.deadline)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark">
                          {proj.name}
                        </h3>
                        {proj.description && (
                          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark line-clamp-2">
                            {proj.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditingProject(proj)}
                          className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet"
                          title="Edit project"
                          aria-label={`Edit project ${proj.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProject(proj.id);
                            toast.success(`Deleted "${proj.name}"`);
                          }}
                          className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 dark:hover:text-red-400 hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet"
                          title="Delete project"
                          aria-label={`Delete project ${proj.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Milestones */}
                  <div className="space-y-2.5 pt-2 border-t border-warm-border dark:border-warm-border-dark">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                        <span className="font-medium">
                          Milestones <span className="tabular-nums text-[10px]">({doneMs}/{totalMs})</span>
                        </span>
                        <NumberFlow
                          value={msPct}
                          suffix="%"
                          className="text-[11px] font-semibold text-primary-text dark:text-primary-text-dark tabular-nums"
                        />
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-warm-subtle dark:bg-warm-subtle-dark overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-sage-500"
                          initial={false}
                          animate={{ width: `${msPct}%` }}
                          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {proj.milestones.map((ms) => (
                        <div
                          key={ms.id}
                          className="flex items-center justify-between gap-2 text-xs text-primary-text dark:text-primary-text-dark"
                        >
                          <button
                            type="button"
                            onClick={() => toggleMilestone(proj.id, ms.id)}
                            aria-label={`Toggle milestone ${ms.title}`}
                            aria-pressed={ms.completed}
                            className="flex items-center gap-2 text-left flex-1 min-w-0 py-0.5 active:scale-[0.99] transition-quiet"
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-quiet ${
                                ms.completed
                                  ? 'bg-sage-500 border-sage-500 text-white'
                                  : 'border-warm-border dark:border-warm-border-dark'
                              }`}
                            >
                              {ms.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <span
                              className={`truncate ${
                                ms.completed
                                  ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                                  : ''
                              }`}
                            >
                              {ms.title}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMilestone(proj, ms.id)}
                            className="p-0.5 text-primary-secondary dark:text-primary-secondary-dark hover:text-red-500 dark:hover:text-red-400 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-quiet"
                            title="Delete milestone"
                            aria-label={`Delete milestone ${ms.title}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={milestoneDrafts[proj.id] || ''}
                          onChange={(e) =>
                            setMilestoneDrafts((prev) => ({ ...prev, [proj.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddMilestone(proj);
                            }
                          }}
                          placeholder="+ Add milestone..."
                          className="flex-1 bg-transparent border-b border-warm-border dark:border-warm-border-dark text-xs text-primary-text dark:text-primary-text-dark placeholder:text-primary-secondary dark:placeholder:text-primary-secondary-dark py-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddMilestone(proj)}
                          className="px-2.5 py-0.5 rounded-md bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-[10px] text-primary-secondary dark:text-primary-secondary-dark hover:text-sage-600 dark:hover:text-sage-300 transition-quiet active:scale-95"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Linked Tasks */}
                  <div className="space-y-2 pt-2 border-t border-warm-border dark:border-warm-border-dark">
                    <div className="text-[11px] font-medium text-primary-secondary dark:text-primary-secondary-dark">
                      Linked tasks{' '}
                      <span className="tabular-nums text-[10px]">
                        ({doneTasksCount}/{linkedTasks.length})
                      </span>
                    </div>
                    {linkedTasks.length === 0 ? (
                      <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark italic">
                        No tasks linked to this project yet.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {linkedTasks.map((t) => {
                          const isDone = t.status === 'completed';
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => toggleTaskStatus(t.id)}
                              aria-label={`Toggle task ${t.title}`}
                              aria-pressed={isDone}
                              className="w-full flex items-center justify-between gap-2 text-left text-xs py-1 px-1.5 rounded-lg hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet active:scale-[0.99]"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-quiet ${
                                    isDone
                                      ? 'bg-sage-500 border-sage-500 text-white'
                                      : 'border-warm-border dark:border-warm-border-dark'
                                  }`}
                                >
                                  {isDone && <CheckSquare className="w-2.5 h-2.5" />}
                                </span>
                                <span
                                  className={`truncate ${
                                    isDone
                                      ? 'line-through text-primary-secondary dark:text-primary-secondary-dark'
                                      : 'text-primary-text dark:text-primary-text-dark'
                                  }`}
                                >
                                  {t.title}
                                </span>
                              </div>
                              {t.dueDate && (
                                <span className="text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark shrink-0">
                                  {formatDateDisplay(t.dueDate)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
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
