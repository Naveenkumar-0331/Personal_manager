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
import { taskApi } from '../../api/taskApi';
import { Task } from '../../types/models';
import { GlobalQuickAddModal } from '../../components/GlobalQuickAddModal';

export const TasksScreen = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState('TODAY');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await taskApi.getTasks(filter);
      setTasks(data || []);
    } catch (err) {
      console.error('Failed to load tasks', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleToggleTask = async (task: Task) => {
    const nextStatus = task.status === 'COMPLETED' ? 'TO_DO' : 'COMPLETED';
    try {
      await taskApi.updateTaskStatus(task.id, nextStatus);
      fetchTasks();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await taskApi.deleteTask(taskId);
            fetchTasks();
          } catch (err: any) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const filters = ['TODAY', 'UPCOMING', 'OVERDUE', 'COMPLETED', 'ALL'];

  if (loading) return <LoadingState message="Loading tasks..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tasks & Activities</Text>
        <TouchableOpacity onPress={() => setQuickAddOpen(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add Task</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterTab, filter === f && styles.filterActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task List */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchTasks(); }} colors={[COLORS.primary]} />}
        renderItem={({ item }) => (
          <Card style={styles.taskCard}>
            <View style={styles.taskRow}>
              <TouchableOpacity onPress={() => handleToggleTask(item)} style={styles.checkbox}>
                {item.status === 'COMPLETED' && <Text style={styles.checkText}>✓</Text>}
              </TouchableOpacity>
              <View style={styles.taskMain}>
                <Text style={[styles.taskTitle, item.status === 'COMPLETED' && styles.taskTitleDone]}>
                  {item.title}
                </Text>
                <Text style={styles.taskSub}>
                  {item.category} • {item.priority} {item.dueDate ? `• Due ${item.dueDate}` : ''}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteTask(item.id)} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>🗑</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="No tasks found" message={`No tasks match the filter "${filter}"`} />}
        contentContainerStyle={styles.listContent}
      />

      <GlobalQuickAddModal visible={quickAddOpen} onClose={() => setQuickAddOpen(false)} onSuccess={fetchTasks} />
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
  filterTab: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.md },
  filterActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  filterTextActive: { color: '#FFF' },
  listContent: { padding: SPACING.md, paddingBottom: 100 },
  taskCard: { marginBottom: SPACING.xs },
  taskRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: COLORS.textMuted, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  checkText: { color: COLORS.primary, fontSize: 14, fontWeight: '900' },
  taskMain: { flex: 1 },
  taskTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  taskTitleDone: { textDecorationLine: 'line-through', color: COLORS.textMuted },
  taskSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  deleteBtn: { padding: SPACING.xs },
  deleteText: { fontSize: 16 },
});
