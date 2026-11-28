import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  CheckSquare,
  FolderKanban,
  BookOpen,
  Target,
  RotateCcw,
  Trash2,
  Archive as ArchiveIcon
} from 'lucide-react';
import { useStore } from '../../store/useStore';

type ArchiveTab = 'all' | 'projects' | 'tasks' | 'journal' | 'goals' | 'items';

export const ArchiveView: React.FC = () => {
  const {
    tasks,
    projects,
    journalEntries,
    goals,
    archivedItems,
    updateProject,
    deleteProject,
    updateGoal,
    deleteGoal,
    updateTask,
    deleteTask,
    restoreArchivedItem,
    deleteArchivedItem
  } = useStore();

  const [activeTab, setActiveTab] = useState<ArchiveTab>('all');

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const completedProjects = projects.filter(
    (p) => p.status === 'completed' || p.status === 'archived'
  );
  const completedGoals = goals.filter(
    (g) => g.status === 'completed' || g.status === 'archived'
  );
  const miscArchivedItems = archivedItems || [];

  const tabs: { id: ArchiveTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'projects', label: `Projects (${completedProjects.length})` },
    { id: 'tasks', label: `Tasks (${completedTasks.length})` },
    { id: 'journal', label: `Journal (${journalEntries?.length || 0})` },
    { id: 'goals', label: `Goals (${completedGoals.length})` },
    ...(miscArchivedItems.length > 0
      ? [{ id: 'items' as const, label: `Other (${miscArchivedItems.length})` }]
      : [])
  ];

  const showProjects = (activeTab === 'all' || activeTab === 'projects') && completedProjects.length > 0;
  const showGoals = (activeTab === 'all' || activeTab === 'goals') && completedGoals.length > 0;
  const showJournal = (activeTab === 'all' || activeTab === 'journal') && (journalEntries || []).length > 0;
  const showTasks = (activeTab === 'all' || activeTab === 'tasks') && completedTasks.length > 0;
  const showMisc = (activeTab === 'all' || activeTab === 'items') && miscArchivedItems.length > 0;

  const hasVisibleContent = showProjects || showGoals || showJournal || showTasks || showMisc;

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="border-b border-warm-border dark:border-warm-border-dark pb-4">
        <h1 className="font-serif text-3xl font-semibold text-primary-text dark:text-white tracking-tight">
          Archive
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-warm-border dark:border-warm-border-dark pb-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs transition-quiet shrink-0 ${
              activeTab === tab.id
                ? 'bg-sage-500 text-white font-semibold'
                : 'text-primary-secondary dark:text-stone-300 hover:text-primary-text dark:hover:text-white hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!hasVisibleContent ? (
        <div className="py-12 text-center text-xs text-primary-secondary dark:text-stone-400 border border-dashed border-warm-border dark:border-warm-border-dark rounded-xl">
          Nothing archived in this view yet.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Projects */}
          {showProjects && (
            <section className="space-y-3">
              <h2 className="text-xs uppercase tracking-widest text-primary-secondary dark:text-stone-400 flex items-center gap-2">
                <FolderKanban className="w-3.5 h-3.5 text-sage-500" />
                Completed &amp; Archived Projects
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {completedProjects.map((p) => (
                  <div
                    key={p.id}
                    className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-primary-text dark:text-white truncate">
                            {p.name}
                          </span>
                          <span className="text-[10px] uppercase text-sage-600 dark:text-sage-300 bg-sage-500/10 px-2 py-0.5 rounded-full">
                            {p.status}
                          </span>
                        </div>
                        {p.description && (
                          <p className="text-xs text-primary-secondary dark:text-stone-300">
                            {p.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-warm-border/60 dark:border-warm-border-dark">
                      <button
                        type="button"
                        onClick={() => updateProject(p.id, { status: 'active' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-text dark:text-stone-200 hover:border-sage-500 hover:text-sage-600 dark:hover:text-sage-300 transition-quiet"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-secondary dark:text-stone-400 hover:text-red-500 dark:hover:text-red-400 hover:border-red-500/40 transition-quiet"
                        title="Delete project permanently"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Goals */}
          {showGoals && (
            <section className="space-y-3">
              <h2 className="text-xs uppercase tracking-widest text-primary-secondary dark:text-stone-400 flex items-center gap-2">
                <Target className="w-3.5 h-3.5 text-sage-500" />
                Goals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {completedGoals.map((g) => (
                  <div
                    key={g.id}
                    className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-primary-text dark:text-white truncate">
                            {g.title}
                          </span>
                          <span className="text-[10px] uppercase text-sage-600 dark:text-sage-300 bg-sage-500/10 px-2 py-0.5 rounded-full">
                            {g.status}
                          </span>
                        </div>
                        {g.description && (
                          <p className="text-xs text-primary-secondary dark:text-stone-300">
                            {g.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-warm-border/60 dark:border-warm-border-dark">
                      <button
                        type="button"
                        onClick={() => updateGoal(g.id, { status: 'active' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-text dark:text-stone-200 hover:border-sage-500 hover:text-sage-600 dark:hover:text-sage-300 transition-quiet"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGoal(g.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-secondary dark:text-stone-400 hover:text-red-500 dark:hover:text-red-400 hover:border-red-500/40 transition-quiet"
                        title="Delete goal permanently"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Journal */}
          {showJournal && (
            <section className="space-y-3">
              <h2 className="text-xs uppercase tracking-widest text-primary-secondary dark:text-stone-400 flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-sage-500" />
                Journal
              </h2>
              <div className="space-y-2">
                {(journalEntries || []).slice(0, 10).map((j) => (
                  <div
                    key={j.id}
                    className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-3 flex items-center justify-between"
                  >
                    <div className="space-y-0.5 min-w-0 pr-4">
                      <div className="text-xs font-semibold text-primary-text dark:text-white truncate">
                        {j.title || 'Untitled Entry'}
                      </div>
                      <p className="text-xs text-primary-secondary dark:text-stone-300 line-clamp-1">
                        {j.content}
                      </p>
                    </div>
                    <span className="text-[10px] tabular-nums text-primary-secondary dark:text-stone-400 shrink-0">
                      {format(new Date(j.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tasks */}
          {showTasks && (
            <section className="space-y-3">
              <h2 className="text-xs uppercase tracking-widest text-primary-secondary dark:text-stone-400 flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-sage-500" />
                Completed Tasks
              </h2>
              <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl divide-y divide-warm-border dark:divide-warm-border-dark max-h-96 overflow-y-auto">
                {completedTasks.map((t) => (
                  <div
                    key={t.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sage-600 dark:text-sage-300 font-bold shrink-0">✓</span>
                      <span className="line-through text-primary-text dark:text-white font-medium truncate opacity-75">
                        {t.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateTask(t.id, { status: 'todo', completedAt: undefined })}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-text dark:text-stone-200 hover:border-sage-500 hover:text-sage-600 dark:hover:text-sage-300 transition-quiet"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(t.id)}
                        className="p-1 rounded-lg text-primary-secondary dark:text-stone-400 hover:text-red-500 dark:hover:text-red-400 transition-quiet"
                        title="Delete task permanently"
                        aria-label={`Delete task ${t.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Misc Archived Items */}
          {showMisc && (
            <section className="space-y-3">
              <h2 className="text-xs uppercase tracking-widest text-primary-secondary dark:text-stone-400 flex items-center gap-2">
                <ArchiveIcon className="w-3.5 h-3.5 text-sage-500" />
                Archived Items
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {miscArchivedItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl p-4 space-y-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-primary-text dark:text-white truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] uppercase text-sage-600 dark:text-sage-300 bg-sage-500/10 px-2 py-0.5 rounded-full shrink-0">
                          {item.type}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-primary-secondary dark:text-stone-300">
                          {item.description}
                        </p>
                      )}
                      <div className="text-[10px] tabular-nums text-primary-secondary dark:text-stone-400">
                        Archived {format(new Date(item.archivedAt), 'MMM d, yyyy')}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-warm-border/60 dark:border-warm-border-dark">
                      <button
                        type="button"
                        onClick={() => restoreArchivedItem(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-text dark:text-stone-200 hover:border-sage-500 hover:text-sage-600 dark:hover:text-sage-300 transition-quiet"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteArchivedItem(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-warm-border dark:border-warm-border-dark text-[11px] text-primary-secondary dark:text-stone-400 hover:text-red-500 dark:hover:text-red-400 hover:border-red-500/40 transition-quiet"
                        title="Delete archived item permanently"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
