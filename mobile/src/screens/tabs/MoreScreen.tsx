import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';

export const MoreScreen = ({ navigation }: any) => {
  const { user, logout } = useAuth();

  const sections = [
    {
      title: 'LIFE & HABITS',
      items: [
        { id: 'Habits', label: 'Habit Tracker', icon: '⚡', desc: 'Streaks, frequency & daily logs' },
        { id: 'Health', label: 'Health & Wellness', icon: '❤️', desc: 'Workouts, water, sleep & weight' },
        { id: 'Education', label: 'Education & Learning', icon: '🎓', desc: 'Courses, study logs & exams' },
        { id: 'Projects', label: 'Projects Board', icon: '📁', desc: 'Multi-task initiatives' },
      ],
    },
    {
      title: 'PLANNING & REWARDS',
      items: [
        { id: 'Calendar', label: 'Unified Calendar', icon: '📅', desc: 'Tasks, habits, exams & deadlines' },
        { id: 'Rewards', label: 'Reward Wallet', icon: '🏆', desc: 'Monetary & non-monetary rewards' },
        { id: 'BucketList', label: 'Wishlist & Bucket List', icon: '🛍️', desc: 'Personal wishlist & price savings' },
        { id: 'Insights', label: 'Analytics & Insights', icon: '📊', desc: 'Productivity trends & reports' },
      ],
    },
    {
      title: 'SYSTEM & PROFILE',
      items: [
        { id: 'Settings', label: 'Settings & Security', icon: '⚙️', desc: 'App preferences & account' },
      ],
    },
  ];

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>More Modules</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {sections.map((sec, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.secTitle}>{sec.title}</Text>
            {sec.items.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => navigation.navigate(item.id)}
                style={styles.menuItem}
              >
                <View style={styles.iconBox}>
                  <Text style={styles.iconText}>{item.icon}</Text>
                </View>
                <View style={styles.itemMain}>
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
                <Text style={styles.arrowText}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sign Out of LifeOS</Text>
        </TouchableOpacity>
      </ScrollView>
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
    borderBottomWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  userEmail: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  scrollContent: { padding: SPACING.md, paddingBottom: 100 },
  section: { marginBottom: SPACING.lg },
  secTitle: { fontSize: 11, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 1, marginBottom: SPACING.xs, marginLeft: 4 },
  menuItem: {
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  iconBox: { width: 40, height: 40, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  iconText: { fontSize: 18 },
  itemMain: { flex: 1 },
  itemLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  itemDesc: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  arrowText: { fontSize: 20, color: COLORS.textMuted, fontWeight: '900' },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.danger + '40',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 14 },
});
