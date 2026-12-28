import React, { useState, useEffect } from 'react';
import { Task, Goal } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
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

  // Modals
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const fetchData = async () => {
    try {
      const [allTasks, allGoals] = await Promise.all([
        apiRequest<Task[]>('/tasks'),
        apiRequest<Goal[]>('/goals'),
      ]);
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

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Task for {format(selectedDate, 'MMM d')}
        </button>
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
              const dayTasks = tasks.filter((t) => t.dueDate === dayFormatted);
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
                    {dayTasks.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                    )}
                  </div>

                  {dayTasks.length > 0 && (
                    <p className="text-[10px] text-stone-500 mt-1 line-clamp-1">
                      {dayTasks.length} task(s)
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
