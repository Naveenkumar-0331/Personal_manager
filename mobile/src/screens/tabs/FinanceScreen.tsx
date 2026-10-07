import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { financeApi } from '../../api/financeApi';
import { FinancialAccount, FinancialTransaction, Budget } from '../../types/models';
import { GlobalQuickAddModal } from '../../components/GlobalQuickAddModal';

export const FinanceScreen = () => {
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const fetchFinance = useCallback(async () => {
    try {
      const [accs, txs, bdg] = await Promise.all([
        financeApi.getAccounts(),
        financeApi.getTransactions(),
        financeApi.getBudgets(),
      ]);
      setAccounts(accs || []);
      setTransactions(txs || []);
      setBudgets(bdg || []);
    } catch (err) {
      console.error('Failed to load finance data', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFinance();
  }, [fetchFinance]);

  if (loading) return <LoadingState message="Loading financial overview..." />;

  const totalBalance = accounts.reduce((acc, a) => acc + (a.balance || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Personal Finance</Text>
        <TouchableOpacity onPress={() => setQuickAddOpen(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Transaction</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchFinance(); }} colors={[COLORS.primary]} />}
      >
        {/* Total Net Worth / Balance Card */}
        <Card style={styles.netWorthCard}>
          <Text style={styles.netWorthLabel}>TOTAL LIQUID BALANCE / ACCOUNTS</Text>
          <Text style={styles.netWorthValue}>₹{totalBalance.toLocaleString()}</Text>
          <Text style={styles.netWorthSub}>{accounts.length} linked accounts</Text>
        </Card>

        {/* Financial Accounts List */}
        <Text style={styles.sectionTitle}>Accounts</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountsScroll}>
          {accounts.map((acc) => (
            <View key={acc.id} style={styles.accountCard}>
              <Text style={styles.accType}>{acc.accountType}</Text>
              <Text style={styles.accName}>{acc.name}</Text>
              <Text style={styles.accBalance}>₹{acc.balance.toLocaleString()}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Recent Transactions */}
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.length > 0 ? (
          transactions.slice(0, 10).map((tx) => (
            <Card key={tx.id} style={styles.txCard}>
              <View style={styles.txRow}>
                <View style={styles.txIconBox}>
                  <Text style={styles.txIcon}>{tx.transactionType === 'INCOME' ? '📈' : '📉'}</Text>
                </View>
                <View style={styles.txMain}>
                  <Text style={styles.txTitle}>{tx.description || tx.category}</Text>
                  <Text style={styles.txSub}>{tx.category} • {tx.transactionDate}</Text>
                </View>
                <Text style={[styles.txAmount, tx.transactionType === 'INCOME' ? styles.txIncome : styles.txExpense]}>
                  {tx.transactionType === 'INCOME' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                </Text>
              </View>
            </Card>
          ))
        ) : (
          <Text style={styles.emptyText}>No financial transactions recorded yet.</Text>
        )}
      </ScrollView>

      <GlobalQuickAddModal visible={quickAddOpen} onClose={() => setQuickAddOpen(false)} onSuccess={fetchFinance} />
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
  scrollContent: { padding: SPACING.md, paddingBottom: 100 },
  netWorthCard: { backgroundColor: '#181410', borderColor: COLORS.warning + '50' },
  netWorthLabel: { fontSize: 10, fontWeight: '900', color: COLORS.textMuted, letterSpacing: 1 },
  netWorthValue: { fontSize: 36, fontWeight: '900', color: COLORS.textPrimary, marginVertical: SPACING.xs },
  netWorthSub: { fontSize: 11, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  accountsScroll: { marginBottom: SPACING.sm },
  accountCard: {
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: SPACING.sm,
    width: 140,
  },
  accType: { fontSize: 9, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  accName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginVertical: 4 },
  accBalance: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary },
  txCard: { marginBottom: SPACING.xs },
  txRow: { flexDirection: 'row', alignItems: 'center' },
  txIconBox: { width: 36, height: 36, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  txIcon: { fontSize: 16 },
  txMain: { flex: 1 },
  txTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  txSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '900' },
  txIncome: { color: COLORS.success },
  txExpense: { color: COLORS.danger },
  emptyText: { color: COLORS.textMuted, fontSize: 12, fontStyle: 'italic' },
});
