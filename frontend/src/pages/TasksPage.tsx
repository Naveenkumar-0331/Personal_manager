import React, { useState, useEffect } from 'react';
import { Task, Category, Priority } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskQuickAddModal } from '../components/tasks/TaskQuickAddModal';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { EmptyState } from '../components/common/EmptyState';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filter & Search states
  const [activeTab, setActiveTab] = useState<string>('ALL'); // ALL, TODAY, UPCOMING, OVERDUE, COMPLETED
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');

  // Modals
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const fetchTasks = async () => {
    try {
      let query = `/tasks?filter=${activeTab}`;
      if (selectedCategory !== 'ALL') query += `&category=${selectedCategory}`;
      if (selectedPriority !== 'ALL') query += `&priority=${selectedPriority}`;
      if (searchTerm.trim()) query += `&search=${encodeURIComponent(searchTerm.trim())}`;

      const res = await apiRequest<Task[]>(query);
      setTasks(res);
    } catch (err: any) {
      showError('Failed to load tasks', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [activeTab, selectedCategory, selectedPriority, searchTerm]);

  const handleToggleComplete = async (task: Task) => {
    try {
      await apiRequest(`/tasks/${task.id}/complete`, { method: 'PATCH' });
      fetchTasks();
    } catch (err: any) {
      showError('Action failed', err.message);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    try {
      await apiRequest(`/tasks/${task.id}`, { method: 'DELETE' });
      showSuccess('Task Deleted');
      fetchTasks();
    } catch (err: any) {
      showError('Failed to delete', err.message);
    }
  };

  const handleDuplicateTask = async (task: Task) => {
    try {
      await apiRequest(`/tasks/${task.id}/duplicate`, { method: 'POST' });
      showSuccess('Task Duplicated');
      fetchTasks();
    } catch (err: any) {
      showError('Failed to duplicate', err.message);
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    } else if (sortBy === 'priority') {
      const pOrder: Record<string, number> = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      return (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0);
    } else {
      return b.createdAt.localeCompare(a.createdAt);
    }
  });

  return (
    <div className="space-y-5 pb-24 md:pb-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-teal-600" /> Task Management
          </h2>
          <p className="text-xs text-stone-500">Organize, schedule, link goals & earn completion rewards</p>
        </div>

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-stone-200/80 dark:border-stone-800">
        {[
          { id: 'ALL', label: 'All Tasks' },
          { id: 'TODAY', label: 'Today' },
          { id: 'UPCOMING', label: 'Upcoming' },
          { id: 'OVERDUE', label: 'Overdue' },
          { id: 'COMPLETED', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Filters Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        {/* Search */}
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, description or tag..."
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100"
        >
          <option value="ALL">All Categories</option>
          <option value="WORK">Work</option>
          <option value="STUDY">Study</option>
          <option value="PERSONAL">Personal</option>
          <option value="HEALTH">Health</option>
          <option value="FINANCE">Finance</option>
          <option value="OTHER">Other</option>
        </select>

        {/* Sort Select */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="w-full px-3 py-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100"
        >
          <option value="dueDate">Sort by Due Date</option>
          <option value="priority">Sort by Priority</option>
          <option value="createdAt">Sort by Creation Date</option>
        </select>
      </div>

      {/* Task List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : sortedTasks.length > 0 ? (
        <div className="space-y-2.5">
          {sortedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onEdit={(t) => setSelectedTask(t)}
              onDelete={handleDeleteTask}
              onDuplicate={handleDuplicateTask}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="Create your first task to get started or adjust your active search and category filters."
          actionLabel="Create Task"
          onAction={() => setIsQuickAddOpen(true)}
        />
      )}

      {/* Modals */}
      <TaskQuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onCreated={fetchTasks}
      />

      {selectedTask && (
        <TaskDetailModal
          isOpen={!!selectedTask}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdated={fetchTasks}
        />
      )}
    </div>
  );
};
