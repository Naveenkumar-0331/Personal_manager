import React, { useState, useEffect } from 'react';
import { InsightsSummary } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Flame, CheckCircle2, TrendingUp, Award, Target, BarChart2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

export const InsightsPage: React.FC = () => {
  const { showError } = useToast();
  const [insights, setInsights] = useState<InsightsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiRequest<InsightsSummary>('/insights')
      .then(setInsights)
      .catch((err) => showError('Failed to load insights', err.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const catData = insights?.categoryBreakdown
    ? Object.entries(insights.categoryBreakdown).map(([category, count]) => ({ category, count }))
    : [];

  const COLORS = ['#0d9488', '#6366f1', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-600" /> Productivity Insights & Analytics
        </h2>
        <p className="text-xs text-stone-500">Empirical completion rates, streaks, categories & reward trends</p>
      </div>

      {/* Streak & Core Stat Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {/* Streak */}
        <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider opacity-90">Current Streak</p>
            <Flame className="w-5 h-5 text-amber-200 fill-current" />
          </div>
          <p className="text-3xl font-extrabold mt-1">{insights?.currentStreak} Days</p>
          <p className="text-[11px] opacity-90 mt-1">Best streak: {insights?.bestStreak} days</p>
        </Card>

        {/* Completed Today */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Completed Today</p>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1">{insights?.completedToday}</p>
          <p className="text-[11px] text-stone-400 mt-1">Completion rate: {insights?.completionRateToday}%</p>
        </Card>

        {/* Completed This Week */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Completed 7 Days</p>
            <BarChart2 className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1">{insights?.completedThisWeek}</p>
          <p className="text-[11px] text-stone-400 mt-1">7-Day rate: {insights?.completionRateThisWeek}%</p>
        </Card>

        {/* Completed This Month */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Completed 30 Days</p>
            <Target className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1">{insights?.completedThisMonth}</p>
          <p className="text-[11px] text-stone-400 mt-1">30-Day rate: {insights?.completionRateThisMonth}%</p>
        </Card>
      </div>

      {/* Completion Trend Chart */}
      <Card>
        <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-4">14-Day Task Completion Trend</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={insights?.completionTrend || []}>
              <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} />
              <YAxis stroke="#888888" fontSize={11} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1c1917', color: '#fff', borderRadius: '12px', border: 'none' }}
              />
              <Line type="monotone" dataKey="count" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Category Breakdown Bar Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-4">Completed Tasks by Category</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catData}>
                <XAxis dataKey="category" stroke="#888888" fontSize={10} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', color: '#fff', borderRadius: '12px', border: 'none' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {catData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Goal Overview */}
        <Card className="flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-4">Life Goal Overview</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center bg-stone-50 dark:bg-stone-800/60 p-3 rounded-xl">
                <span className="font-semibold text-stone-600 dark:text-stone-300">Total Life Goals</span>
                <span className="font-extrabold text-stone-900 dark:text-stone-100">{insights?.totalGoals}</span>
              </div>
              <div className="flex justify-between items-center bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">Achieved Goals</span>
                <span className="font-extrabold text-emerald-700 dark:text-emerald-300">{insights?.completedGoals}</span>
              </div>
              <div className="flex justify-between items-center bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl">
                <span className="font-semibold text-amber-800 dark:text-amber-300">In-Progress Goals</span>
                <span className="font-extrabold text-amber-700 dark:text-amber-300">{insights?.inProgressGoals}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
