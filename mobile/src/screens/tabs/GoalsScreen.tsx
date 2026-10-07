import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { goalApi } from '../../api/goalApi';
import { Goal } from '../../types/models';
import { GlobalQuickAddModal } from '../../components/GlobalQuickAddModal';

export const GoalsScreen = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [horizon, setHorizon] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const fetchGoals = useCallback(async () => {
    try {
      const data = await goalApi.getGoals(horizon);
      setGoals(data || []);
    } catch (err) {
      console.error('Failed to load goals', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [horizon]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const horizons = ['ALL', 'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'LIFETIME'];

  if (loading) return <LoadingState message="Loading your goals..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Goals & Horizons</Text>
        <TouchableOpacity onPress={() => setQuickAddOpen(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ New Goal</Text>
        </TouchableOpacity>
      </View>

      {/* Horizon Filter Tabs */}
      <View style={styles.filterContainer}>
        {horizons.map((h) => (
          <TouchableOpacity
            key={h}
            onPress={() => setHorizon(h === 'ALL' ? undefined : h)}
            style={[styles.filterTab, (h === 'ALL' ? !horizon : horizon === h) && styles.filterActive]}
          >
            <Text style={[styles.filterText, (h === 'ALL' ? !horizon : horizon === h) && styles.filterTextActive]}>{h}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={goals}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchGoals(); }} colors={[COLORS.primary]} />}
        renderItem={({ item }) => {
          const progress = item.calculatedProgress || 0;
          return (
            <Card style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalTitle}>{item.title}</Text>
                <Badge label={item.horizon} variant="primary" />
              </View>
              {item.description && <Text style={styles.goalDesc}>{item.description}</Text>}

              <View style={styles.progressContainer}>
                <View style={styles.progressRow}>
                  <Text style={styles.progressLabel}>Progress</Text>
                  <Text style={styles.progressPct}>{Math.round(progress)}%</Text>
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState title="No goals found" message="Tap + New Goal to define a life goal" />}
        contentContainerStyle={styles.listContent}
      />

      <GlobalQuickAddModal visible={quickAddOpen} onClose={() => setQuickAddOpen(false)} onSuccess={fetchGoals} />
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
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  addBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.md },
  addBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  filterContainer: { flexDirection: 'row', padding: SPACING.sm, backgroundColor: COLORS.cardBg, gap: SPACING.xs },
  filterTab: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.md },
  filterActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  filterTextActive: { color: '#FFF' },
  listContent: { padding: SPACING.md, paddingBottom: 100 },
  goalCard: { marginBottom: SPACING.sm },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  goalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, flex: 1, marginRight: SPACING.sm },
  goalDesc: { fontSize: 12, color: COLORS.textSecondary, marginVertical: SPACING.xs },
  progressContainer: { marginTop: SPACING.sm },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  progressPct: { fontSize: 11, color: COLORS.primary, fontWeight: '800' },
  progressBar: { height: 8, backgroundColor: COLORS.cardBorder, borderRadius: BORDER_RADIUS.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.full },
});
