import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mosaicSQLiteStorage, clearSQLiteStorage } from '../db/sqliteStorage';
import { 
  ViewType, 
  Area, 
  Task, 
  CalendarEvent, 
  Habit, 
  Goal, 
  Project, 
  Activity, 
  DailyLog, 
  InboxItem, 
  Review, 
  Course, 
  Assignment, 
  Exam, 
  StudySession, 
  Exercise, 
  WorkoutPlan, 
  WorkoutLog, 
  BodyMeasurement,
  Person, 
  InteractionLog, 
  UserSettings,
  MealLog,
  NutritionGoal,
  MuscleGroup,
  WeeklySplitDay,
  JournalEntry,
  ArchivedItem,
  SyncStatusType,
  SyncSettings,
  RecurrenceRule,
  FocusModeType,
  FocusSessionState
} from '../types';
import { addDays, addWeeks, addMonths, parseISO, format } from 'date-fns';
import { syncEngine } from '../services/syncEngine';
import { supabaseSync } from '../services/supabaseSync';
import { parseNaturalLanguageTask } from '../utils/naturalLanguageTask';
import { triggerMosaicCompletionEffect } from '../utils/mosaicEffects';
import { soundManager } from '../utils/soundUtils';
import { 
  initialAreas, 
  initialUserSettings, 
  initialTasks, 
  initialEvents, 
  initialHabits, 
  initialGoals, 
  initialProjects, 
  initialActivities, 
  initialDailyLogs, 
  initialCourses, 
  initialAssignments, 
  initialExams, 
  initialExercises, 
  initialWorkoutPlans, 
  initialWorkoutLogs, 
  initialPeople,
  initialMealLogs,
  initialNutritionGoal
} from './seedData';
import { getTodayStr } from '../utils/dateUtils';

function computeNextRecurrenceDate(dueDate: string | undefined, rule: RecurrenceRule): string {
  let base: Date;
  try {
    base = dueDate ? parseISO(dueDate) : new Date();
    if (Number.isNaN(base.getTime())) base = new Date();
  } catch {
    base = new Date();
  }
  const interval = Math.max(1, rule.interval || 1);
  let next: Date;
  switch (rule.type) {
    case 'daily':
    case 'custom':
      next = addDays(base, interval);
      break;
    case 'weekdays': {
      next = addDays(base, 1);
      while (next.getDay() === 0 || next.getDay() === 6) {
        next = addDays(next, 1);
      }
      break;
    }
    case 'weekly':
      next = addWeeks(base, interval);
      break;
    case 'biweekly':
      next = addWeeks(base, 2);
      break;
    case 'monthly':
      next = addMonths(base, interval);
      break;
    default:
      next = addDays(base, 1);
  }
  return format(next, 'yyyy-MM-dd');
}

interface State {
  // Navigation & Modals
  currentView: ViewType;
  selectedCustomAreaId?: string;
  isQuickCaptureOpen: boolean;
  quickCaptureAreaId?: string;
  isGlobalSearchOpen: boolean;
  isNewAreaOpen: boolean;
  
  // App Data
  userSettings: UserSettings;
  areas: Area[];
  tasks: Task[];
  events: CalendarEvent[];
  habits: Habit[];
  goals: Goal[];
  projects: Project[];
  activities: Activity[];
  dailyLogs: Record<string, DailyLog>; // Key: YYYY-MM-DD
  journalEntries: JournalEntry[];
  archivedItems: ArchivedItem[];
  inbox: InboxItem[];
  reviews: Review[];

  // Academics
  courses: Course[];
  assignments: Assignment[];
  exams: Exam[];
  studySessions: StudySession[];

