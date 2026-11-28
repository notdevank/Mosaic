import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  GraduationCap,
  Plus,
  Play,
  Pause,
  Square,
  Pencil,
  Trash2,
  Check,
  CheckCircle2,
  Circle,
  X,
  Calendar,
  MapPin,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Course, Assignment, Exam, Priority } from '../../types';
import { getTodayStr, formatDateDisplay } from '../../utils/dateUtils';

type FeedbackBanner = {
  type: 'success' | 'info' | 'error';
  message: string;
};

export const AcademicsArea: React.FC = () => {
  const {
    courses,
    assignments,
    exams,
    studySessions,
    addCourse,
    updateCourse,
    deleteCourse,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    addExam,
    updateExam,
    deleteExam,
    recordStudySession,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'courses' | 'assignments' | 'exams' | 'timer'>('courses');
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  // Study Timer state
  const [timerCourseId, setTimerCourseId] = useState<string>(courses[0]?.id || '');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerNotes, setTimerNotes] = useState('');

  // Keep timerCourseId valid when courses load or change
  useEffect(() => {
    if (courses.length === 0) {
      if (timerCourseId !== '') setTimerCourseId('');
      return;
    }
    if (!courses.some((c) => c.id === timerCourseId)) {
      setTimerCourseId(courses[0].id);
    }
  }, [courses, timerCourseId]);

  // Auto-dismiss feedback banner after 5s
  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(t);
  }, [feedback]);

  // Add / Edit Course Modal State
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [cName, setCName] = useState('');
  const [cCode, setCCode] = useState('');
  const [cInstructor, setCInstructor] = useState('');
  const [cSemester, setCSemester] = useState('Autumn 2026');
  const [cCredits, setCCredits] = useState<number>(4);
  const [cTargetGrade, setCTargetGrade] = useState('A');
  const [cGrade, setCGrade] = useState('');

  // Add Assignment Modal State
  const [isAddAssignOpen, setIsAddAssignOpen] = useState(false);
  const [aCourseId, setACourseId] = useState<string>(courses[0]?.id || '');
  const [aTitle, setATitle] = useState('');
  const [aDeadline, setADeadline] = useState(getTodayStr());
  const [aPriority, setAPriority] = useState<Priority>('medium');
  const [aNotes, setANotes] = useState('');

  useEffect(() => {
    if (courses.length > 0 && !courses.some((c) => c.id === aCourseId)) {
      setACourseId(courses[0].id);
    }
  }, [courses, aCourseId]);

  // Inline Assignment grade editing state
  const [editingGradeId, setEditingGradeId] = useState<string | null>(null);
  const [gradeDraft, setGradeDraft] = useState('');
  const [maxGradeDraft, setMaxGradeDraft] = useState('100');

  // Add / Edit Exam Modal State
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [eCourseId, setECourseId] = useState<string>(courses[0]?.id || '');
  const [eTitle, setETitle] = useState('');
  const [eDate, setEDate] = useState(getTodayStr());
  const [eTime, setETime] = useState('');
  const [eLocation, setELocation] = useState('');
  const [eWeightage, setEWeightage] = useState('');
  const [eResult, setEResult] = useState('');
  const [eNotes, setENotes] = useState('');

  useEffect(() => {
    if (courses.length > 0 && !courses.some((c) => c.id === eCourseId)) {
      setECourseId(courses[0].id);
    }
  }, [courses, eCourseId]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const t = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [isTimerRunning]);

  const handleFinishSession = () => {
    if (timerSeconds < 10) {
      setFeedback({
        type: 'info',
        message: 'Study sessions shorter than 10 seconds are not recorded. Keep studying a bit longer!',
      });
      return;
    }
    const mins = Math.round(timerSeconds / 60) || 1;
    const matchedCourse = courses.find((c) => c.id === timerCourseId);
    const notesText = timerNotes.trim() || 'Active study timer session';
    recordStudySession(timerCourseId, mins, notesText);
    setIsTimerRunning(false);
    setTimerSeconds(0);
    setTimerNotes('');
    setFeedback({
      type: 'success',
      message: `Logged ${mins} min study session${matchedCourse ? ` for ${matchedCourse.code}` : ''} into your Daily Log & Heatmap.`,
    });
  };

  const openAddCourseModal = () => {
    setEditingCourseId(null);
    setCName('');
    setCCode('');
    setCInstructor('');
    setCSemester('Autumn 2026');
    setCCredits(4);
    setCTargetGrade('A');
    setCGrade('');
    setIsCourseModalOpen(true);
  };

  const openEditCourseModal = (course: Course) => {
    setEditingCourseId(course.id);
    setCName(course.name);
    setCCode(course.code);
    setCInstructor(course.instructor || '');
    setCSemester(course.semester || 'Autumn 2026');
    setCCredits(course.credits ?? 4);
    setCTargetGrade(course.targetGrade || 'A');
    setCGrade(course.grade || '');
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cCode.trim()) return;
    const payload = {
      name: cName.trim(),
      code: cCode.trim(),
      instructor: cInstructor.trim() || undefined,
      semester: cSemester.trim() || 'Autumn 2026',
      credits: Number.isFinite(Number(cCredits)) ? Math.max(0, Number(cCredits)) : 4,
      targetGrade: cTargetGrade.trim() || undefined,
      grade: cGrade.trim() || undefined,
    };

    if (editingCourseId) {
      updateCourse(editingCourseId, payload);
      setFeedback({ type: 'success', message: `Updated course ${payload.code}.` });
    } else {
      addCourse({ ...payload, attendedClasses: 0, totalClasses: 0 });
      setFeedback({ type: 'success', message: `Added course ${payload.code}.` });
    }

    setIsCourseModalOpen(false);
    setEditingCourseId(null);
  };

  const handleAttendanceBump = (course: Course, attended: boolean) => {
    updateCourse(course.id, {
      attendedClasses: course.attendedClasses + (attended ? 1 : 0),
      totalClasses: course.totalClasses + 1,
    });
  };

  const openAddAssignmentModal = () => {
    setACourseId(courses[0]?.id || '');
    setATitle('');
    setADeadline(getTodayStr());
    setAPriority('medium');
    setANotes('');
    setIsAddAssignOpen(true);
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aTitle.trim()) return;
    addAssignment({
      courseId: aCourseId || courses[0]?.id || '',
      title: aTitle.trim(),
      deadline: aDeadline,
      priority: aPriority,
      status: 'todo',
      notes: aNotes.trim() || undefined,
    });
    setATitle('');
    setANotes('');
    setAPriority('medium');
    setIsAddAssignOpen(false);
    setFeedback({ type: 'success', message: 'Assignment added.' });
  };

  const handleToggleAssignment = (assign: Assignment) => {
    const nextStatus = assign.status === 'completed' ? 'todo' : 'completed';
    updateAssignment(assign.id, { status: nextStatus });
  };

  const startEditingGrade = (assign: Assignment) => {
    setEditingGradeId(assign.id);
    setGradeDraft(assign.grade !== undefined ? String(assign.grade) : '');
    setMaxGradeDraft(assign.maxGrade !== undefined ? String(assign.maxGrade) : '100');
  };

  const handleSaveGrade = (assignId: string) => {
    const g = gradeDraft.trim() === '' ? undefined : Number(gradeDraft);
    const m = maxGradeDraft.trim() === '' ? undefined : Number(maxGradeDraft);
    updateAssignment(assignId, {
      grade: g !== undefined && !Number.isNaN(g) ? g : undefined,
      maxGrade: m !== undefined && !Number.isNaN(m) ? m : undefined,
    });
    setEditingGradeId(null);
  };

  const openAddExamModal = () => {
    setEditingExamId(null);
    setECourseId(courses[0]?.id || '');
    setETitle('');
    setEDate(getTodayStr());
    setETime('');
    setELocation('');
    setEWeightage('');
    setEResult('');
    setENotes('');
    setIsExamModalOpen(true);
  };

  const openEditExamModal = (exam: Exam) => {
    setEditingExamId(exam.id);
    setECourseId(exam.courseId || courses[0]?.id || '');
    setETitle(exam.title);
    setEDate(exam.date || getTodayStr());
    setETime(exam.time || '');
    setELocation(exam.location || '');
    setEWeightage(exam.weightage !== undefined ? String(exam.weightage) : '');
    setEResult(exam.result || '');
    setENotes(exam.notes || '');
    setIsExamModalOpen(true);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eTitle.trim() || !eDate) return;
    const weightNum = eWeightage.trim() === '' ? undefined : Number(eWeightage);
    const payload = {
      courseId: eCourseId || courses[0]?.id || '',
      title: eTitle.trim(),
      date: eDate,
      time: eTime.trim() || undefined,
      location: eLocation.trim() || undefined,
      weightage: weightNum !== undefined && !Number.isNaN(weightNum) ? weightNum : undefined,
      result: eResult.trim() || undefined,
      notes: eNotes.trim() || undefined,
    };

    if (editingExamId) {
      updateExam(editingExamId, payload);
      setFeedback({ type: 'success', message: `Updated exam "${payload.title}".` });
    } else {
      addExam(payload);
      setFeedback({ type: 'success', message: `Scheduled exam "${payload.title}".` });
    }

    setIsExamModalOpen(false);
    setEditingExamId(null);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const totalCredits = courses.reduce((sum, c) => sum + (c.credits || 0), 0);
  const trackedAttendanceCourses = courses.filter((c) => c.totalClasses > 0);
  const avgAttendancePct =
    trackedAttendanceCourses.length > 0
      ? Math.round(
          trackedAttendanceCourses.reduce((sum, c) => sum + (c.attendedClasses / c.totalClasses) * 100, 0) /
            trackedAttendanceCourses.length
        )
      : null;
  const recordedGradesCount = courses.filter((c) => Boolean(c.grade && c.grade.trim())).length;
  const sortedStudySessions = [...(studySessions || [])].sort((a, b) =>
    b.startTime.localeCompare(a.startTime)
  );

  const priorityBadgeClass = (prio: Priority) =>
    prio === 'high'
      ? 'text-rose-600 dark:text-rose-300 bg-rose-500/10 border-rose-500/20'
      : prio === 'medium'
        ? 'text-amber-600 dark:text-amber-300 bg-amber-500/10 border-amber-500/20'
        : 'text-sage-600 dark:text-sage-300 bg-sage-500/10 border-sage-500/20';

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-warm-border dark:border-warm-border-dark pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sage-500 text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-primary-text dark:text-primary-text-dark">
              Academics
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border/50 dark:border-warm-border-dark/50">
          {(['courses', 'assignments', 'exams', 'timer'] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative px-3 py-1 text-xs font-medium rounded-lg capitalize transition-quiet ${
                  isActive
                    ? 'text-sage-600 dark:text-sage-300 font-semibold'
                    : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="academics-tab-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-warm-card dark:bg-warm-card-dark shadow-subtle"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>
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

      {/* TAB 1: STUDY TIMER */}
      {activeTab === 'timer' && (
        <div className="space-y-6">
          <div className="mosaic-card p-8 text-center space-y-5 max-w-lg mx-auto border-sage-500/40">
            <h3 className="font-serif text-xl font-medium text-primary-text dark:text-primary-text-dark">
              Active Study Timer
            </h3>
            <div>
              <label className="block text-xs text-primary-secondary dark:text-primary-secondary-dark mb-2">
                Select Course
              </label>
              <select
                value={timerCourseId}
                onChange={(e) => setTimerCourseId(e.target.value)}
                disabled={courses.length === 0}
                className="w-full max-w-sm bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark font-medium focus:outline-none"
              >
                {courses.length === 0 ? (
                  <option value="">No courses added yet</option>
                ) : (
                  courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="font-mono tabular-nums text-5xl font-bold text-sage-600 dark:text-sage-300 tracking-widest my-2">
              {formatTimer(timerSeconds)}
            </div>

            <div className="max-w-sm mx-auto text-left">
              <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                Session Notes (Optional)
              </label>
              <input
                type="text"
                placeholder="Topic covered, chapters, problem sets..."
                value={timerNotes}
                onChange={(e) => setTimerNotes(e.target.value)}
                className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-center gap-3 pt-1">
              {isTimerRunning ? (
                <button
                  onClick={() => setIsTimerRunning(false)}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium shadow-subtle transition-quiet"
                >
                  <Pause className="w-4 h-4 fill-white" />
                  <span>Pause</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsTimerRunning(true)}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{timerSeconds > 0 ? 'Resume' : 'Start Session'}</span>
                </button>
              )}

              {timerSeconds > 0 && (
                <button
                  onClick={handleFinishSession}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary-text dark:bg-white text-white dark:text-black font-medium text-xs shadow-subtle transition-quiet"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Finish &amp; Record</span>
                </button>
              )}
            </div>
          </div>

          <div className="mosaic-card space-y-3">
            <div className="flex items-center justify-between border-b border-warm-border dark:border-warm-border-dark pb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-sage-600 dark:text-sage-300" />
                <h4 className="font-serif text-base font-medium text-primary-text dark:text-primary-text-dark">
                  Recent Study Sessions
                </h4>
              </div>
              <span className="text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                {sortedStudySessions.length} logged
              </span>
            </div>

            {sortedStudySessions.length === 0 ? (
              <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark py-4 text-center">
                No study sessions recorded yet. Start the timer above to log your focus time.
              </p>
            ) : (
              <div className="divide-y divide-warm-border dark:divide-warm-border-dark">
                {sortedStudySessions.slice(0, 12).map((session) => {
                  const course = courses.find((c) => c.id === session.courseId);
                  const datePart = session.startTime.slice(0, 10);
                  const timePart = new Date(session.startTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <div key={session.id} className="py-2.5 flex items-start justify-between gap-4">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sage-500/10 text-sage-600 dark:text-sage-300 font-bold">
                            {course?.code || 'Study'}
                          </span>
                          <span className="text-xs font-medium text-primary-text dark:text-primary-text-dark truncate">
                            {course?.name || 'Academic Study'}
                          </span>
                        </div>
                        {session.notes && (
                          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark truncate">
                            {session.notes}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs tabular-nums font-bold text-sage-600 dark:text-sage-300">
                          {session.durationMinutes} min
                        </div>
                        <div className="text-[10px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark">
                          {formatDateDisplay(datePart)} · {timePart}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COURSES */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mosaic-card py-3 px-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <div>
                <span className="text-primary-secondary dark:text-primary-secondary-dark text-[11px] block">
                  Total Credits
                </span>
                <span className="tabular-nums font-bold text-sm text-primary-text dark:text-primary-text-dark">
                  {totalCredits}
                </span>
              </div>
              <div className="h-6 w-px bg-warm-border dark:bg-warm-border-dark hidden sm:block" />
              <div>
                <span className="text-primary-secondary dark:text-primary-secondary-dark text-[11px] block">
                  Avg Attendance
                </span>
                <span className="tabular-nums font-bold text-sm text-sage-600 dark:text-sage-300">
                  {avgAttendancePct !== null ? `${avgAttendancePct}%` : '—'}
                </span>
              </div>
              <div className="h-6 w-px bg-warm-border dark:bg-warm-border-dark hidden sm:block" />
              <div>
                <span className="text-primary-secondary dark:text-primary-secondary-dark text-[11px] block">
                  Recorded Grades
                </span>
                <span className="tabular-nums font-bold text-sm text-primary-text dark:text-primary-text-dark">
                  {recordedGradesCount} / {courses.length}
                </span>
              </div>
            </div>

            <button
              onClick={openAddCourseModal}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course</span>
            </button>
          </div>

          {courses.length === 0 ? (
            <div className="mosaic-card p-8 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark">
              No courses yet. Click &quot;Add Course&quot; to set up your semester.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courses.map((course) => {
                const attendancePct =
                  course.totalClasses > 0
                    ? Math.round((course.attendedClasses / course.totalClasses) * 100)
                    : null;
                return (
                  <div key={course.id} className="mosaic-card space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] text-sage-600 dark:text-sage-300 font-bold">
                            {course.code}
                          </span>
                          <span className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                            {course.semester}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark truncate">
                          {course.name}
                        </h3>
                        {course.instructor && (
                          <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">
                            {course.instructor}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-xs tabular-nums px-2 py-0.5 rounded bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark">
                          {course.credits} Cr
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditCourseModal(course)}
                          className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                          title="Edit course"
                          aria-label={`Edit ${course.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCourse(course.id)}
                          className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-quiet"
                          title="Delete course"
                          aria-label={`Delete ${course.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs border-t border-warm-border dark:border-warm-border-dark pt-2.5 gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-primary-secondary dark:text-primary-secondary-dark">
                          Target:{' '}
                          <strong className="text-primary-text dark:text-primary-text-dark">
                            {course.targetGrade || 'A'}
                          </strong>
                        </span>
                        {course.grade && (
                          <span className="text-primary-secondary dark:text-primary-secondary-dark">
                            Grade:{' '}
                            <strong className="text-sage-600 dark:text-sage-300">{course.grade}</strong>
                          </span>
                        )}
                      </div>
                      <span className="text-primary-secondary dark:text-primary-secondary-dark tabular-nums">
                        {course.attendedClasses}/{course.totalClasses}{' '}
                        <strong className="text-sage-600 dark:text-sage-300">
                          ({attendancePct !== null ? `${attendancePct}%` : '—'})
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => handleAttendanceBump(course, true)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-sage-500/10 hover:bg-sage-500/20 border border-sage-500/25 text-sage-600 dark:text-sage-300 text-[11px] font-medium transition-quiet"
                      >
                        + Attended
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAttendanceBump(course, false)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark hover:bg-rose-500/10 border border-warm-border dark:border-warm-border-dark hover:border-rose-500/30 text-primary-secondary dark:text-primary-secondary-dark hover:text-rose-600 dark:hover:text-rose-300 text-[11px] font-medium transition-quiet"
                      >
                        + Missed
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={openAddAssignmentModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Assignment</span>
            </button>
          </div>

          {assignments.length === 0 ? (
            <div className="mosaic-card p-8 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark">
              No assignments yet. Add an assignment to track deadlines and grades.
            </div>
          ) : (
            <div className="divide-y divide-warm-border dark:divide-warm-border-dark border border-warm-border dark:border-warm-border-dark rounded-xl bg-warm-card dark:bg-warm-card-dark overflow-hidden">
              {assignments.map((assign) => {
                const course = courses.find((c) => c.id === assign.courseId);
                const isDone = assign.status === 'completed';
                const isEditingGrade = editingGradeId === assign.id;

                return (
                  <div
                    key={assign.id}
                    className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-quiet ${
                      isDone ? 'opacity-70 bg-warm-subtle/40 dark:bg-warm-subtle-dark/40' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleAssignment(assign)}
                        className="mt-0.5 text-sage-600 dark:text-sage-300 hover:scale-105 transition-quiet shrink-0"
                        aria-label={isDone ? `Mark ${assign.title} as todo` : `Mark ${assign.title} as completed`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 fill-sage-500/20" />
                        ) : (
                          <Circle className="w-4 h-4 text-primary-secondary dark:text-primary-secondary-dark" />
                        )}
                      </button>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-medium text-primary-text dark:text-primary-text-dark ${
                              isDone ? 'line-through text-primary-secondary dark:text-primary-secondary-dark' : ''
                            }`}
                          >
                            {assign.title}
                          </span>
                          <span
                            className={`text-[10px] capitalize px-1.5 py-0.5 rounded border ${priorityBadgeClass(
                              assign.priority
                            )}`}
                          >
                            {assign.priority}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] tabular-nums text-sage-600 dark:text-sage-300">
                          <span>{course?.code || 'Academic'}</span>
                          <span className="text-primary-secondary dark:text-primary-secondary-dark">
                            · Due {formatDateDisplay(assign.deadline)}
                          </span>
                        </div>
                        {assign.notes && (
                          <p className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                            {assign.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {isEditingGrade ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="any"
                            placeholder="Score"
                            value={gradeDraft}
                            onChange={(e) => setGradeDraft(e.target.value)}
                            className="w-16 bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2 py-1 text-xs tabular-nums text-primary-text dark:text-primary-text-dark focus:outline-none"
                          />
                          <span className="text-xs text-primary-secondary dark:text-primary-secondary-dark">/</span>
                          <input
                            type="number"
                            step="any"
                            placeholder="Max"
                            value={maxGradeDraft}
                            onChange={(e) => setMaxGradeDraft(e.target.value)}
                            className="w-16 bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2 py-1 text-xs tabular-nums text-primary-text dark:text-primary-text-dark focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveGrade(assign.id)}
                            className="p-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white transition-quiet"
                            title="Save grade"
                            aria-label="Save grade"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingGradeId(null)}
                            className="p-1.5 rounded-lg border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark transition-quiet"
                            title="Cancel"
                            aria-label="Cancel grade edit"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditingGrade(assign)}
                          className="px-2.5 py-1 rounded-lg bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-[11px] tabular-nums text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark transition-quiet"
                          title="Enter or edit grade"
                        >
                          {assign.grade !== undefined
                            ? `${assign.grade}${assign.maxGrade !== undefined ? ` / ${assign.maxGrade}` : ''}`
                            : '+ Grade'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteAssignment(assign.id)}
                        className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-quiet"
                        title="Delete assignment"
                        aria-label={`Delete ${assign.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: EXAMS */}
      {activeTab === 'exams' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={openAddExamModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium shadow-subtle transition-quiet"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Exam</span>
            </button>
          </div>

          {exams.length === 0 ? (
            <div className="mosaic-card p-8 text-center text-xs text-primary-secondary dark:text-primary-secondary-dark">
              No exams scheduled yet. Click &quot;Add Exam&quot; to log upcoming tests and results.
            </div>
          ) : (
            <div className="space-y-3">
              {exams.map((ex) => {
                const course = courses.find((c) => c.id === ex.courseId);
                return (
                  <div
                    key={ex.id}
                    className="mosaic-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] text-rose-600 dark:text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 font-bold inline-block">
                          {course?.code ? `${course.code} Exam` : 'Exam'}
                        </span>
                        {ex.weightage !== undefined && (
                          <span className="text-[10px] tabular-nums px-2 py-0.5 rounded bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark text-primary-secondary dark:text-primary-secondary-dark">
                            {ex.weightage}% Weight
                          </span>
                        )}
                        {ex.result && (
                          <span className="text-[10px] tabular-nums px-2 py-0.5 rounded bg-sage-500/10 border border-sage-500/25 text-sage-600 dark:text-sage-300 font-bold">
                            Result: {ex.result}
                          </span>
                        )}
                      </div>
                      <h4 className="font-serif text-base font-medium text-primary-text dark:text-primary-text-dark">
                        {ex.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-primary-secondary dark:text-primary-secondary-dark">
                        {ex.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {ex.location}
                          </span>
                        )}
                        {ex.notes && <span className="italic">{ex.notes}</span>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-left sm:text-right tabular-nums text-xs text-primary-secondary dark:text-primary-secondary-dark">
                        <div className="inline-flex items-center gap-1 sm:justify-end">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDateDisplay(ex.date)}</span>
                        </div>
                        {ex.time && <div className="text-[11px]">{ex.time}</div>}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditExamModal(ex)}
                          className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                          title="Edit exam"
                          aria-label={`Edit ${ex.title}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteExam(ex.id)}
                          className="p-1.5 rounded-lg text-primary-secondary dark:text-primary-secondary-dark hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-quiet"
                          title="Delete exam"
                          aria-label={`Delete ${ex.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Course Modal */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-md p-6 shadow-elevated">
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark mb-4">
              {editingCourseId ? 'Edit Course' : 'Add Course'}
            </h3>
            <form onSubmit={handleSaveCourse} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Course Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EE-301"
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Credits
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={cCredits}
                    onChange={(e) => setCCredits(Number(e.target.value))}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Course Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Course Name..."
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Instructor
                  </label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={cInstructor}
                    onChange={(e) => setCInstructor(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Semester
                  </label>
                  <input
                    type="text"
                    placeholder="Autumn 2026"
                    value={cSemester}
                    onChange={(e) => setCSemester(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Target Grade
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. A, A+, 9.0"
                    value={cTargetGrade}
                    onChange={(e) => setCTargetGrade(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Recorded Grade
                  </label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={cGrade}
                    onChange={(e) => setCGrade(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="w-1/2 py-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium"
                >
                  {editingCourseId ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Assignment Modal */}
      {isAddAssignOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-md p-6 shadow-elevated">
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark mb-4">
              Add Assignment
            </h3>
            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Assignment Title..."
                  value={aTitle}
                  onChange={(e) => setATitle(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Course
                </label>
                <select
                  value={aCourseId}
                  onChange={(e) => setACourseId(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                >
                  {courses.length === 0 ? (
                    <option value="">General Academic</option>
                  ) : (
                    courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Deadline Date
                  </label>
                  <input
                    type="date"
                    value={aDeadline}
                    onChange={(e) => setADeadline(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Priority
                  </label>
                  <select
                    value={aPriority}
                    onChange={(e) => setAPriority(e.target.value as Priority)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Submission details, rubric notes..."
                  value={aNotes}
                  onChange={(e) => setANotes(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddAssignOpen(false)}
                  className="w-1/2 py-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium"
                >
                  Create Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Exam Modal */}
      {isExamModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-2xl w-full max-w-md p-6 shadow-elevated">
            <h3 className="font-serif text-lg font-medium text-primary-text dark:text-primary-text-dark mb-4">
              {editingExamId ? 'Edit Exam' : 'Add Exam'}
            </h3>
            <form onSubmit={handleSaveExam} className="space-y-3">
              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Course
                </label>
                <select
                  value={eCourseId}
                  onChange={(e) => setECourseId(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                >
                  {courses.length === 0 ? (
                    <option value="">General Academic</option>
                  ) : (
                    courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Exam Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm Exam, Final Viva"
                  value={eTitle}
                  onChange={(e) => setETitle(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eDate}
                    onChange={(e) => setEDate(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 09:30 AM"
                    value={eTime}
                    onChange={(e) => setETime(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Room 204"
                    value={eLocation}
                    onChange={(e) => setELocation(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                    Weightage (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="any"
                    placeholder="e.g. 30"
                    value={eWeightage}
                    onChange={(e) => setEWeightage(e.target.value)}
                    className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Result (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 92/100 or A"
                  value={eResult}
                  onChange={(e) => setEResult(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-primary-secondary dark:text-primary-secondary-dark mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Syllabus chapters, allowed materials..."
                  value={eNotes}
                  onChange={(e) => setENotes(e.target.value)}
                  className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-3.5 py-2 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(false)}
                  className="w-1/2 py-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium"
                >
                  {editingExamId ? 'Save Changes' : 'Add Exam'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
