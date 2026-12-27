import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { Input } from './common/Input';
import { Button } from './common/Button';
import { taskApi } from '../api/taskApi';
import { goalApi } from '../api/goalApi';
import { habitApi } from '../api/habitApi';
import { financeApi } from '../api/financeApi';
import { healthApi } from '../api/healthApi';
import { educationApi } from '../api/educationApi';
import { projectApi } from '../api/projectApi';
import { bucketListApi } from '../api/bucketListApi';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type QuickAddType = 'TASK' | 'HABIT' | 'GOAL' | 'EXPENSE' | 'STUDY' | 'WORKOUT' | 'PROJECT' | 'BUCKET';

export const GlobalQuickAddModal: React.FC<Props> = ({ visible, onClose, onSuccess }) => {
  const [activeType, setActiveType] = useState<QuickAddType>('TASK');
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('PERSONAL');

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategory('PERSONAL');
  };

  const handleSave = async () => {
    if (!title.trim() && activeType !== 'EXPENSE') {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setLoading(true);
    try {
      if (activeType === 'TASK') {
        await taskApi.createTask({ title, category: category as any, priority: 'MEDIUM', status: 'TO_DO' });
      } else if (activeType === 'HABIT') {
        await habitApi.createHabit({ name: title, frequency: 'DAILY' });
      } else if (activeType === 'GOAL') {
        await goalApi.createGoal({ title, horizon: 'MONTHLY', status: 'IN_PROGRESS', startDate: new Date().toISOString().split('T')[0] });
      } else if (activeType === 'EXPENSE') {
        await financeApi.createTransaction({
          amount: parseFloat(amount) || 0,
          currency: 'INR',
          transactionType: 'EXPENSE',
          category: category || 'GENERAL',
          description: title || 'Expense',
          transactionDate: new Date().toISOString().split('T')[0],
          accountId: 'default-acc',
        });
      } else if (activeType === 'WORKOUT') {
        await healthApi.logHealth({
          logDate: new Date().toISOString().split('T')[0],
          logType: 'EXERCISE',
          activityName: title || 'Workout',
          durationMinutes: parseInt(amount) || 30,
        });
      } else if (activeType === 'STUDY') {
        await educationApi.logStudySession({
          title: title || 'Study Session',
          durationMinutes: parseInt(amount) || 60,
          sessionDate: new Date().toISOString(),
        });
      } else if (activeType === 'PROJECT') {
        await projectApi.createProject({ name: title, status: 'ACTIVE' });
      } else if (activeType === 'BUCKET') {
        await bucketListApi.addItem({ name: title, estimatedPrice: parseFloat(amount) || 0, currency: 'INR', status: 'WANT' });
      }

      resetForm();
      onClose();
      if (onSuccess) onSuccess();
      Alert.alert('Success', 'Item created successfully!');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  const types: { id: QuickAddType; label: string }[] = [
    { id: 'TASK', label: 'Task' },
    { id: 'HABIT', label: 'Habit' },
    { id: 'GOAL', label: 'Goal' },
    { id: 'EXPENSE', label: 'Expense' },
    { id: 'STUDY', label: 'Study' },
    { id: 'WORKOUT', label: 'Workout' },
    { id: 'PROJECT', label: 'Project' },
    { id: 'BUCKET', label: 'Wishlist' },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Quick Add to LifeOS</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Type Selector Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
            {types.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setActiveType(t.id)}
                style={[styles.tabItem, activeType === t.id && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeType === t.id && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Form */}
          <View style={styles.form}>
            <Input
              label={activeType === 'EXPENSE' ? 'Description' : 'Title / Name'}
              placeholder={`Enter ${activeType.toLowerCase()} title...`}
              value={title}
              onChangeText={setTitle}
            />

            {(activeType === 'EXPENSE' || activeType === 'BUCKET') && (
              <Input
                label="Amount / Price (₹)"
                keyboardType="numeric"
                placeholder="e.g. 500"
                value={amount}
                onChangeText={setAmount}
              />
            )}

            {(activeType === 'WORKOUT' || activeType === 'STUDY') && (
              <Input
                label="Duration (Minutes)"
                keyboardType="numeric"
                placeholder="30"
                value={amount}
                onChangeText={setAmount}
              />
            )}

            <Button title="Save Item" onPress={handleSave} loading={loading} style={{ marginTop: SPACING.md }} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeText: {
    fontSize: 20,
    color: COLORS.textMuted,
    padding: SPACING.xs,
  },
  tabScroll: {
    marginBottom: SPACING.md,
  },
  tabItem: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.background,
    marginRight: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.textPrimary,
  },
  form: {
    marginTop: SPACING.sm,
  },
});
