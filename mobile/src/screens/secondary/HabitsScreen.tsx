import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { habitApi } from '../../api/habitApi';
import { Habit } from '../../types/models';
import { GlobalQuickAddModal } from '../../components/GlobalQuickAddModal';

export const HabitsScreen = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const fetchHabits = useCallback(async () => {
    try {
      const data = await habitApi.getHabits();
      setHabits(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const handleLogHabit = async (id: string) => {
    try {
      await habitApi.logHabit(id, 'COMPLETED');
      fetchHabits();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const handlePauseToggle = async (id: string) => {
    try {
      await habitApi.togglePauseHabit(id);
      fetchHabits();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  if (loading) return <LoadingState message="Loading habits..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Habit Builder & Streaks</Text>
        <TouchableOpacity onPress={() => setQuickAddOpen(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Habit</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchHabits(); }} colors={[COLORS.primary]} />}
        renderItem={({ item }) => (
          <Card style={item.isPaused ? [styles.card, styles.cardPaused] : styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.habitName}>{item.name}</Text>
                {item.description && <Text style={styles.habitDesc}>{item.description}</Text>}
              </View>
              <Badge label={`🔥 ${item.currentStreak || 0}d streak`} variant="warning" />
            </View>

            <View style={styles.cardFooter}>
              <TouchableOpacity
                onPress={() => handleLogHabit(item.id)}
                disabled={item.isCompletedToday || item.isPaused}
                style={[styles.logBtn, item.isCompletedToday && styles.logDone, item.isPaused && styles.logDisabled]}
              >
                <Text style={styles.logBtnText}>{item.isCompletedToday ? '✓ Completed Today' : 'Log Daily Completion'}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => handlePauseToggle(item.id)} style={styles.pauseBtn}>
                <Text style={styles.pauseText}>{item.isPaused ? '▶ Resume' : '⏸ Pause'}</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="No habits created" message="Tap + Habit to start building a daily habit" />}
        contentContainerStyle={styles.listContent}
      />

      <GlobalQuickAddModal visible={quickAddOpen} onClose={() => setQuickAddOpen(false)} onSuccess={fetchHabits} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 50, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, backgroundColor: COLORS.cardBg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderColor: COLORS.cardBorder },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  addBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.md },
  addBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  listContent: { padding: SPACING.md, paddingBottom: 100 },
  card: { marginBottom: SPACING.sm },
  cardPaused: { opacity: 0.5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  habitName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  habitDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.md, paddingTop: SPACING.sm, borderTopWidth: 1, borderColor: COLORS.cardBorder },
  logBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.md },
  logDone: { backgroundColor: COLORS.success },
  logDisabled: { backgroundColor: COLORS.cardBorder },
  logBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  pauseBtn: { padding: SPACING.xs },
  pauseText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '700' },
});
