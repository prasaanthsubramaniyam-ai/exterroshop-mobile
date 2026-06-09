import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector, useDispatch} from 'react-redux';
import {RootState, AppDispatch} from '../../redux/store';
import {fetchTodayThunk, checkInThunk, checkOutThunk} from '../../redux/slices/attendanceSlice';
import {fetchBalancesThunk} from '../../redux/slices/leaveSlice';
import {EmsStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type NavProp = NativeStackNavigationProp<EmsStackParamList, 'EmsDashboard'>;

const WorkModeOptions = ['OFFICE', 'WFH', 'TRAVEL'] as const;

const EmsDashboardScreen = () => {
  const navigation  = useNavigation<NavProp>();
  const dispatch    = useDispatch<AppDispatch>();
  const {user}      = useSelector((s: RootState) => s.auth);
  const {today, loading: attLoading} = useSelector((s: RootState) => s.attendance);
  const {balances}  = useSelector((s: RootState) => s.leave);
  const [refreshing, setRefreshing] = React.useState(false);

  const loadAll = useCallback(async () => {
    await Promise.all([
      dispatch(fetchTodayThunk()),
      dispatch(fetchBalancesThunk()),
    ]);
  }, [dispatch]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const handleCheckIn = () => {
    Alert.alert('Work Mode', 'How are you working today?', [
      ...WorkModeOptions.map(mode => ({
        text: mode === 'OFFICE' ? 'In Office' : mode === 'WFH' ? 'Work From Home' : 'Travelling',
        onPress: () => dispatch(checkInThunk(mode)),
      })),
      {text: 'Cancel', style: 'cancel'},
    ]);
  };

  const handleCheckOut = () => {
    Alert.alert('Check Out', 'Confirm check-out for today?', [
      {text: 'Check Out', onPress: () => dispatch(checkOutThunk()), style: 'destructive'},
      {text: 'Cancel', style: 'cancel'},
    ]);
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '--:--';
    return new Date(iso.endsWith('Z') ? iso : iso + 'Z').toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
    });
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const isCheckedIn  = !!today?.checkInTime;
  const isCheckedOut = !!today?.checkOutTime;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{user?.name?.split(' ')[0] ?? 'Employee'} 👋</Text>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {(user?.name ?? 'U')[0].toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Role / Dept chip */}
        {(user?.designationTitle || user?.role) && (
          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <Icon name="briefcase-outline" size={12} color={Colors.primary} />
              <Text style={styles.chipText}>{user?.designationTitle ?? user?.role}</Text>
            </View>
            {user?.departmentName && (
              <View style={styles.chip}>
                <Icon name="office-building-outline" size={12} color={Colors.textSecondary} />
                <Text style={[styles.chipText, {color: Colors.textSecondary}]}>{user.departmentName}</Text>
              </View>
            )}
          </View>
        )}

        {/* Attendance Card */}
        <View style={styles.attCard}>
          <View style={styles.attCardHeader}>
            <Text style={styles.attCardTitle}>Today's Attendance</Text>
            {attLoading && <ActivityIndicator size="small" color={Colors.primary} />}
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeBlock}>
              <Text style={styles.timeLabel}>Check In</Text>
              <Text style={[styles.timeValue, isCheckedIn && styles.timeValueActive]}>
                {formatTime(today?.checkInTime)}
              </Text>
            </View>
            <View style={styles.timeDivider} />
            <View style={styles.timeBlock}>
              <Text style={styles.timeLabel}>Check Out</Text>
              <Text style={[styles.timeValue, isCheckedOut && styles.timeValueActive]}>
                {formatTime(today?.checkOutTime)}
              </Text>
            </View>
            {today?.hoursWorked != null && (
              <>
                <View style={styles.timeDivider} />
                <View style={styles.timeBlock}>
                  <Text style={styles.timeLabel}>Hours</Text>
                  <Text style={styles.timeValue}>{today.hoursWorked.toFixed(1)}h</Text>
                </View>
              </>
            )}
          </View>

          {today?.workMode && (
            <View style={styles.workModeBadge}>
              <Icon
                name={today.workMode === 'WFH' ? 'home-outline' : today.workMode === 'TRAVEL' ? 'airplane-outline' : 'office-building-outline'}
                size={13}
                color={Colors.primary}
              />
              <Text style={styles.workModeText}>
                {today.workMode === 'WFH' ? 'Work From Home' : today.workMode === 'TRAVEL' ? 'Travelling' : 'In Office'}
              </Text>
            </View>
          )}

          {/* Check-in / Check-out button */}
          {!isCheckedIn ? (
            <TouchableOpacity style={styles.checkBtn} onPress={handleCheckIn} activeOpacity={0.85}>
              <Icon name="login" size={18} color={Colors.textInverse} />
              <Text style={styles.checkBtnText}>Check In</Text>
            </TouchableOpacity>
          ) : !isCheckedOut ? (
            <TouchableOpacity style={[styles.checkBtn, styles.checkOutBtn]} onPress={handleCheckOut} activeOpacity={0.85}>
              <Icon name="logout" size={18} color={Colors.textInverse} />
              <Text style={styles.checkBtnText}>Check Out</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.doneRow}>
              <Icon name="check-circle-outline" size={18} color={Colors.success} />
              <Text style={styles.doneText}>Attendance marked for today</Text>
            </View>
          )}
        </View>

        {/* Leave Balances */}
        {balances.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Leave Balances</Text>
            <View style={styles.balanceGrid}>
              {balances.slice(0, 4).map(b => (
                <View key={b.leaveType.id} style={styles.balanceCard}>
                  <Text style={styles.balanceCount}>{b.remaining}</Text>
                  <Text style={styles.balanceLabel} numberOfLines={1}>{b.leaveType.name}</Text>
                  <Text style={styles.balanceUsed}>{b.used}/{b.allocated} used</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Quick Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          <View style={styles.quickGrid}>
            {[
              {icon: 'clock-check-outline',   label: 'Attendance', screen: 'Attendance', color: '#2563EB'},
              {icon: 'calendar-remove-outline', label: 'Leave',     screen: 'Leave',      color: '#D97706'},
              {icon: 'account-group-outline',  label: 'Directory', screen: 'Directory',  color: '#7C3AED'},
            ].map(item => (
              <TouchableOpacity
                key={item.screen}
                style={styles.quickCard}
                onPress={() => navigation.navigate(item.screen as 'Attendance' | 'Leave' | 'Directory')}
                activeOpacity={0.8}>
                <View style={[styles.quickIcon, {backgroundColor: item.color + '18'}]}>
                  <Icon name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.quickLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  greeting: {...Typography.bodySmall, color: Colors.textSecondary},
  name:     {...Typography.h3, color: Colors.textPrimary},
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    ...Typography.h4,
    color: Colors.textInverse,
    fontWeight: '700',
  },

  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipText: {...Typography.caption, color: Colors.primary, fontWeight: '600'},

  attCard: {
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.cardBackground,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.md,
  },
  attCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  attCardTitle: {...Typography.h5, color: Colors.textPrimary},

  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  timeBlock:  {alignItems: 'center', flex: 1},
  timeDivider:{width: 1, height: 32, backgroundColor: Colors.border},
  timeLabel:  {...Typography.caption, color: Colors.textTertiary, marginBottom: 4},
  timeValue:  {...Typography.h5, color: Colors.textSecondary, fontSize: 15},
  timeValueActive: {color: Colors.textPrimary},

  workModeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: Spacing.md,
  },
  workModeText: {...Typography.caption, color: Colors.primary, fontWeight: '500'},

  checkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.lg,
    paddingVertical: 12,
  },
  checkOutBtn: {backgroundColor: Colors.error},
  checkBtnText: {...Typography.bodySmall, color: Colors.textInverse, fontWeight: '700'},

  doneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  doneText: {...Typography.bodySmall, color: Colors.success},

  section: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  sectionTitle: {...Typography.h5, color: Colors.textPrimary, marginBottom: Spacing.sm},

  balanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  balanceCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  balanceCount: {...Typography.h2, color: Colors.primary, fontWeight: '700'},
  balanceLabel: {...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '600', marginTop: 2},
  balanceUsed:  {...Typography.caption, color: Colors.textTertiary, marginTop: 2},

  quickGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  quickCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLabel: {...Typography.caption, color: Colors.textPrimary, fontWeight: '600'},

  bottomSpacer: {height: Spacing.xxxl},
});

export default EmsDashboardScreen;
