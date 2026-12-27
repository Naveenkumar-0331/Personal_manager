import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { rewardApi } from '../../api/rewardApi';
import { RewardWalletSummary } from '../../types/models';

export const RewardsScreen = () => {
  const [summary, setSummary] = useState<RewardWalletSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await rewardApi.getSummary();
      setSummary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) return <LoadingState message="Loading reward wallet..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reward Wallet</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchSummary(); }} colors={[COLORS.primary]} />}
      >
        <Card style={styles.card}>
          <Text style={styles.label}>AVAILABLE MONETARY BALANCE</Text>
          <Text style={styles.val}>₹{(summary?.availableMonetaryBalance || 0).toLocaleString()}</Text>
          <Text style={styles.sub}>Total Earned: ₹{(summary?.totalMonetaryEarned || 0).toLocaleString()}</Text>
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
  card: { backgroundColor: '#1C160E', borderColor: COLORS.warning + '50' },
  label: { fontSize: 10, fontWeight: '900', color: COLORS.textMuted },
  val: { fontSize: 36, fontWeight: '900', color: COLORS.textPrimary, marginVertical: 4 },
  sub: { fontSize: 12, color: COLORS.textSecondary },
});
