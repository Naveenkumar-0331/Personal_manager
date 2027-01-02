import React, { useState, useEffect } from 'react';
import { Task, Goal } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { CalendarEvent, EventType, eventTypes, eventsApi, occursOn, downloadPhoneReminder } from '../lib/reminders';
import { v3Api } from '../services/v3Api';
import { Project, EducationExam } from '../types/v3';
import { Modal } from '../components/common/Modal';
import { Card } from '../components/common/Card';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { TaskQuickAddModal } from '../components/tasks/TaskQuickAddModal';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from 'date-fns';

export const CalendarPage: React.FC = () => {
  const { showError } = useToast();
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [exams, setExams] = useState<EducationExam[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const emptyReminder = { title: '', type: 'REMINDER' as EventType, time: '', notes: '', repeatsYearly: false };
  const [reminder, setReminder] = useState(emptyReminder);

  // Modals
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const fetchData = async () => {
    try {
      const [allTasks, allGoals, allEvents, allExams, allProjects] = await Promise.all([
        apiRequest<Task[]>('/tasks'),
        apiRequest<Goal[]>('/goals'),
        eventsApi.list(),
        v3Api.getExams(),
        v3Api.getProjects(),
      ]);
      setEvents(allEvents || []);
      setExams(allExams || []);
      setProjects(allProjects || []);
      setTasks(allTasks);
      setGoals(allGoals);
    } catch (err: any) {
      showError('Failed to load calendar data', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const selectedDateFormatted = format(selectedDate, 'yyyy-MM-dd');

  const selectedDateTasks = tasks.filter((t) => t.dueDate === selectedDateFormatted);
  const selectedDateGoals = goals.filter((g) => g.targetDate === selectedDateFormatted);

  const itemsOn = (day: string) => [
    ...events.filter((e) => occursOn(e, day)).map((e) => e.title),
    ...exams.filter((e) => e.examDate === day).map((e) => e.title),
    ...projects.filter((p) => p.deadline === day).map((p) => p.name),
    ...goals.filter((g) => g.targetDate === day).map((g) => g.title),
    ...tasks.filter((t) => t.dueDate === day).map((t) => t.title),
  ];
  const dayEvents = events.filter((e) => occursOn(e, selectedDateFormatted));
  const dayOther = [
    ...exams.filter((e) => e.examDate === selectedDateFormatted).map((e) => `Exam: ${e.title}`),
    ...projects.filter((p) => p.deadline === selectedDateFormatted).map((p) => `Project due: ${p.name}`),
  ];

  const saveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await eventsApi.create({ ...reminder, date: selectedDateFormatted, time: reminder.time || undefined });
      setReminder(emptyReminder);
      setIsReminderOpen(false);
      fetchData();
    } catch (err: any) {
      showError('Failed to save reminder', err.message);
    }
  };

  const deleteReminder = async (id: string) => {
    if (!window.confirm('Delete this reminder?')) return;
    try {
      await eventsApi.remove(id);
      fetchData();
    } catch (err: any) {
      showError('Failed to delete reminder', err.message);
    }
  };

  const field = 'w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm';

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-teal-600" /> Calendar & Schedule
          </h2>
          <p className="text-xs text-stone-500">Plan tasks, deadlines & goal milestones by date</p>
        </div>

        <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setIsReminderOpen(true)}
          className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-stone-900 font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Reminder for {format(selectedDate, 'MMM d')}
        </button>

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Task for {format(selectedDate, 'MMM d')}
        </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Month Calendar Grid */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
              {format(currentMonth, 'MMMM yyyy')}
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-1.5 text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="px-2.5 py-1 text-xs font-bold text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950 rounded-lg"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-1.5 text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-stone-400 mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {/* Blank cells so the 1st lands under its real weekday (grid starts on Sunday) */}
            {Array.from({ length: startOfMonth(currentMonth).getDay() }, (_, i) => (
              <div key={`blank-${i}`} aria-hidden="true" />
            ))}
            {daysInMonth.map((day) => {
              const dayFormatted = format(day, 'yyyy-MM-dd');
              const dayItems = itemsOn(dayFormatted);
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());

              return (
                <div
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={`min-h-[64px] p-2 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-teal-50 dark:bg-teal-950/80 border-teal-500 font-bold shadow-sm'
                      : isToday
                      ? 'bg-stone-100 dark:bg-stone-800 border-teal-300'
                      : 'bg-stone-50/40 dark:bg-stone-900/40 border-stone-100 dark:border-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className={isToday ? 'text-teal-600 font-extrabold' : 'text-stone-700 dark:text-stone-300'}>
                      {format(day, 'd')}
                    </span>
                    {dayItems.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                    )}
                  </div>

                  {dayItems.length > 0 && (
                    <p className="text-[10px] text-stone-500 mt-1 line-clamp-1">
                      {dayItems.length === 1 ? dayItems[0] : `${dayItems.length} items`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Selected Day Agenda */}
        <div className="space-y-4">
          <div className="toy bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-3xl p-5">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-3 mb-4">
              Agenda for {format(selectedDate, 'EEEE, MMM d')}
            </h3>

            {(dayEvents.length > 0 || dayOther.length > 0) && (
              <div className="space-y-2 mb-4">
                {dayEvents.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-2xl bg-amber-50 dark:bg-stone-800 text-xs space-y-1">
                    <p className="font-bold text-sm text-stone-900 dark:text-stone-100">{ev.title}</p>
                    <p className="text-stone-500">
                      {eventTypes[ev.type]}
                      {ev.time && ` · ${ev.time.slice(0, 5)}`}
                      {ev.repeatsYearly && ' · every year'}
                    </p>
                    {ev.notes && <p className="text-stone-500">{ev.notes}</p>}
                    <div className="flex gap-3 pt-1 font-bold">
                      <button type="button" onClick={() => downloadPhoneReminder(ev)} className="text-teal-600">Add to phone calendar</button>
                      <button type="button" onClick={() => deleteReminder(ev.id)} className="text-rose-600">Delete</button>
                    </div>
                  </div>
                ))}
                {dayOther.map((text) => (
                  <div key={text} className="p-3 rounded-2xl bg-indigo-50 dark:bg-stone-800 text-xs font-bold">{text}</div>
                ))}
              </div>
            )}

            {selectedDateTasks.length > 0 ? (
              <div className="space-y-2.5">
                {selectedDateTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={async (t) => {
                      await apiRequest(`/tasks/${t.id}/complete`, { method: 'PATCH' });
                      fetchData();
                    }}
                    onEdit={(t) => setSelectedTask(t)}
                    onDelete={async (t) => {
                      await apiRequest(`/tasks/${t.id}`, { method: 'DELETE' });
                      fetchData();
                    }}
                    onDuplicate={async (t) => {
                      await apiRequest(`/tasks/${t.id}/duplicate`, { method: 'POST' });
                      fetchData();
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400 py-6 text-center">
                No tasks scheduled for {format(selectedDate, 'MMM d')}.
              </p>
            )}

            {selectedDateGoals.length > 0 && (
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800">
                <p className="text-xs font-bold text-indigo-600 mb-2">Goal Deadlines Today</p>
                {selectedDateGoals.map((g) => (
                  <div key={g.id} className="text-xs font-semibold text-stone-800 dark:text-stone-200 bg-indigo-50 dark:bg-indigo-950/50 p-2 rounded-lg mb-1">
                    🎯 {g.title} ({g.horizon})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={isReminderOpen} onClose={() => setIsReminderOpen(false)} title="Add Reminder" subtitle={format(selectedDate, 'EEEE, d MMMM yyyy')}>
        <form onSubmit={saveReminder} className="space-y-3">
          <input required autoFocus placeholder="e.g. DIP exam, cousin's wedding, fee due" value={reminder.title} onChange={(e) => setReminder({ ...reminder, title: e.target.value })} className={field} />
          <div className="grid grid-cols-2 gap-3">
            <select aria-label="Type" value={reminder.type} onChange={(e) => setReminder({ ...reminder, type: e.target.value as EventType })} className={field}>
              {Object.entries(eventTypes).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <input aria-label="Time (optional)" type="time" value={reminder.time} onChange={(e) => setReminder({ ...reminder, time: e.target.value })} className={field} />
          </div>
          <input placeholder="Notes (optional)" value={reminder.notes} onChange={(e) => setReminder({ ...reminder, notes: e.target.value })} className={field} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={reminder.repeatsYearly} onChange={(e) => setReminder({ ...reminder, repeatsYearly: e.target.checked })} />
            Repeat every year
          </label>
          <div className="flex justify-end">
            <button type="submit" className="px-5 py-2 rounded-xl bg-teal-600 text-white font-bold text-sm">Save</button>
          </div>
        </form>
      </Modal>

      <TaskQuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onCreated={fetchData}
        initialDueDate={selectedDateFormatted}
      />

      {selectedTask && (
        <TaskDetailModal
          isOpen={!!selectedTask}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdated={fetchData}
        />
      )}
    </div>
  );
};
