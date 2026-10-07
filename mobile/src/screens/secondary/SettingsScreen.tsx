import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { APP_CONFIG, API_URL } from '../../constants/config';

export const SettingsScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings & Security</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Text style={styles.label}>USER ACCOUNT</Text>
          <Text style={styles.name}>{user?.fullName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>APP & BACKEND CONFIGURATION</Text>
          <Text style={styles.info}>App Version: {APP_CONFIG.version}</Text>
          <Text style={styles.info}>API Target: {API_URL}</Text>
          <Text style={styles.info}>Storage: SecureStore (JWT Enforced)</Text>
        </Card>

        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sign Out of LifeOS</Text>
        </TouchableOpacity>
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
  label: { fontSize: 10, fontWeight: '900', color: COLORS.textMuted, letterSpacing: 1, marginBottom: 4 },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  email: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  info: { fontSize: 13, color: COLORS.textSecondary, marginVertical: 2 },
  logoutBtn: { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderWidth: 1, borderColor: COLORS.danger + '40', padding: SPACING.md, borderRadius: BORDER_RADIUS.lg, alignItems: 'center', marginTop: SPACING.md },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 14 },
});
