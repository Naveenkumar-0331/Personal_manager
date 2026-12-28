import { nowLocalISO } from '../lib/date';
import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { EducationSubject, EducationCourse, StudySession, EducationExam } from '../types/v3';
import { BookOpen, GraduationCap, Clock, Calendar, Plus, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const EducationPage: React.FC = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState<EducationSubject[]>([]);
  const [courses, setCourses] = useState<EducationCourse[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [exams, setExams] = useState<EducationExam[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [activeTab, setActiveTab] = useState<'COURSES' | 'EXAMS' | 'SESSIONS'>('COURSES');
  const [modalType, setModalType] = useState<'SUBJECT' | 'COURSE' | 'EXAM' | 'SESSION' | null>(null);
  
  const [subjectName, setSubjectName] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [durationMins, setDurationMins] = useState(60);

  useEffect(() => {
    fetchEducationData();
  }, []);

  const fetchEducationData = async () => {
    try {
      const [sub, crs, ses, exm] = await Promise.all([
        v3Api.getSubjects(),
        v3Api.getCourses(),
        v3Api.getStudySessions(),
        v3Api.getExams(),
      ]);
      setSubjects(sub || []);
      setCourses(crs || []);
      setSessions(ses || []);
      setExams(exm || []);
    } catch (err) {
      console.error('Failed to load education data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.createSubject({ name: subjectName });
      showToast('Subject created', 'success');
      setSubjectName('');
      setModalType(null);
      fetchEducationData();
    } catch (err) {
      showToast('Failed to create subject', 'error');
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.createCourse({ title: courseTitle });
      showToast('Course created', 'success');
      setCourseTitle('');
      setModalType(null);
      fetchEducationData();
    } catch (err) {
      showToast('Failed to create course', 'error');
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.createExam({ title: examTitle, examDate });
      showToast('Exam added', 'success');
      setExamTitle('');
      setExamDate('');
      setModalType(null);
      fetchEducationData();
    } catch (err) {
      showToast('Failed to create exam', 'error');
    }
  };

  const handleLogSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.logStudySession({
        startTime: nowLocalISO(),
        durationMinutes: durationMins,
        notes: sessionTitle || 'Study Session',
      });
      showToast('Study session logged!', 'success');
      setSessionTitle('');
      setModalType(null);
      fetchEducationData();
    } catch (err) {
      showToast('Failed to log study session', 'error');
    }
  };

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      fetchEducationData();
    } catch (err: any) {
      showToast(err.message || 'That did not work', 'error');
    }
  };

  const remove = (label: string, action: () => Promise<unknown>) => {
    if (window.confirm(`Delete this ${label}?`)) run(action);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalStudyMinutes = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 hero toy bg-teal-600 p-6 md:p-8 rounded-3xl text-white">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Education & Skill Acquisition</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">Education & Learning Center</h1>
          <p className="text-stone-300 text-xs md:text-sm max-w-xl">
            Track subjects, ongoing online courses, study session logs, and upcoming academic or professional exams.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setModalType('SESSION')}
            className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <Clock className="w-4 h-4" />
            <span>Log Study</span>
          </button>
          <button
            onClick={() => setModalType('COURSE')}
            className="px-4 py-2.5 rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
          <button
            onClick={() => setModalType('EXAM')}
            className="px-4 py-2.5 rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Add Exam</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Total Study Time</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100">{Math.round(totalStudyMinutes / 60)} <span className="text-xs font-normal text-stone-400">hours ({totalStudyMinutes} mins)</span></p>
          </div>
        </div>

        <div className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Active Courses</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100">{courses.length} <span className="text-xs font-normal text-stone-400">courses</span></p>
          </div>
        </div>

        <div className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Upcoming Exams</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100">{exams.filter(e => !e.isCompleted).length} <span className="text-xs font-normal text-stone-400">exams</span></p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
        {(['COURSES', 'EXAMS', 'SESSIONS'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === t
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'COURSES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <div key={c.id} className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">{c.title}</h3>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">{c.status}</span>
              </div>
              <p className="text-xs text-stone-400">{c.provider || 'Self-paced'} · {c.progress}% done</p>
              <div className="flex items-center gap-2">
                <button onClick={() => run(() => v3Api.updateCourseProgress(c.id, c.progress - 10))} className="px-3 py-1.5 rounded-xl border-2 border-stone-200 dark:border-stone-700 text-xs font-bold">-10%</button>
                <button onClick={() => run(() => v3Api.updateCourseProgress(c.id, c.progress + 10))} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold">+10%</button>
                <button onClick={() => remove('course', () => v3Api.deleteCourse(c.id))} className="ml-auto text-xs font-bold text-rose-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'EXAMS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((e) => (
            <div key={e.id} className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">{e.title}</h3>
                <p className="text-xs text-stone-400 mt-1">Exam Date: {e.examDate}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${e.isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                {e.isCompleted ? 'Completed' : 'Upcoming'}
              </span>
              <div className="flex flex-col items-end gap-1">
                <button onClick={() => run(() => v3Api.toggleExam(e.id))} className="text-xs font-bold text-blue-600">{e.isCompleted ? 'Reopen' : 'Mark done'}</button>
                <button onClick={() => remove('exam', () => v3Api.deleteExam(e.id))} className="text-xs font-bold text-rose-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'SESSIONS' && (
        <div className="space-y-2">
          {sessions.map((s) => (
            <div key={s.id} className="toy p-4 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100">{s.notes || s.subjectName}</h4>
                <p className="text-xs text-stone-400">{new Date(s.startTime).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm text-blue-600">{s.durationMinutes} mins</span>
                <button onClick={() => remove('session', () => v3Api.deleteStudySession(s.id))} className="text-xs font-bold text-rose-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Modal */}
      {modalType === 'COURSE' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold">Add New Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <input
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Course Title"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Exam Modal */}
      {modalType === 'EXAM' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold">Add Exam</h3>
            <form onSubmit={handleCreateExam} className="space-y-4">
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Exam name"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
              />
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Modal */}
      {modalType === 'SESSION' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold">Log Study Session</h3>
            <form onSubmit={handleLogSession} className="space-y-4">
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Session Topic / Title"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
              />
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  value={durationMins}
                  onChange={(e) => setDurationMins(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Log Session</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
