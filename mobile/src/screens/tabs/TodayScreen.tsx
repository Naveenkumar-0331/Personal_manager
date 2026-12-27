import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { dashboardApi } from '../../api/dashboardApi';
import { habitApi } from '../../api/habitApi';
import { LifeOsV3Dashboard } from '../../types/models';
import { GlobalQuickAddModal } from '../../components/GlobalQuickAddModal';
import { NotificationCenterModal } from '../../components/NotificationCenterModal';

export const TodayScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<LifeOsV3Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await dashboardApi.getUnifiedDashboard();
      setDashboard(data);
    } catch (err) {
      console.error('Failed to load today dashboard', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleToggleHabit = async (habitId: string) => {
    try {
      await habitApi.logHabit(habitId, 'COMPLETED');
      fetchDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <LoadingState message="Loading your Command Center..." />;
  }

  const score = dashboard?.productivityScore || 0;
  const breakdown = dashboard?.scoreBreakdown;

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.fullName || 'LifeOS User'}</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setNotifOpen(true)} style={styles.iconBtn}>
            <Text style={styles.iconText}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setQuickAddOpen(true)} style={styles.quickAddHeaderBtn}>
            <Text style={styles.quickAddHeaderText}>+ Quick Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDashboard(); }} colors={[COLORS.primary]} />}
      >
        {/* Productivity Score Banner */}
        <Card style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <Text style={styles.scoreLabel}>DAILY PRODUCTIVITY SCORE</Text>
            <Badge label="Transparent Formula" variant="primary" />
          </View>

          <View style={styles.scoreRow}>
            <Text style={styles.scoreValue}>{score}</Text>
            <Text style={styles.scoreTotal}> / 100</Text>
          </View>
          <Text style={styles.scoreExplanation}>
            {breakdown?.explanation || 'Tasks (35%) + Habits (35%) + Study (15%) + Health (15%)'}
          </Text>

          {/* Breakdown Bars */}
          <View style={styles.breakdownContainer}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownText}>Tasks ({breakdown?.taskScoreComponent || 0}/35)</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((breakdown?.taskScoreComponent || 0) / 35) * 100}%`, backgroundColor: COLORS.primary }]} />
              </View>
            </View>

            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownText}>Habits ({breakdown?.habitScoreComponent || 0}/35)</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((breakdown?.habitScoreComponent || 0) / 35) * 100}%`, backgroundColor: COLORS.accent }]} />
              </View>
            </View>
          </View>
        </Card>

        {/* Module KPI Tiles Grid */}
        <View style={styles.kpiGrid}>
          <TouchableOpacity onPress={() => navigation.navigate('Tasks')} style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Tasks Today</Text>
            <Text style={styles.kpiValue}>
              {dashboard?.tasksCompletedToday || 0} <Text style={styles.kpiSub}>/ {dashboard?.totalTasksToday || 0}</Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('More', { screen: 'Habits' })} style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Habits Done</Text>
            <Text style={styles.kpiValue}>
              {dashboard?.habitsCompletedToday || 0} <Text style={styles.kpiSub}>/ {dashboard?.totalActiveHabits || 0}</Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('More', { screen: 'Education' })} style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Study Time</Text>
            <Text style={styles.kpiValue}>{dashboard?.studyMinutesToday || 0}m</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Finance')} style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Net Worth</Text>
            <Text style={styles.kpiValue}>₹{(dashboard?.netWorth || 0).toLocaleString()}</Text>
          </TouchableOpacity>
        </View>

        {/* Today Habits Checklist */}
        <Text style={styles.sectionTitle}>Today Habits Checklist</Text>
        {dashboard?.todayHabits && dashboard.todayHabits.length > 0 ? (
          dashboard.todayHabits.map((habit) => (
            <TouchableOpacity
              key={habit.id}
              onPress={() => handleToggleHabit(habit.id)}
              style={[styles.habitItem, habit.isCompletedToday && styles.habitCompleted]}
            >
              <View style={styles.habitLeft}>
                <View style={[styles.checkbox, habit.isCompletedToday && styles.checkboxChecked]}>
                  {habit.isCompletedToday && <Text style={styles.checkText}>✓</Text>}
                </View>
                <Text style={[styles.habitTitle, habit.isCompletedToday && styles.habitTextDone]}>{habit.name}</Text>
              </View>
              <Badge label={`🔥 ${habit.currentStreak || 0}d`} variant="warning" />
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.emptyText}>No habits scheduled for today.</Text>
        )}

        {/* Priority Today Tasks */}
        <Text style={styles.sectionTitle}>Priority Tasks Today</Text>
        {dashboard?.todayTasks && dashboard.todayTasks.length > 0 ? (
          dashboard.todayTasks.slice(0, 4).map((task) => (
            <Card key={task.id} style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Badge label={task.status} variant={task.status === 'COMPLETED' ? 'success' : 'warning'} />
              </View>
              <Text style={styles.taskSub}>{task.category} • {task.priority}</Text>
            </Card>
          ))
        ) : (
          <Text style={styles.emptyText}>All today's tasks completed!</Text>
        )}
      </ScrollView>

      {/* Modals */}
      <GlobalQuickAddModal visible={quickAddOpen} onClose={() => setQuickAddOpen(false)} onSuccess={fetchDashboard} />
      <NotificationCenterModal visible={notifOpen} onClose={() => setNotifOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.cardBg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  greeting: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  userName: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  iconBtn: { padding: SPACING.xs, marginRight: SPACING.xs },
  iconText: { fontSize: 20 },
  quickAddHeaderBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
  },
  quickAddHeaderText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 12 },
  scrollContent: { padding: SPACING.md, paddingBottom: 100 },
  scoreCard: { backgroundColor: '#141210', borderColor: COLORS.primary + '50' },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scoreLabel: { fontSize: 10, fontWeight: '900', color: COLORS.textMuted, letterSpacing: 1 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', marginVertical: SPACING.xs },
  scoreValue: { fontSize: 42, fontWeight: '900', color: COLORS.textPrimary },
  scoreTotal: { fontSize: 16, fontWeight: '700', color: COLORS.textMuted },
  scoreExplanation: { fontSize: 11, color: COLORS.textSecondary, marginBottom: SPACING.sm },
  breakdownContainer: { gap: SPACING.xs },
  breakdownItem: { flexDirection: 'column' },
  breakdownText: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  progressBar: { height: 6, backgroundColor: COLORS.cardBorder, borderRadius: BORDER_RADIUS.full, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: BORDER_RADIUS.full },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginVertical: SPACING.md },
  kpiTile: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' },
  kpiValue: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary, marginTop: 4 },
  kpiSub: { fontSize: 12, fontWeight: '400', color: COLORS.textMuted },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  habitItem: {
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  habitCompleted: { opacity: 0.6 },
  habitLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  habitTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  habitTextDone: { textDecorationLine: 'line-through' },
  taskCard: { marginBottom: SPACING.xs },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, flex: 1, marginRight: SPACING.sm },
  taskSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  emptyText: { color: COLORS.textMuted, fontSize: 12, fontStyle: 'italic', marginVertical: SPACING.xs },
});