  // Gym
  exercises: Exercise[];
  workoutPlans: WorkoutPlan[];
  workoutLogs: WorkoutLog[];
  bodyMeasurements: BodyMeasurement[];
  weeklySplit: WeeklySplitDay[];
  updateWeeklySplitDay: (day: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN', muscleGroup: MuscleGroup, customFocus?: string) => void;

  // Communication
  people: Person[];
  interactionLogs: InteractionLog[];

  // Diet & Nutrition
  mealLogs: MealLog[];
  nutritionGoal: NutritionGoal;

  // Navigation & UI Actions
  setCurrentView: (view: ViewType, customAreaId?: string) => void;
  setQuickCaptureOpen: (open: boolean, areaId?: string) => void;
  setGlobalSearchOpen: (open: boolean) => void;
  setNewAreaOpen: (open: boolean) => void;
  updateUserSettings: (settings: Partial<UserSettings>) => void;

  // Task Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  parseAndAddTask: (input: string, options?: Partial<Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  toggleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;

  // Journal Actions
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => string;
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;

  // Archive Actions
  archiveItem: (item: Omit<ArchivedItem, 'id' | 'archivedAt'>) => void;
  restoreArchivedItem: (id: string) => void;
  deleteArchivedItem: (id: string) => void;

  // Event Actions
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;

  // Habit Actions
  addHabit: (habit: Omit<Habit, 'id' | 'completionHistory'>) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  toggleHabitDate: (id: string, dateStr: string) => void;
  deleteHabit: (id: string) => void;

  // Focus Session State & Actions
  focusSession: FocusSessionState;
  startFocusSession: (opts?: {
    minutes?: number;
    mode?: FocusModeType;
    label?: string;
    linkedTaskId?: string;
    linkedAreaId?: string;
  }) => void;
  pauseFocusSession: () => void;
  resumeFocusSession: () => void;
  resetFocusSession: (minutes?: number, mode?: FocusModeType) => void;
  completeFocusSession: (options?: { markTaskComplete?: boolean; elapsedSeconds?: number }) => void;

  // Goal Actions
  addGoal: (goal: Omit<Goal, 'id' | 'progress' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  // Project Actions
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  toggleMilestone: (projectId: string, milestoneId: string) => void;
  deleteProject: (id: string) => void;

  // Activity Actions
  addActivity: (activity: Omit<Activity, 'id'>) => void;
  deleteActivity: (id: string) => void;

  // Daily Log Actions
  getOrCreateDailyLog: (dateStr: string) => DailyLog;
  updateDailyLog: (dateStr: string, updates: Partial<DailyLog>) => void;
  addWinToLog: (dateStr: string, winText: string) => void;
  removeWinFromLog: (dateStr: string, index: number) => void;
  addProblemToLog: (dateStr: string, problemText: string) => void;
  removeProblemFromLog: (dateStr: string, index: number) => void;

  // Inbox Actions
  addInboxItem: (content: string) => void;
  deleteInboxItem: (id: string) => void;
  convertInboxToTask: (inboxId: string, taskTitle: string, areaId?: string) => void;

  // Academics Actions
  addCourse: (course: Omit<Course, 'id'>) => void;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  addAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  updateAssignment: (id: string, updates: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;
  addExam: (exam: Omit<Exam, 'id'>) => void;
  updateExam: (id: string, updates: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  recordStudySession: (courseId: string, durationMinutes: number, notes?: string) => void;

  // Gym Actions
  addExercise: (exercise: Omit<Exercise, 'id'>) => void;
  addWorkoutPlan: (plan: Omit<WorkoutPlan, 'id'>) => void;
  recordWorkoutLog: (log: Omit<WorkoutLog, 'id'>) => void;
  deleteWorkoutLog: (id: string) => void;
  addBodyMeasurement: (measurement: Omit<BodyMeasurement, 'id'>) => void;
  deleteBodyMeasurement: (id: string) => void;

  // Communication Actions
  addPerson: (person: Omit<Person, 'id'>) => void;
  updatePerson: (id: string, updates: Partial<Person>) => void;
  deletePerson: (id: string) => void;
  addInteractionLog: (personId: string, summary: string, channel: InteractionLog['channel']) => void;
  deleteInteractionLog: (id: string) => void;

  // Diet & Nutrition Actions
  addMealLog: (meal: Omit<MealLog, 'id' | 'createdAt'>) => void;
  deleteMealLog: (id: string) => void;
  updateNutritionGoal: (goal: Partial<NutritionGoal>) => void;

  // Area Actions
  addCustomArea: (area: Omit<Area, 'id' | 'isCustom'>) => void;
  deleteCustomArea: (id: string) => void;

  // Reviews
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
  deleteReview: (id: string) => void;

  // Sync Actions
  syncStatus: SyncStatusType;
  syncError: string | null;
  triggerSyncNow: () => Promise<boolean>;

  // Backup & Reset
  resetToSeedData: () => void;
  importDataJSON: (jsonStr: string) => boolean;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      // Navigation State
      currentView: 'home',
      selectedCustomAreaId: undefined,
      isQuickCaptureOpen: false,
      quickCaptureAreaId: undefined,
      isGlobalSearchOpen: false,
      isNewAreaOpen: false,

      // Core State
      userSettings: initialUserSettings,
      areas: initialAreas,
      tasks: initialTasks,
      events: initialEvents,
      habits: initialHabits,
      goals: initialGoals,
      projects: initialProjects,
      activities: initialActivities,
      dailyLogs: initialDailyLogs,
      journalEntries: [
        {
          id: 'journal-welcome',
          title: 'Welcome to Mosaic',
          content: 'Mosaic is a calm, personal space designed to help you understand, organize, and reflect on your life. Write freely here whenever you wish.',
          mood: 8,
          tags: ['reflection', 'welcome'],
          createdAt: new Date().toISOString()
        }
      ],
      archivedItems: [],
      inbox: [],
      reviews: [],
      courses: initialCourses,
      assignments: initialAssignments,
      exams: initialExams,
      studySessions: [],
      exercises: initialExercises,
      workoutPlans: initialWorkoutPlans,
      workoutLogs: initialWorkoutLogs,
      bodyMeasurements: [],
      weeklySplit: [
        { day: 'MON', muscleGroup: 'chest' },
        { day: 'TUE', muscleGroup: 'back' },
        { day: 'WED', muscleGroup: 'legs' },
        { day: 'THU', muscleGroup: 'shoulders' },
        { day: 'FRI', muscleGroup: 'arms' },
        { day: 'SAT', muscleGroup: 'rest' },
        { day: 'SUN', muscleGroup: 'rest' },
      ],
      updateWeeklySplitDay: (day, muscleGroup, customFocus) => set((state) => ({
        weeklySplit: (state.weeklySplit || []).map((s) => s.day === day ? { ...s, muscleGroup, ...(customFocus !== undefined ? { customFocus } : {}) } : s)
      })),
      people: initialPeople,
      interactionLogs: [],
      mealLogs: initialMealLogs,
      nutritionGoal: initialNutritionGoal,
      focusSession: {
        status: 'idle',
        mode: 'focus',
        durationSeconds: 25 * 60,
        remainingSeconds: 25 * 60,
        label: 'Deep Work',
        completedSessionsToday: 0,
        completedMinutesToday: 0,
        lastSessionDate: getTodayStr(),
      },

      // Sync State & Actions
      syncStatus: 'idle',
      syncError: null,
      triggerSyncNow: async () => {
        const state = get();
        const settings = state.userSettings.syncSettings || { provider: 'disabled', autoSync: false };
        
        const success = await syncEngine.sync(settings, (status, err) => {
          set({ syncStatus: status, syncError: err || null });
        });

        if (success) {
          const nowStr = new Date().toISOString();
          set((s) => ({
            userSettings: {
              ...s.userSettings,
              syncSettings: {
                ...(s.userSettings.syncSettings || { provider: 'disabled', autoSync: false }),
                lastSyncedAt: nowStr
              }
            }
          }));
        }

        return success;
      },

      // Navigation & Modal Handlers
      setCurrentView: (view, customAreaId) => set({ currentView: view, selectedCustomAreaId: customAreaId }),
      setQuickCaptureOpen: (open, areaId) => set({ isQuickCaptureOpen: open, quickCaptureAreaId: open ? areaId : undefined }),
      setGlobalSearchOpen: (open) => set({ isGlobalSearchOpen: open }),
      setNewAreaOpen: (open) => set({ isNewAreaOpen: open }),
      updateUserSettings: (updates) => set((s) => {
        const nextSettings = { ...s.userSettings, ...updates };
        soundManager.setEnabled(nextSettings.soundEnabled !== false);
        return { userSettings: nextSettings };
      }),

      // Task Handlers
      addTask: (taskData) => set((state) => {
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}`,
          dueDate: taskData.dueDate || getTodayStr(),
          createdAt: getTodayStr()
        };
        return { tasks: [newTask, ...state.tasks] };
      }),

      parseAndAddTask: (input, options) => set((state) => {
        const parsed = parseNaturalLanguageTask(input);
        const matchedArea = parsed.areaHint
          ? state.areas.find(
              (a) =>
                a.id.toLowerCase() === parsed.areaHint ||
                a.name.toLowerCase().includes(parsed.areaHint!)
            )
          : undefined;
        const newTask: Task = {
          id: `task-${Date.now()}`,
          title: parsed.title,
          dueDate: options?.dueDate || parsed.dueDate || getTodayStr(),
          dueTime: options?.dueTime || parsed.dueTime,
          priority: options?.priority || parsed.priority || 'medium',
          status: 'todo',
          subtasks: options?.subtasks || [],
          areaId: options?.areaId || matchedArea?.id,
          projectId: options?.projectId,
          recurrence: options?.recurrence || parsed.recurrence,
          description: options?.description,
          createdAt: getTodayStr()
        };
        return { tasks: [newTask, ...state.tasks] };
      }),

      // Journal Handlers
      addJournalEntry: (entryData) => {
        const newEntry: JournalEntry = {
          ...entryData,
          id: `journal-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        set((state) => ({
          journalEntries: [newEntry, ...(state.journalEntries || [])]
        }));
        return newEntry.id;
      },

      updateJournalEntry: (id, updates) => set((state) => ({
        journalEntries: (state.journalEntries || []).map((j) =>
          j.id === id ? { ...j, ...updates, updatedAt: new Date().toISOString() } : j
        )
      })),

      deleteJournalEntry: (id) => set((state) => ({
        journalEntries: (state.journalEntries || []).filter((j) => j.id !== id)
      })),

      // Archive Handlers
      archiveItem: (itemData) => set((state) => {
        const newItem: ArchivedItem = {
          ...itemData,
          id: `archive-${Date.now()}`,
          archivedAt: new Date().toISOString()
        };
        return { archivedItems: [newItem, ...(state.archivedItems || [])] };
      }),

      restoreArchivedItem: (id) => set((state) => ({
        archivedItems: (state.archivedItems || []).filter((item) => item.id !== id)
      })),

      deleteArchivedItem: (id) => set((state) => ({
        archivedItems: (state.archivedItems || []).filter((item) => item.id !== id)
      })),

      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t))
      })),

      toggleTaskStatus: (id) => set((state) => {
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return state;

        const isCompleted = task.status === 'completed';
        const newStatus = isCompleted ? 'todo' : 'completed';
        const nowStr = new Date().toISOString();

        let updatedTasks = state.tasks.map((t) =>
          t.id === id ? { ...t, status: newStatus as any, completedAt: !isCompleted ? nowStr : undefined } : t
        );

        // Spawn next occurrence for recurring tasks on completion
        if (!isCompleted && task.recurrence && task.recurrence.type !== 'none') {
          const nextDue = computeNextRecurrenceDate(task.dueDate, task.recurrence);
          const withinUntil = !task.recurrence.untilDate || nextDue <= task.recurrence.untilDate;
          const alreadyExists = updatedTasks.some(
            (t) => t.status !== 'completed' && t.title === task.title && t.dueDate === nextDue
          );
          if (withinUntil && !alreadyExists) {
            const nextTask: Task = {
              ...task,
              id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              status: 'todo',
              dueDate: nextDue,
              completedAt: undefined,
              createdAt: getTodayStr(),
              subtasks: task.subtasks.map((s) => ({ ...s, completed: false }))
            };
            updatedTasks = [nextTask, ...updatedTasks];
          }
        }

        // If completed, record an Activity entry & play subtle mosaic task completion effect
        let updatedActivities = state.activities;
        if (!isCompleted) {
          triggerMosaicCompletionEffect('task');
          const newAct: Activity = {
            id: `act-task-${id}-${Date.now()}`,
            type: 'task_completion',
            title: `Completed task: ${task.title}`,
            timestamp: nowStr,
            durationMinutes: 0,
            areaId: task.areaId,
            projectId: task.projectId,
            goalId: task.goalId,
            source: 'Task System'
          };
          updatedActivities = [newAct, ...state.activities];
        } else {
          // Unchecking task: remove completion activity
          updatedActivities = state.activities.filter((a) => 
            !(a.type === 'task_completion' && (a.id.includes(id) || a.title === `Completed task: ${task.title}`))
          );
        }

        return { tasks: updatedTasks, activities: updatedActivities };
      }),

      deleteTask: (id) => set((state) => {
        const task = state.tasks.find((t) => t.id === id);
        return {
          tasks: state.tasks.filter((t) => t.id !== id),
          activities: state.activities.filter((a) => 
            !(a.id.includes(id) || (task && a.title === `Completed task: ${task.title}`))
          )
        };
      }),

      // Event Handlers
      addEvent: (evtData) => set((state) => ({
        events: [{ ...evtData, id: `evt-${Date.now()}` }, ...state.events]
      })),

      updateEvent: (id, updates) => set((state) => ({
        events: state.events.map((e) => (e.id === id ? { ...e, ...updates } : e))
      })),

      deleteEvent: (id) => set((state) => ({
        events: state.events.filter((e) => e.id !== id)
      })),

      // Habit Handlers
      addHabit: (habitData) => set((state) => ({
        habits: [
          {
            ...habitData,
            id: `habit-${Date.now()}`,
            completionHistory: {}
          },
          ...state.habits
        ]
      })),

      updateHabit: (id, updates) => set((state) => ({
        habits: state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h))
      })),

      toggleHabitDate: (id, dateStr) => set((state) => {
        const habit = state.habits.find((h) => h.id === id);
        if (!habit) return state;

        const currentVal = Boolean(habit.completionHistory[dateStr]);
        const newVal = !currentVal;
        const newHistory = { ...habit.completionHistory, [dateStr]: newVal };

        const updatedHabits = state.habits.map((h) =>
          h.id === id ? { ...h, completionHistory: newHistory } : h
        );

        let updatedActivities = state.activities;
        if (newVal) {
          triggerMosaicCompletionEffect('habit');
          const actId = `act-habit-${id}-${dateStr}`;
          const newAct: Activity = {
            id: actId,
            type: 'habit_practice',
            title: `Practiced habit: ${habit.name}`,
            timestamp: `${dateStr}T12:00:00Z`,
            durationMinutes: 0,
            areaId: habit.areaId,
            goalId: habit.goalId,
            source: 'Habit System'
          };
          updatedActivities = [newAct, ...state.activities.filter((a) => a.id !== actId)];
        } else {
          // Untoggling habit date: remove activity
          updatedActivities = state.activities.filter((a) => 
            !(a.id === `act-habit-${id}-${dateStr}` || (a.type === 'habit_practice' && a.title === `Practiced habit: ${habit.name}` && a.timestamp.startsWith(dateStr)))
          );
        }

        return { habits: updatedHabits, activities: updatedActivities };
      }),

      deleteHabit: (id) => set((state) => {
        const habit = state.habits.find((h) => h.id === id);
        return {
          habits: state.habits.filter((h) => h.id !== id),
          activities: state.activities.filter((a) => 
            !(a.id.includes(id) || (habit && a.title === `Practiced habit: ${habit.name}`))
          )
        };
      }),

      // Focus Session Handlers
      startFocusSession: (opts) => set((state) => {
        const todayStr = getTodayStr();
        const prev = state.focusSession;
        const sameDay = prev.lastSessionDate === todayStr;
        const mode: FocusModeType = opts?.mode || 'focus';
        const defaultFocusMins = state.userSettings.focusDefaults?.focusMinutes || 25;
        const defaultBreakMins = state.userSettings.focusDefaults?.breakMinutes || 5;
        const fallbackMins = mode === 'focus' ? defaultFocusMins : mode === 'short_break' ? defaultBreakMins : 15;
        const durationSeconds = Math.max(60, Math.round((opts?.minutes ?? fallbackMins) * 60));
        const linkedTask = opts?.linkedTaskId ? state.tasks.find((t) => t.id === opts.linkedTaskId) : undefined;
        const label = opts?.label?.trim() || linkedTask?.title || (mode === 'focus' ? 'Deep Work' : mode === 'short_break' ? 'Short Break' : 'Long Break');

        return {
          focusSession: {
            status: 'running',
            mode,
            durationSeconds,
            remainingSeconds: durationSeconds,
            endTimestampMs: Date.now() + durationSeconds * 1000,
            label,
            linkedTaskId: opts?.linkedTaskId,
            linkedAreaId: opts?.linkedAreaId || linkedTask?.areaId,
            completedSessionsToday: sameDay ? prev.completedSessionsToday : 0,
            completedMinutesToday: sameDay ? prev.completedMinutesToday : 0,
            lastSessionDate: todayStr,
          },
        };
      }),

      pauseFocusSession: () => set((state) => {
        const prev = state.focusSession;
        if (prev.status !== 'running') return state;
        const remainingSeconds = prev.endTimestampMs
          ? Math.max(0, Math.ceil((prev.endTimestampMs - Date.now()) / 1000))
          : prev.remainingSeconds;
        return {
          focusSession: {
            ...prev,
            status: 'paused',
            remainingSeconds,
            endTimestampMs: undefined,
          },
        };
      }),

      resumeFocusSession: () => set((state) => {
        const prev = state.focusSession;
        if (prev.status !== 'paused' || prev.remainingSeconds <= 0) return state;
        return {
          focusSession: {
            ...prev,
            status: 'running',
            endTimestampMs: Date.now() + prev.remainingSeconds * 1000,
          },
        };
      }),

      resetFocusSession: (minutes, mode) => set((state) => {
        const todayStr = getTodayStr();
        const prev = state.focusSession;
        const sameDay = prev.lastSessionDate === todayStr;
        const nextMode = mode || prev.mode;
        const defaultFocusMins = state.userSettings.focusDefaults?.focusMinutes || 25;
        const defaultBreakMins = state.userSettings.focusDefaults?.breakMinutes || 5;
        const fallbackMins = nextMode === 'focus' ? defaultFocusMins : nextMode === 'short_break' ? defaultBreakMins : 15;
        const durationSeconds = Math.max(60, Math.round((minutes ?? fallbackMins) * 60));

        return {
          focusSession: {
            ...prev,
            status: 'idle',
            mode: nextMode,
            durationSeconds,
            remainingSeconds: durationSeconds,
            endTimestampMs: undefined,
            completedSessionsToday: sameDay ? prev.completedSessionsToday : 0,
            completedMinutesToday: sameDay ? prev.completedMinutesToday : 0,
            lastSessionDate: todayStr,
          },
        };
      }),

      completeFocusSession: (options) => {
        const state = get();
        const prev = state.focusSession;
        const todayStr = getTodayStr();
        const sameDay = prev.lastSessionDate === todayStr;

        const actualSeconds =
          options?.elapsedSeconds !== undefined
            ? options.elapsedSeconds
            : prev.status === 'running' && prev.endTimestampMs
              ? Math.max(0, prev.durationSeconds - Math.max(0, Math.ceil((prev.endTimestampMs - Date.now()) / 1000)))
              : prev.durationSeconds - prev.remainingSeconds;

        const loggedMinutes = Math.max(1, Math.round((actualSeconds > 0 ? actualSeconds : prev.durationSeconds) / 60));
        const isFocusMode = prev.mode === 'focus';

        let updatedActivities = state.activities;
        if (isFocusMode) {
          const nowStr = new Date().toISOString();
          const newAct: Activity = {
            id: `act-focus-${Date.now()}`,
            type: prev.linkedAreaId === 'academics' ? 'study' : 'project_work',
            title: `Focus: ${prev.label || 'Deep Work'}`,
            timestamp: nowStr,
            durationMinutes: loggedMinutes,
            areaId: prev.linkedAreaId,
            source: 'Focus Studio',
          };
          updatedActivities = [newAct, ...state.activities];
        }

        triggerMosaicCompletionEffect('goal');

        const defaultFocusMins = state.userSettings.focusDefaults?.focusMinutes || 25;
        const nextMode: FocusModeType = isFocusMode ? 'short_break' : 'focus';
        const nextDuration = (nextMode === 'focus' ? defaultFocusMins : state.userSettings.focusDefaults?.breakMinutes || 5) * 60;

        set({
          activities: updatedActivities,
          focusSession: {
            status: 'idle',
            mode: nextMode,
            durationSeconds: nextDuration,
            remainingSeconds: nextDuration,
            endTimestampMs: undefined,
            label: nextMode === 'focus' ? 'Deep Work' : 'Short Break',
            linkedTaskId: undefined,
            linkedAreaId: undefined,
            completedSessionsToday: (sameDay ? prev.completedSessionsToday : 0) + (isFocusMode ? 1 : 0),
            completedMinutesToday: (sameDay ? prev.completedMinutesToday : 0) + (isFocusMode ? loggedMinutes : 0),
            lastSessionDate: todayStr,
          },
        });

        if (options?.markTaskComplete && prev.linkedTaskId) {
          const targetTask = get().tasks.find((t) => t.id === prev.linkedTaskId);
          if (targetTask && targetTask.status !== 'completed') {
            get().toggleTaskStatus(prev.linkedTaskId);
          }
        }
      },

      // Goal Handlers
      addGoal: (goalData) => set((state) => ({
        goals: [
          {
            ...goalData,
            id: `goal-${Date.now()}`,
            progress: 0,
            createdAt: getTodayStr()
          },
          ...state.goals
        ]
      })),

      updateGoal: (id, updates) => set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? { ...g, ...updates } : g))
      })),

      deleteGoal: (id) => set((state) => ({
        goals: state.goals.filter((g) => g.id !== id)
      })),

      // Project Handlers
      addProject: (projData) => set((state) => ({
        projects: [
          {
            ...projData,
            id: `proj-${Date.now()}`,
            createdAt: getTodayStr()
          },
          ...state.projects
        ]
      })),

      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p))
      })),

      toggleMilestone: (projectId, milestoneId) => set((state) => ({
        projects: state.projects.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            milestones: p.milestones.map((m) =>
              m.id === milestoneId ? { ...m, completed: !m.completed } : m
            )
          };
        })
      })),

      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter((p) => p.id !== id)
      })),

      // Activity Handlers
      addActivity: (actData) => set((state) => ({
        activities: [{ ...actData, id: `act-${Date.now()}` }, ...state.activities]
      })),

      deleteActivity: (id) => set((state) => ({
        activities: state.activities.filter((a) => a.id !== id)
      })),

      // Daily Log Handlers
      getOrCreateDailyLog: (dateStr) => {
        const existing = get().dailyLogs[dateStr];
        if (existing) return existing;
        return {
          date: dateStr,
          freeformNote: '',
          wins: [],
          problems: [],
          tomorrowIntention: '',
          manualTimeline: [],
          updatedAt: new Date().toISOString()
        };
      },

      updateDailyLog: (dateStr, updates) => set((state) => {
        const currentLog = state.dailyLogs[dateStr] || {
          date: dateStr,
          freeformNote: '',
          wins: [],
          problems: [],
          tomorrowIntention: '',
          manualTimeline: [],
          updatedAt: new Date().toISOString()
        };
        const updatedLog: DailyLog = {
          ...currentLog,
          ...updates,
          updatedAt: new Date().toISOString()
        };
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [dateStr]: updatedLog
          }
        };
      }),

      addWinToLog: (dateStr, winText) => set((state) => {
        const log = state.dailyLogs[dateStr] || {
          date: dateStr, freeformNote: '', wins: [], problems: [], tomorrowIntention: '', manualTimeline: [], updatedAt: new Date().toISOString()
        };
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [dateStr]: { ...log, wins: [...log.wins, winText], updatedAt: new Date().toISOString() }
          }
        };
      }),

      removeWinFromLog: (dateStr, index) => set((state) => {
        const log = state.dailyLogs[dateStr];
        if (!log) return state;
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [dateStr]: { ...log, wins: log.wins.filter((_, i) => i !== index), updatedAt: new Date().toISOString() }
          }
        };
      }),

      addProblemToLog: (dateStr, problemText) => set((state) => {
        const log = state.dailyLogs[dateStr] || {
          date: dateStr, freeformNote: '', wins: [], problems: [], tomorrowIntention: '', manualTimeline: [], updatedAt: new Date().toISOString()
        };
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [dateStr]: { ...log, problems: [...log.problems, problemText], updatedAt: new Date().toISOString() }
          }
        };
      }),

      removeProblemFromLog: (dateStr, index) => set((state) => {
        const log = state.dailyLogs[dateStr];
        if (!log) return state;
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [dateStr]: { ...log, problems: log.problems.filter((_, i) => i !== index), updatedAt: new Date().toISOString() }
          }
        };
      }),

      // Inbox Handlers
      addInboxItem: (content) => set((state) => ({
        inbox: [
          { id: `inbox-${Date.now()}`, content, createdAt: getTodayStr(), status: 'inbox' },
          ...state.inbox
        ]
      })),

      deleteInboxItem: (id) => set((state) => ({
        inbox: state.inbox.filter((item) => item.id !== id)
      })),

      convertInboxToTask: (inboxId, taskTitle, areaId) => set((state) => {
        const newTask: Task = {
          id: `task-${Date.now()}`,
          title: taskTitle,
          priority: 'medium',
          status: 'todo',
          areaId,
          subtasks: [],
          createdAt: getTodayStr()
        };
        return {
          tasks: [newTask, ...state.tasks],
          inbox: state.inbox.filter((item) => item.id !== inboxId)
        };
      }),

      // Academics Actions
      addCourse: (courseData) => set((state) => ({
        courses: [...state.courses, { ...courseData, id: `course-${Date.now()}` }]
      })),

      updateCourse: (id, updates) => set((state) => ({
        courses: state.courses.map((c) => (c.id === id ? { ...c, ...updates } : c))
      })),

      deleteCourse: (id) => set((state) => ({
        courses: state.courses.filter((c) => c.id !== id)
      })),

      addAssignment: (assignData) => set((state) => ({
        assignments: [{ ...assignData, id: `assign-${Date.now()}` }, ...state.assignments]
      })),

      updateAssignment: (id, updates) => set((state) => ({
        assignments: state.assignments.map((a) => (a.id === id ? { ...a, ...updates } : a))
      })),

      deleteAssignment: (id) => set((state) => ({
        assignments: state.assignments.filter((a) => a.id !== id)
      })),

      addExam: (examData) => set((state) => ({
        exams: [{ ...examData, id: `exam-${Date.now()}` }, ...state.exams]
      })),

      updateExam: (id, updates) => set((state) => ({
        exams: state.exams.map((ex) => (ex.id === id ? { ...ex, ...updates } : ex))
      })),

      deleteExam: (id) => set((state) => ({
        exams: state.exams.filter((ex) => ex.id !== id)
      })),

      recordStudySession: (courseId, durationMinutes, notes) => set((state) => {
        const course = state.courses.find((c) => c.id === courseId);
        const courseName = course ? course.name : 'Academic Study';
        const nowStr = new Date().toISOString();

        const act: Activity = {
          id: `act-study-${Date.now()}`,
          type: 'study',
          title: `Studied ${courseName}`,
          timestamp: nowStr,
          durationMinutes,
          areaId: 'academics',
          source: 'Academic Study Timer'
        };

        const session: StudySession = {
          id: `study-${Date.now()}`,
          courseId,
          startTime: nowStr,
          durationMinutes,
          notes: notes?.trim() || undefined,
          activityId: act.id
        };

        return {
          activities: [act, ...state.activities],
          studySessions: [session, ...(state.studySessions || [])]
        };
      }),

      // Gym Actions
      addExercise: (exData) => set((state) => ({
        exercises: [...state.exercises, { ...exData, id: `ex-${Date.now()}` }]
      })),

      addWorkoutPlan: (planData) => set((state) => ({
        workoutPlans: [...state.workoutPlans, { ...planData, id: `plan-${Date.now()}` }]
      })),

      recordWorkoutLog: (logData) => set((state) => {
        const nowStr = new Date().toISOString();
        const act: Activity = {
          id: `act-workout-${Date.now()}`,
          type: 'workout',
          title: logData.name || 'Workout Session',
          timestamp: nowStr,
          durationMinutes: logData.durationMinutes,
          areaId: 'gym',
          source: 'Gym Logger'
        };

        const newLog: WorkoutLog = {
          ...logData,
          id: `wlog-${Date.now()}`,
          activityId: act.id
        };

        return {
          workoutLogs: [newLog, ...state.workoutLogs],
          activities: [act, ...state.activities]
        };
      }),

      deleteWorkoutLog: (id) => set((state) => ({
        workoutLogs: state.workoutLogs.filter((w) => w.id !== id)
      })),

      addBodyMeasurement: (mData) => set((state) => ({
        bodyMeasurements: [{ ...mData, id: `bmeas-${Date.now()}` }, ...(state.bodyMeasurements || [])]
      })),

      deleteBodyMeasurement: (id) => set((state) => ({
        bodyMeasurements: (state.bodyMeasurements || []).filter((m) => m.id !== id)
      })),

      // Communication Actions
      addPerson: (personData) => set((state) => ({
        people: [{ ...personData, id: `person-${Date.now()}` }, ...state.people]
      })),

      updatePerson: (id, updates) => set((state) => ({
        people: state.people.map((p) => (p.id === id ? { ...p, ...updates } : p))
      })),

      deletePerson: (id) => set((state) => ({
        people: state.people.filter((p) => p.id !== id),
        interactionLogs: state.interactionLogs.filter((l) => l.personId !== id)
      })),

      addInteractionLog: (personId, summary, channel) => set((state) => {
        const todayStr = getTodayStr();
        const newLog: InteractionLog = {
          id: `inter-${Date.now()}`,
          personId,
          date: todayStr,
          summary,
          channel
        };
        const updatedPeople = state.people.map((p) =>
          p.id === personId ? { ...p, lastInteractionDate: todayStr } : p
        );
        return {
          interactionLogs: [newLog, ...state.interactionLogs],
          people: updatedPeople
        };
      }),

      deleteInteractionLog: (id) => set((state) => ({
        interactionLogs: state.interactionLogs.filter((l) => l.id !== id)
      })),

      // Diet & Nutrition Actions
      addMealLog: (mealData) => set((state) => {
        const nowStr = new Date().toISOString();
        const newMeal: MealLog = {
          ...mealData,
          id: `meal-${Date.now()}`,
          createdAt: nowStr
        };

        const act: Activity = {
          id: `act-meal-${Date.now()}`,
          type: 'custom',
          title: `Meal: ${mealData.title}`,
          timestamp: nowStr,
          durationMinutes: 0,
          areaId: 'nutrition',
          source: 'Diet & Nutrition'
        };

        return {
          mealLogs: [newMeal, ...state.mealLogs],
          activities: [act, ...state.activities]
        };
      }),

      deleteMealLog: (id) => set((state) => ({
        mealLogs: state.mealLogs.filter((m) => m.id !== id)
      })),

      updateNutritionGoal: (updates) => set((state) => ({
        nutritionGoal: { ...state.nutritionGoal, ...updates }
      })),

      // Custom Area Actions
      addCustomArea: (areaData) => set((state) => ({
        areas: [
          ...state.areas,
          { ...areaData, id: `area-custom-${Date.now()}`, isCustom: true }
        ]
      })),

      deleteCustomArea: (id) => set((state) => ({
        areas: state.areas.filter((a) => a.id !== id)
      })),

      // Reviews
      addReview: (reviewData) => set((state) => ({
        reviews: [
          { ...reviewData, id: `review-${Date.now()}`, createdAt: new Date().toISOString() },
          ...state.reviews
        ]
      })),

      deleteReview: (id) => set((state) => ({
        reviews: state.reviews.filter((r) => r.id !== id)
      })),

      // Reset & Backup
      resetToSeedData: () => {
        const seedState = {
          currentView: 'home' as const,
          selectedCustomAreaId: undefined,
          userSettings: { ...initialUserSettings, hasCompletedTutorial: false },
          areas: initialAreas,
          tasks: initialTasks,
          events: initialEvents,
          habits: initialHabits,
          goals: initialGoals,
          projects: initialProjects,
          activities: initialActivities,
          dailyLogs: initialDailyLogs,
          journalEntries: [
            {
              id: 'journal-welcome',
              title: 'Welcome to Mosaic',
              content: 'Mosaic is a calm, personal space designed to help you understand, organize, and reflect on your life. Write freely here whenever you wish.',
              mood: 8,
              tags: ['reflection', 'welcome'],
              createdAt: new Date().toISOString()
            }
          ],
          archivedItems: [],
          courses: initialCourses,
          assignments: initialAssignments,
          exams: initialExams,
          studySessions: [],
          exercises: initialExercises,
          workoutPlans: initialWorkoutPlans,
          workoutLogs: initialWorkoutLogs,
          bodyMeasurements: [],
          weeklySplit: [
            { day: 'MON' as const, muscleGroup: 'chest' as const },
            { day: 'TUE' as const, muscleGroup: 'back' as const },
            { day: 'WED' as const, muscleGroup: 'legs' as const },
            { day: 'THU' as const, muscleGroup: 'shoulders' as const },
            { day: 'FRI' as const, muscleGroup: 'arms' as const },
            { day: 'SAT' as const, muscleGroup: 'rest' as const },
            { day: 'SUN' as const, muscleGroup: 'rest' as const },
          ],
          people: initialPeople,
          interactionLogs: [],
          mealLogs: initialMealLogs,
          nutritionGoal: initialNutritionGoal,
          inbox: [],
          reviews: [],
          focusSession: {
            status: 'idle' as const,
            mode: 'focus' as const,
            durationSeconds: 25 * 60,
            remainingSeconds: 25 * 60,
            label: 'Deep Work',
            completedSessionsToday: 0,
            completedMinutesToday: 0,
            lastSessionDate: getTodayStr(),
          }
        };

        set(seedState);

        try {
          clearSQLiteStorage();
          mosaicSQLiteStorage.setItem('mosaic-lifeos-store', JSON.stringify({
            state: seedState,
            version: 5
          }));
        } catch (e) {
          console.error('[Store] Failed to write seed state to storage:', e);
        }
      },

      importDataJSON: (jsonStr: string) => {
        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed && typeof parsed === 'object') {
            const dataToMerge = parsed.state || parsed;

            set((state) => ({
              ...state,
              ...dataToMerge
            }));

            try {
              const fullSnapshot = {
                state: {
                  ...useStore.getState(),
                  ...dataToMerge
                },
                version: 5
              };
              const snapshotStr = JSON.stringify(fullSnapshot);
              localStorage.setItem('mosaic-lifeos-store', snapshotStr);
              mosaicSQLiteStorage.setItem('mosaic-lifeos-store', snapshotStr);
            } catch (err) {
              console.warn('[Store] Storage mirror error on import:', err);
            }

            return true;
          }
          return false;
        } catch (e) {
          console.error('Import failed', e);
          return false;
        }
      }
    }),
    {
      name: 'mosaic-lifeos-store',
      storage: createJSONStorage(() => mosaicSQLiteStorage),
      version: 5,
      migrate: (persistedState: any, version: number) => {
        const state = persistedState || {};
        let areas = state.areas || initialAreas;
        const today = getTodayStr();
        
        // Remove deprecated area IDs from persisted store
        const deprecatedAreaIds = ['coding', 'personality', 'career', 'finance', 'reading', 'creative', 'wellness', 'productivity'];
        areas = areas.filter((a: any) => !deprecatedAreaIds.includes(a.id));

        // Ensure nutrition area exists in stored areas
        if (!areas.some((a: any) => a.id === 'nutrition')) {
          const nutritionArea = { 
            id: 'nutrition', 
            name: 'Diet & Nutrition', 
            icon: 'Utensils', 
            color: '#85785C', 
            isCustom: false, 
            description: 'Meal logging, macros, calorie targets, and daily hydration' 
          };
          const gymIdx = areas.findIndex((a: any) => a.id === 'gym');
          if (gymIdx >= 0) {
            areas.splice(gymIdx + 1, 0, nutritionArea);
          } else {
            areas.push(nutritionArea);
          }
        }

        // Ensure all stored tasks carry a valid dueDate
        let tasks = state.tasks || [];
        if (Array.isArray(tasks)) {
          tasks = tasks.map((t: any) => ({
            ...t,
            dueDate: t.dueDate || today
          }));
        }

        // Ensure all stored goals carry a valid targetDate
        let goals = state.goals || [];
        if (Array.isArray(goals)) {
          goals = goals.map((g: any) => ({
            ...g,
            targetDate: g.targetDate || today
          }));
        }

        return {
          ...state,
          areas,
          tasks,
          goals,
          studySessions: state.studySessions || [],
          bodyMeasurements: state.bodyMeasurements || [],
          mealLogs: state.mealLogs || initialMealLogs,
          nutritionGoal: state.nutritionGoal || initialNutritionGoal,
          focusSession: state.focusSession || {
            status: 'idle',
            mode: 'focus',
            durationSeconds: 25 * 60,
            remainingSeconds: 25 * 60,
            label: 'Deep Work',
            completedSessionsToday: 0,
            completedMinutesToday: 0,
            lastSessionDate: today,
          },
        };
      }
    }
  )
);

// Real-time Event-Driven Auto-Sync Store Subscription
useStore.subscribe((state) => {
  const syncSettings = state.userSettings?.syncSettings;
  if (syncSettings && syncSettings.provider !== 'disabled' && syncSettings.autoSync) {
    syncEngine.scheduleRealtimeAutoSync(syncSettings, (status, err) => {
      useStore.setState({ syncStatus: status, syncError: err || null });
    });
  }
});
