import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector, useDispatch} from 'react-redux';
import {RootState, AppDispatch} from '../../redux/store';
import {fetchHistoryThunk, fetchSummaryThunk} from '../../redux/slices/attendanceSlice';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const STATUS_COLOUR: Record<string, string> = {
  PRESENT:  Colors.success,
  ABSENT:   Colors.error,
  HALF_DAY: Colors.warning,
  LEAVE:    '#7C3AED',
};
const STATUS_LABEL: Record<string, string> = {
  PRESENT:  'Present',
  ABSENT:   'Absent',
  HALF_DAY: 'Half Day',
  LEAVE:    'On Leave',
};

const AttendanceScreen = () => {
  const navigation = useNavigation();
  const dispatch   = useDispatch<AppDispatch>();
  const {history, summary, loading} = useSelector((s: RootState) => s.attendance);
  const [refreshing, setRefreshing] = useState(false);

  const now = new Date();
  const [year,  setYear]  = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const load = useCallback(async () => {
    await Promise.all([
      dispatch(fetchHistoryThunk({year, month})),
      dispatch(fetchSummaryThunk({year, month})),
    ]);
  }, [dispatch, year, month]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const prevMonth = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    const n = new Date();
    if (year > n.getFullYear() || (year === n.getFullYear() && month >= n.getMonth() + 1)) return;
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '--:--';
    return new Date(iso.endsWith('Z') ? iso : iso + 'Z').toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
    });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric', month: 'short'});
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Attendance</Text>
        <View style={{width: 38}} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>

        {/* Month picker */}
        <View style={styles.monthPicker}>
          <TouchableOpacity onPress={prevMonth} style={styles.arrowBtn}>
            <Icon name="chevron-left" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{MONTH_NAMES[month - 1]} {year}</Text>
          <TouchableOpacity onPress={nextMonth} style={styles.arrowBtn}>
            <Icon name="chevron-right" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Summary cards */}
        {summary && (
          <View style={styles.summaryRow}>
            {[
              {label: 'Present',   value: summary.presentDays,     color: Colors.success},
              {label: 'Absent',    value: summary.absentDays,      color: Colors.error},
              {label: 'Half Day',  value: summary.halfDays,        color: Colors.warning},
              {label: 'Leaves',    value: summary.leaveDays,       color: '#7C3AED'},
            ].map(item => (
              <View key={item.label} style={styles.summaryCard}>
                <Text style={[styles.summaryCount, {color: item.color}]}>{item.value}</Text>
                <Text style={styles.summaryLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        )}

        {summary && (
          <View style={styles.avgRow}>
            <Icon name="clock-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.avgText}>
              Avg {summary.averageHours.toFixed(1)}h/day · {summary.totalWorkingDays} working days
            </Text>
          </View>
        )}

        {/* History list */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>Daily Log</Text>
          {loading && history.length === 0 && (
            <ActivityIndicator color={Colors.primary} style={{marginTop: Spacing.xl}} />
          )}
          {!loading && history.length === 0 && (
            <Text style={styles.empty}>No records for this month.</Text>
          )}
          {[...history].reverse().map(rec => (
            <View key={rec.id} style={styles.recRow}>
              <View style={styles.recLeft}>
                <View style={[styles.statusDot, {backgroundColor: STATUS_COLOUR[rec.status] ?? Colors.border}]} />
                <View>
                  <Text style={styles.recDate}>{formatDate(rec.date)}</Text>
                  <Text style={[styles.recStatus, {color: STATUS_COLOUR[rec.status] ?? Colors.textTertiary}]}>
                    {STATUS_LABEL[rec.status] ?? rec.status}
                  </Text>
                </View>
              </View>
              <View style={styles.recRight}>
                <Text style={styles.recTime}>{formatTime(rec.checkInTime)}</Text>
                <Text style={styles.recTimeSep}>→</Text>
                <Text style={styles.recTime}>{formatTime(rec.checkOutTime)}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  backBtn: {width: 38, height: 38, alignItems: 'center', justifyContent: 'center'},
  title: {...Typography.h4, color: Colors.textPrimary},

  monthPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  arrowBtn: {padding: 6},
  monthLabel: {...Typography.h5, color: Colors.textPrimary},

  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: 10,
    marginBottom: Spacing.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    ...Shadow.sm,
  },
  summaryCount: {...Typography.h4, fontWeight: '700'},
  summaryLabel: {...Typography.caption, color: Colors.textSecondary, marginTop: 2},

  avgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  avgText: {...Typography.bodySmall, color: Colors.textSecondary},

  listSection: {paddingHorizontal: Spacing.base},
  sectionTitle: {...Typography.h5, color: Colors.textPrimary, marginBottom: Spacing.sm},
  empty: {...Typography.body, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xl},

  recRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  recLeft:  {flexDirection: 'row', alignItems: 'center', gap: 10},
  recRight: {flexDirection: 'row', alignItems: 'center', gap: 4},
  statusDot:{width: 8, height: 8, borderRadius: 4},
  recDate:  {...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '600'},
  recStatus:{...Typography.caption, marginTop: 1, fontWeight: '500'},
  recTime:  {...Typography.caption, color: Colors.textSecondary, fontWeight: '500'},
  recTimeSep:{...Typography.caption, color: Colors.textTertiary, marginHorizontal: 2},

  bottomSpacer: {height: Spacing.xxxl},
});

export default AttendanceScreen;
