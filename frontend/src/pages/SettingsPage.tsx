import { todayISO } from '../lib/date';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { Card } from '../components/common/Card';
import { Settings, User, Globe, Moon, Sun, Download, Trash2, LogOut, Database, Sparkles } from 'lucide-react';
import { Theme, WeekStart } from '../types';

export const SettingsPage: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showSuccess, showError } = useToast();

  const [preferredCurrency, setPreferredCurrency] = useState(user?.preferences?.preferredCurrency || 'INR');
  const [timeZone, setTimeZone] = useState(user?.preferences?.timeZone || 'Asia/Kolkata');
  const [weekStart, setWeekStart] = useState<WeekStart>(user?.preferences?.weekStart || 'MONDAY');
  const [dailyTarget, setDailyTarget] = useState(user?.preferences?.dailyProductivityTarget || 5);
  const [isSaving, setIsSaving] = useState(false);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await apiRequest('/user/preferences', {
        method: 'PUT',
        body: JSON.stringify({
          preferredCurrency,
          timeZone,
          weekStart,
          theme,
          dailyProductivityTarget: Number(dailyTarget),
        }),
      });
      showSuccess('Preferences Saved', 'Your user preferences have been updated.');
      await refreshUser();
    } catch (err: any) {
      showError('Failed to save preferences', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadSampleData = async () => {
    if (!window.confirm('Load sample demo tasks, goals & rewards into your workspace?')) return;
    try {
      await apiRequest('/user/load-sample-data', { method: 'POST' });
      showSuccess('Sample Data Loaded', 'Demo tasks and goals added successfully.');
    } catch (err: any) {
      showError('Failed to load sample data', err.message);
    }
  };

  const handleExportData = async () => {
    try {
      const data = await apiRequest('/user/export');
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `lifeos_backup_${todayISO()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showSuccess('Data Exported', 'Downloaded backup JSON file.');
    } catch (err: any) {
      showError('Export failed', err.message);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('PERMANENT DELETION WARNING: Are you sure you want to permanently delete your account and all associated tasks, goals, rewards, and bucket list items? This action cannot be undone.')) {
      return;
    }

    try {
      await apiRequest('/user/account', { method: 'DELETE' });
      showSuccess('Account Deleted');
      logout();
    } catch (err: any) {
      showError('Failed to delete account', err.message);
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-teal-600" /> User Profile & App Settings
        </h2>
        <p className="text-xs text-stone-500">Configure theme, currency, productivity target & manage data export</p>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
            {user?.fullName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">{user?.fullName}</h3>
            <p className="text-xs text-stone-500">{user?.email}</p>
          </div>
        </div>
      </Card>

      {/* Preferences Form */}
      <Card>
        <form onSubmit={handleSavePreferences} className="space-y-4">
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-3">
            Application Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Preferred Currency
              </label>
              <select
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as Theme)}
                className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
              >
                <option value="LIGHT">Light Theme (Warm Off-White)</option>
                <option value="DARK">Dark Theme</option>
                <option value="SYSTEM">System Default</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Time Zone
              </label>
              <input
                type="text"
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                placeholder="Asia/Kolkata"
                className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Daily Productivity Target (Tasks)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={dailyTarget}
                onChange={(e) => setDailyTarget(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 transition-all"
            >
              {isSaving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </Card>

      {/* Demo & Data Export */}
      <Card className="space-y-4">
        <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-3">
          Sample Data & Backup
        </h3>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> Explore Sample Demo Data
            </h4>
            <p className="text-xs text-stone-500">Populate your workspace with sample tasks, goals, and rewards.</p>
          </div>
          <button
            onClick={handleLoadSampleData}
            className="px-4 py-2 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-xl text-xs font-bold transition-all"
          >
            Load Sample Data
          </button>
        </div>

        <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Download className="w-4 h-4 text-teal-600" /> Export All Data (JSON)
            </h4>
            <p className="text-xs text-stone-500">Download full JSON export of all your tasks, goals, wallet ledger, and wishlist.</p>
          </div>
          <button
            onClick={handleExportData}
            className="px-4 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Data
          </button>
        </div>
      </Card>

      {/* Account Danger Zone */}
      <Card className="border-rose-200/80 dark:border-rose-950/80">
        <h3 className="text-base font-bold text-rose-700 dark:text-rose-400 border-b border-rose-100 dark:border-rose-950/60 pb-3 mb-4">
          Account Management
        </h3>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">Permanent Account Deletion</h4>
            <p className="text-xs text-stone-500">Completely erase your account and all associated personal data.</p>
          </div>
          <button
            onClick={handleDeleteAccount}
            className="px-4 py-2 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Account
          </button>
        </div>
      </Card>
    </div>
  );
};
