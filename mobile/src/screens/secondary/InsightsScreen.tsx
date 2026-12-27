import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';

export const InsightsScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics & Insights</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Productivity Consistency</Text>
          <Text style={styles.cardVal}>High Execution</Text>
          <Text style={styles.cardDesc}>Tasks, Habits and Study routines are progressing steadily.</Text>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Financial Health</Text>
          <Text style={styles.cardVal}>Balanced</Text>
          <Text style={styles.cardDesc}>Net worth and monthly expenses are within configured targets.</Text>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 50, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, backgroundColor: COLORS.cardBg, borderBottomWidth: 1, borderColor: COLORS.cardBorder },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  scrollContent: { padding: SPACING.md, paddingBottom: 100 },
  card: { marginBottom: SPACING.md },
  cardTitle: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, textTransform: 'uppercase' },
  cardVal: { fontSize: 24, fontWeight: '900', color: COLORS.primary, marginVertical: 4 },
  cardDesc: { fontSize: 13, color: COLORS.textSecondary },
});
