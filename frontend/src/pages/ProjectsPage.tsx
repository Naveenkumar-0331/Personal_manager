import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { Project } from '../types/v3';
import { Task } from '../types';
import { apiRequest } from '../services/api';
import { FolderKanban, Plus, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ProjectsPage: React.FC = () => {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');

  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState<Record<string, string>>({});
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const [data, allTasks] = await Promise.all([v3Api.getProjects(), apiRequest<Task[]>('/tasks')]);
      setTasks(allTasks || []);
      setProjects(data || []);
    } catch (err) {
      console.error('Failed to load projects', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.createProject({ name, description, priority, status: 'ACTIVE', deadline: deadline || undefined });
      setDeadline('');
      showToast('Project created', 'success');
      setName('');
      setDescription('');
      setIsModalOpen(false);
      fetchProjects();
    } catch (err) {
      showToast('Failed to create project', 'error');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('Delete this project? Its tasks are kept.')) return;
    try {
      await v3Api.deleteProject(id);
      fetchProjects();
    } catch (err) {
      showToast('Failed to delete project', 'error');
    }
  };

  const addTask = async (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    const title = newTask[projectId]?.trim();
    if (!title) return;
    try {
      await apiRequest('/tasks', { method: 'POST', body: JSON.stringify({ title, projectId }) });
      setNewTask({ ...newTask, [projectId]: '' });
      fetchProjects();
    } catch (err) {
      showToast('Failed to add task', 'error');
    }
  };

  const toggleTask = async (id: string) => {
    try {
      await apiRequest(`/tasks/${id}/complete`, { method: 'PATCH' });
      fetchProjects();
    } catch (err) {
      showToast('Failed to update task', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 hero toy bg-teal-600 p-6 md:p-8 rounded-3xl text-white">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Lightweight Project Management</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">Project Board</h1>
          <p className="text-stone-300 text-xs md:text-sm max-w-xl">
            Organize complex multi-task initiatives connected to high-level goals and individual tasks.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="toy p-6 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-lg">{project.name}</h3>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 uppercase">
                  {project.status}
                </span>
              </div>
              {project.description && (
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-2">{project.description}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-stone-600 dark:text-stone-300">
                <span>Progress</span>
                <span>{project.progressPercentage || 0}% ({project.completedTasks || 0}/{project.totalTasks || 0} tasks)</span>
              </div>
              <div className="w-full bg-stone-100 dark:bg-stone-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${project.progressPercentage || 0}%` }}
                ></div>
              </div>
            </div>
            <div className="space-y-2">
              {project.deadline && <p className="text-xs font-bold text-stone-500">Due {project.deadline}</p>}
              {tasks.filter((t) => t.projectId === project.id).map((t) => (
                <label key={t.id} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={t.status === 'COMPLETED'} onChange={() => toggleTask(t.id)} />
                  <span className={t.status === 'COMPLETED' ? 'line-through text-stone-400' : ''}>{t.title}</span>
                </label>
              ))}
              <form onSubmit={(e) => addTask(e, project.id)} className="flex gap-2">
                <input
                  value={newTask[project.id] || ''}
                  onChange={(e) => setNewTask({ ...newTask, [project.id]: e.target.value })}
                  placeholder="Add a step, e.g. Finish module 1"
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs"
                />
                <button type="submit" className="px-3 rounded-xl bg-purple-600 text-white text-xs font-bold">Add</button>
              </form>
            </div>
              <button type="button" onClick={() => handleDeleteProject(project.id)} className="mt-3 text-xs font-bold text-rose-600">
                Delete project
              </button>
          </div>
        ))}
      </div>

      {/* New Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="toy w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">Create New Project</h3>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. LifeOS V3 Upgrade"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Deadline (optional)</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 text-white font-bold text-sm shadow-md"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
