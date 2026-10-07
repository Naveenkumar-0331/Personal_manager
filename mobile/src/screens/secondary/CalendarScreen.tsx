import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { taskApi } from '../../api/taskApi';
import { Task } from '../../types/models';

export const CalendarScreen = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCalendarData = useCallback(async () => {
    try {
      const data = await taskApi.getTasks('UPCOMING');
      setTasks(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  if (loading) return <LoadingState message="Loading calendar agenda..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Unified Agenda Calendar</Text>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCalendarData(); }} colors={[COLORS.primary]} />}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.row}>
              <View>
                <Text style={styles.dateText}>{item.dueDate || 'Today'}</Text>
                <Text style={styles.itemTitle}>{item.title}</Text>
              </View>
              <Badge label={item.category} variant="primary" />
            </View>
          </Card>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No upcoming agenda items scheduled.</Text>}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 50, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, backgroundColor: COLORS.cardBg, borderBottomWidth: 1, borderColor: COLORS.cardBorder },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  listContent: { padding: SPACING.md, paddingBottom: 100 },
  card: { marginBottom: SPACING.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { fontSize: 10, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  itemTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  emptyText: { color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.xl, fontSize: 13 },
});
