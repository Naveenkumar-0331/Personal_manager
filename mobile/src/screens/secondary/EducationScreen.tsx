import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { educationApi } from '../../api/educationApi';
import { EducationCourse, StudySession, EducationExam } from '../../types/models';
import { GlobalQuickAddModal } from '../../components/GlobalQuickAddModal';

export const EducationScreen = () => {
  const [courses, setCourses] = useState<EducationCourse[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [exams, setExams] = useState<EducationExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const fetchEducation = useCallback(async () => {
    try {
      const [crs, ses, exm] = await Promise.all([
        educationApi.getCourses(),
        educationApi.getStudySessions(),
        educationApi.getExams(),
      ]);
      setCourses(crs || []);
      setSessions(ses || []);
      setExams(exm || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchEducation();
  }, [fetchEducation]);

  if (loading) return <LoadingState message="Loading education..." />;

  const totalMins = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Education & Learning</Text>
        <TouchableOpacity onPress={() => setQuickAddOpen(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Log Study</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchEducation(); }} colors={[COLORS.primary]} />}
      >
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>TOTAL STUDY TIME LOGGED</Text>
          <Text style={styles.kpiValue}>{Math.round(totalMins / 60)} hrs ({totalMins} mins)</Text>
        </Card>

        <Text style={styles.secTitle}>Courses</Text>
        {courses.map((c) => (
          <Card key={c.id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{c.title}</Text>
              <Badge label={c.status} variant="primary" />
            </View>
          </Card>
        ))}

        <Text style={styles.secTitle}>Exams</Text>
        {exams.map((e) => (
          <Card key={e.id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{e.title}</Text>
              <Badge label={e.examDate} variant="warning" />
            </View>
          </Card>
        ))}

        <Text style={styles.secTitle}>Recent Study Sessions</Text>
        {sessions.map((s) => (
          <Card key={s.id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{s.title}</Text>
              <Text style={styles.sessionMins}>{s.durationMinutes} mins</Text>
            </View>
          </Card>
        ))}
      </ScrollView>

      <GlobalQuickAddModal visible={quickAddOpen} onClose={() => setQuickAddOpen(false)} onSuccess={fetchEducation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 50, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, backgroundColor: COLORS.cardBg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderColor: COLORS.cardBorder },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  addBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.md },
  addBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  scrollContent: { padding: SPACING.md, paddingBottom: 100 },
  kpiCard: { backgroundColor: '#101418', borderColor: COLORS.accent + '50' },
  kpiLabel: { fontSize: 10, fontWeight: '900', color: COLORS.textMuted },
  kpiValue: { fontSize: 28, fontWeight: '900', color: COLORS.textPrimary, marginTop: 4 },
  secTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginTop: SPACING.md, marginBottom: SPACING.xs },
  card: { marginBottom: SPACING.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  sessionMins: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
});
