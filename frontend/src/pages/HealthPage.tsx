import { todayISO } from '../lib/date';
import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { HealthLog } from '../types/v3';
import { HeartPulse, Trash2, Droplets, Moon, Dumbbell, Scale, Plus, Calendar } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const HealthPage: React.FC = () => {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<HealthLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick log state
  const [logType, setLogType] = useState<'EXERCISE' | 'WATER' | 'SLEEP' | 'WEIGHT'>('EXERCISE');
  const [activityName, setActivityName] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [waterMl, setWaterMl] = useState(500);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [weightKg, setWeightKg] = useState(70.0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchHealthData();
  }, []);

  const fetchHealthData = async () => {
    try {
      const l = await v3Api.getHealthLogs();
      setLogs(l || []);
    } catch (err) {
      console.error('Failed to load health data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogHealth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.logHealth({
        logDate: todayISO(),
        logType,
        workoutType: logType === 'EXERCISE' ? activityName || 'Exercise' : undefined,
        durationMinutes: logType === 'EXERCISE' ? durationMinutes : undefined,
        waterMl: logType === 'WATER' ? waterMl : undefined,
        sleepHours: logType === 'SLEEP' ? sleepHours : undefined,
        weightKg: logType === 'WEIGHT' ? weightKg : undefined,
        notes,
      });
      showToast('Health activity logged successfully', 'success');
      setActivityName('');
      setNotes('');
      fetchHealthData();
    } catch (err) {
      showToast('Failed to log health data', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await v3Api.deleteHealthLog(id);
      fetchHealthData();
    } catch (err) {
      showToast('Failed to delete entry', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const todayLogs = logs.filter(l => l.logDate === todayISO());
  const workoutMins = todayLogs.filter(l => l.logType === 'EXERCISE').reduce((acc, l) => acc + (l.durationMinutes || 0), 0);
  const totalWater = todayLogs.filter(l => l.logType === 'WATER').reduce((acc, l) => acc + (l.waterMl || 0), 0);
  const sleepHrs = todayLogs.filter(l => l.logType === 'SLEEP').reduce((acc, l) => acc + (l.sleepHours || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 hero toy bg-teal-600 p-6 md:p-8 rounded-3xl text-white">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Health & Physical Wellness</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">Health & Wellness Tracker</h1>
          <p className="text-stone-300 text-xs md:text-sm max-w-xl">
            Track daily physical exercise, water intake, sleep patterns, and weight progression.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Dumbbell className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Exercise Today</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100">{workoutMins} <span className="text-xs font-normal text-stone-400">mins</span></p>
          </div>
        </div>

        <div className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Water Intake</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100">{totalWater} <span className="text-xs font-normal text-stone-400">mL</span></p>
          </div>
        </div>

        <div className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
            <Moon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Sleep Duration</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100">{sleepHrs} <span className="text-xs font-normal text-stone-400">hrs</span></p>
          </div>
        </div>
      </div>

      {/* Grid: Log Form + Log History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Log Form */}
        <div className="toy lg:col-span-1 bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">Log Health Metric</h3>

          <form onSubmit={handleLogHealth} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Metric Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['EXERCISE', 'WATER', 'SLEEP', 'WEIGHT'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLogType(t)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      logType === t
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {logType === 'EXERCISE' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Activity Name</label>
                  <input
                    type="text"
                    value={activityName}
                    onChange={(e) => setActivityName(e.target.value)}
                    placeholder="Running, Gym, Yoga..."
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                  />
                </div>
              </div>
            )}

            {logType === 'WATER' && (
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Volume (mL)</label>
                <input
                  type="number"
                  step="100"
                  value={waterMl}
                  onChange={(e) => setWaterMl(Number(e.target.value))}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>
            )}

            {logType === 'SLEEP' && (
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Sleep Duration (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>
            )}

            {logType === 'WEIGHT' && (
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all"
            >
              Log Entry
            </button>
          </form>
        </div>

        {/* History Log Table */}
        <div className="toy lg:col-span-2 bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">Recent Health Logs</h3>

          {logs.length > 0 ? (
            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/40 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-xl bg-white dark:bg-stone-800 shadow-xs text-emerald-600">
                      {log.logType === 'EXERCISE' && <Dumbbell className="w-4 h-4" />}
                      {log.logType === 'WATER' && <Droplets className="w-4 h-4 text-blue-500" />}
                      {log.logType === 'SLEEP' && <Moon className="w-4 h-4 text-purple-500" />}
                      {log.logType === 'WEIGHT' && <Scale className="w-4 h-4 text-amber-500" />}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                        {log.workoutType || log.logType}
                      </h4>
                      <p className="text-[11px] text-stone-400">
                        {log.logDate} {log.notes && `• ${log.notes}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-bold text-sm text-stone-800 dark:text-stone-200">
                    {log.durationMinutes && `${log.durationMinutes} mins`}
                    {log.waterMl && `${log.waterMl} mL`}
                    {log.sleepHours && `${log.sleepHours} hrs`}
                    {log.weightKg && `${log.weightKg} kg`}
                  </div>
                  <button type="button" onClick={() => handleDelete(log.id)} aria-label="Delete entry" className="p-2 text-stone-400 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-stone-400 text-xs">
              No health entries recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
