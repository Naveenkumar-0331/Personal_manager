import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { NotificationItem } from '../types/v3';
import { Bell, Check, X, AlertCircle, Info, Calendar, Award, Wallet, Clock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await v3Api.getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await v3Api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'TASK_REMINDER': return <Clock className="w-4 h-4 text-amber-500" />;
      case 'GOAL_MILESTONE': return <Award className="w-4 h-4 text-purple-500" />;
      case 'HABIT_STREAK': return <Info className="w-4 h-4 text-teal-500" />;
      case 'FINANCE_ALERT': return <Wallet className="w-4 h-4 text-emerald-500" />;
      case 'EXAM_REMINDER': return <Calendar className="w-4 h-4 text-blue-500" />;
      default: return <Info className="w-4 h-4 text-stone-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 md:p-6 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="font-bold text-stone-900 dark:text-stone-100">Notifications</h3>
            {notifications.filter(n => !n.isRead).length > 0 && (
              <span className="px-2 py-0.5 text-xs font-bold bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 rounded-full">
                {notifications.filter(n => !n.isRead).length} new
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-stone-400 text-sm">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-stone-400 text-sm">
              No notifications yet. You're all caught up!
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  n.isRead
                    ? 'bg-stone-50/50 dark:bg-stone-950/40 border-stone-200/60 dark:border-stone-800/60 text-stone-600 dark:text-stone-400'
                    : 'bg-teal-50/30 dark:bg-teal-950/20 border-teal-200/80 dark:border-teal-800/80 text-stone-900 dark:text-stone-100 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-white dark:bg-stone-800 shadow-xs border border-stone-200/60 dark:border-stone-700/60">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold truncate">{n.title}</h4>
                      <span className="text-[10px] text-stone-400 whitespace-nowrap">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs mt-1 text-stone-600 dark:text-stone-300 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="p-1 text-teal-600 hover:text-teal-700 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/40 rounded-md"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
