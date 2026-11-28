import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Plus,
  Search,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { InteractionLog, Person } from '../../types';
import { getTodayStr, formatDateDisplay } from '../../utils/dateUtils';

type FilterMode = 'all' | 'followup';
type FeedbackBanner = {
  type: 'success' | 'info' | 'error';
  message: string;
};

const CHANNELS: InteractionLog['channel'][] = ['meeting', 'call', 'message', 'email', 'other'];

export const CommunicationArea: React.FC = () => {
  const {
    people,
    interactionLogs,
    addPerson,
    updatePerson,
    deletePerson,
    addInteractionLog,
    deleteInteractionLog
  } = useStore();

  const todayStr = getTodayStr();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  // Add / Edit Person Modal state
  const [isPersonModalOpen, setIsPersonModalOpen] = useState(false);
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [context, setContext] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState(todayStr);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Per-person expanded interaction panel & quick log form state
  const [expandedPersonId, setExpandedPersonId] = useState<string | null>(null);
  const [logChannel, setLogChannel] = useState<InteractionLog['channel']>('message');
  const [logSummary, setLogSummary] = useState('');

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(t);
  }, [feedback]);

  const openAddPersonModal = () => {
    setEditingPersonId(null);
    setName('');
    setContext('');
    setNextFollowUp(todayStr);
    setEmail('');
    setPhone('');
    setNotes('');
    setIsPersonModalOpen(true);
  };

  const openEditPersonModal = (person: Person) => {
    setEditingPersonId(person.id);
    setName(person.name);
    setContext(person.relationshipContext || '');
    setNextFollowUp(person.nextFollowUpDate || '');
    setEmail(person.email || '');
    setPhone(person.phone || '');
    setNotes(person.notes || '');
    setIsPersonModalOpen(true);
  };

  const handleSavePerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      relationshipContext: context.trim(),
      nextFollowUpDate: nextFollowUp || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      notes: notes.trim() || undefined
    };

    if (editingPersonId) {
      updatePerson(editingPersonId, payload);
      setFeedback({ type: 'success', message: `Updated ${payload.name}.` });
    } else {
      addPerson(payload);
      setFeedback({ type: 'success', message: `Added ${payload.name} to directory.` });
    }

    setIsPersonModalOpen(false);
    setEditingPersonId(null);
  };

  const handleToggleExpand = (personId: string) => {
    if (expandedPersonId === personId) {
      setExpandedPersonId(null);
    } else {
      setExpandedPersonId(personId);
      setLogChannel('message');
      setLogSummary('');
    }
  };

  const handleLogInteraction = (e: React.FormEvent, person: Person) => {
    e.preventDefault();
    if (!logSummary.trim()) return;
    addInteractionLog(person.id, logSummary.trim(), logChannel);
    setLogSummary('');
    setFeedback({ type: 'success', message: `Logged ${logChannel} with ${person.name}.` });
  };

  const isFollowUpDueOrOverdue = (person: Person) =>
    Boolean(person.nextFollowUpDate && person.nextFollowUpDate <= todayStr);

  const followUpDueCount = people.filter(isFollowUpDueOrOverdue).length;

  const filteredPeople = people.filter((person) => {
    if (filterMode === 'followup' && !isFollowUpDueOrOverdue(person)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = [
        person.name,
        person.relationshipContext,
        person.email || '',
        person.phone || '',
        person.notes || ''
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sage-500 text-white">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
              Communication
            </h1>
          </div>
        </div>

        <button
          onClick={openAddPersonModal}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
        >
          <Plus className="w-4 h-4" />
          <span>Add Person</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs ${
            feedback.type === 'success'
              ? 'bg-sage-500/10 border-sage-500/30 text-sage-600 dark:text-sage-300'
              : feedback.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="font-medium">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-quiet"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-primary-secondary dark:text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name or context..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-xl pl-9 pr-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border/50 dark:border-warm-border-dark/50 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-quiet ${
              filterMode === 'all'
                ? 'bg-warm-card dark:bg-warm-card-dark text-sage-600 dark:text-sage-300 font-bold shadow-subtle'
                : 'text-primary-secondary dark:text-zinc-400 hover:text-primary-text dark:hover:text-white'
            }`}
          >
            All ({people.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('followup')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-quiet ${
              filterMode === 'followup'
                ? 'bg-warm-card dark:bg-warm-card-dark text-sage-600 dark:text-sage-300 font-bold shadow-subtle'
                : 'text-primary-secondary dark:text-zinc-400 hover:text-primary-text dark:hover:text-white'
            }`}
          >
            Follow-up Due ({followUpDueCount})
          </button>
        </div>
      </div>

      {/* Add / Edit Person Modal */}
      {isPersonModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-md p-6 shadow-elevated">
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark mb-4">
              {editingPersonId ? 'Edit Person' : 'Add Person to Directory'}
            </h3>
            <form onSubmit={handleSavePerson} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Name..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Context
                </label>
                <input
                  type="text"
                  placeholder="e.g. Faculty Advisor, Colleague, Friend..."
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 555-0100"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Scheduled Follow-up Date
                </label>
                <input
                  type="date"
                  value={nextFollowUp}
                  onChange={(e) => setNextFollowUp(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-primary-secondary dark:text-stone-300 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Topics to revisit, key details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPersonModalOpen(false)}
                  className="w-1/2 py-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-stone-300 hover:text-primary-text dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium"
                >
                  {editingPersonId ? 'Save Changes' : 'Save Person'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* People Directory */}
      {filteredPeople.length === 0 ? (
        <div className="mosaic-card p-8 text-center text-xs text-primary-secondary dark:text-stone-300">
          {people.length === 0
            ? 'No contacts in your directory yet. Click "Add Person" to get started.'
            : 'No contacts match the current filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          {filteredPeople.map((person) => {
            const personLogs = interactionLogs
              .filter((l) => l.personId === person.id)
              .sort((a, b) => b.date.localeCompare(a.date));
            const isExpanded = expandedPersonId === person.id;
            const isOverdue = Boolean(person.nextFollowUpDate && person.nextFollowUpDate < todayStr);
            const isDueToday = Boolean(person.nextFollowUpDate && person.nextFollowUpDate === todayStr);

            return (
              <div key={person.id} className="mosaic-card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-sage-500/10 dark:bg-sage-500/20 text-sage-600 dark:text-sage-300 flex items-center justify-center font-serif text-sm font-medium shrink-0">
                      {person.name[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark truncate">
                        {person.name}
                      </h3>
                      <p className="text-xs text-primary-secondary dark:text-stone-300 truncate">
                        {person.relationshipContext || 'Contact'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditPersonModal(person)}
                      className="p-1.5 rounded-lg text-primary-secondary dark:text-stone-400 hover:text-primary-text dark:hover:text-white hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                      title="Edit person"
                      aria-label={`Edit ${person.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePerson(person.id)}
                      className="p-1.5 rounded-lg text-primary-secondary dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-quiet"
                      title="Delete person"
                      aria-label={`Delete ${person.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {(person.email || person.phone) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-primary-secondary dark:text-stone-300">
                    {person.email && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 shrink-0" />
                        <span className="truncate">{person.email}</span>
                      </span>
                    )}
                    {person.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3 shrink-0" />
                        <span className="tabular-nums">{person.phone}</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="space-y-1.5 text-xs border-t border-warm-border dark:border-warm-border-dark pt-2.5">
                  {person.lastInteractionDate && (
                    <div className="flex justify-between items-center text-primary-secondary dark:text-stone-300">
                      <span>Last Interaction:</span>
                      <span className="tabular-nums text-primary-text dark:text-primary-text-dark">
                        {formatDateDisplay(person.lastInteractionDate)}
                      </span>
                    </div>
                  )}
                  {person.nextFollowUpDate && (
                    <div className="flex justify-between items-center text-primary-secondary dark:text-stone-300 gap-2">
                      <span>Next Follow-up:</span>
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 tabular-nums text-[11px] font-bold">
                          <AlertCircle className="w-3 h-3" />
                          Overdue · {formatDateDisplay(person.nextFollowUpDate)}
                        </span>
                      ) : isDueToday ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                          <Clock className="w-3 h-3" />
                          Due Today
                        </span>
                      ) : (
                        <span className="tabular-nums text-sage-600 dark:text-sage-300 font-bold">
                          {formatDateDisplay(person.nextFollowUpDate)}
                        </span>
                      )}
                    </div>
                  )}
                  {person.notes && (
                    <p className="text-xs text-primary-secondary dark:text-stone-300 pt-1 italic">
                      &quot;{person.notes}&quot;
                    </p>
                  )}
                </div>

                <div className="border-t border-warm-border dark:border-warm-border-dark pt-2">
                  <button
                    type="button"
                    onClick={() => handleToggleExpand(person.id)}
                    className="w-full flex items-center justify-between text-[11px] font-medium text-sage-600 dark:text-sage-300 hover:text-sage-700 dark:hover:text-sage-200 py-1 transition-quiet"
                  >
                    <span>+ Log Interaction &amp; History ({personLogs.length})</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-2 space-y-3 pt-2 border-t border-warm-border/60 dark:border-warm-border-dark/60">
                      <form onSubmit={(e) => handleLogInteraction(e, person)} className="space-y-2">
                        <div className="flex gap-2">
                          <select
                            value={logChannel}
                            onChange={(e) => setLogChannel(e.target.value as InteractionLog['channel'])}
                            className="bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2.5 py-1.5 text-[11px] text-primary-text dark:text-primary-text-dark focus:outline-none capitalize"
                          >
                            {CHANNELS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Quick summary..."
                            value={logSummary}
                            onChange={(e) => setLogSummary(e.target.value)}
                            className="flex-1 min-w-0 bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-[11px] text-primary-text dark:text-primary-text-dark focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-[11px] font-medium transition-quiet"
                        >
                          Log Interaction
                        </button>
                      </form>

                      {personLogs.length === 0 ? (
                        <p className="text-[11px] text-primary-secondary dark:text-stone-400 text-center py-1">
                          No interactions logged yet.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {personLogs.map((log) => (
                            <div
                              key={log.id}
                              className="flex items-start justify-between gap-2 p-2 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border/60 dark:border-warm-border-dark/60 text-[11px]"
                            >
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-sage-500/15 text-sage-600 dark:text-sage-300 font-bold">
                                    {log.channel}
                                  </span>
                                  <span className="tabular-nums text-[10px] text-primary-secondary dark:text-stone-400">
                                    {formatDateDisplay(log.date)}
                                  </span>
                                </div>
                                <p className="text-primary-text dark:text-primary-text-dark break-words">
                                  {log.summary}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteInteractionLog(log.id)}
                                className="p-1 rounded text-primary-secondary dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 shrink-0 transition-quiet"
                                title="Delete interaction"
                                aria-label="Delete interaction log"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
