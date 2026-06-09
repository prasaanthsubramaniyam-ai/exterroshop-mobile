import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wellnessBookingApi, WellnessBooking, BookingStatus} from '../../../api/wellness';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../../theme';

const STATUS_COLOR: Record<BookingStatus, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#3B82F6',
  COMPLETED: '#22C55E',
  REJECTED: '#EF4444',
  CANCELLED: '#9CA3AF',
  NO_SHOW: '#F97316',
};

const TABS = ['Upcoming', 'Pending', 'Past', 'All'] as const;
type Tab = (typeof TABS)[number];

const StaffAppointmentsScreen = () => {
  const [bookings, setBookings] = useState<WellnessBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('Upcoming');
  const [updating, setUpdating] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await wellnessBookingApi.staffBookings();
      setBookings(data ?? []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const handleAction = useCallback(
    (id: number, status: BookingStatus, reason?: string) => {
      setUpdating(id);
      wellnessBookingApi
        .updateStatus(id, status, reason)
        .then(() => load())
        .catch(() => Alert.alert('Error', 'Could not update appointment'))
        .finally(() => setUpdating(null));
    },
    [load],
  );

  const handleReject = useCallback(
    (id: number) => {
      // Cross-platform: simple confirm then reject without custom reason
      Alert.alert(
        'Reject Appointment',
        'Are you sure you want to reject this appointment?',
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Reject',
            style: 'destructive',
            onPress: () => handleAction(id, 'REJECTED'),
          },
        ],
      );
    },
    [handleAction],
  );

  const today = new Date().toISOString().slice(0, 10);

  const filtered = bookings.filter(b => {
    if (activeTab === 'Pending') {
      return b.status === 'PENDING';
    }
    if (activeTab === 'Upcoming') {
      return (b.status === 'PENDING' || b.status === 'CONFIRMED') && b.bookingDate >= today;
    }
    if (activeTab === 'Past') {
      return (
        ['COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW'].includes(b.status) ||
        b.bookingDate < today
      );
    }
    return true;
  });

  const pendingCount = bookings.filter(b => b.status === 'PENDING').length;
  const confirmedToday = bookings.filter(
    b => b.status === 'CONFIRMED' && b.bookingDate === today,
  ).length;
  const completed = bookings.filter(b => b.status === 'COMPLETED').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <Icon name="scissors-cutting" size={20} color={Colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>My Appointments</Text>
          <Text style={styles.subtitle}>Accept, complete or reject bookings</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatPill icon="clock-alert-outline" label="Pending" value={pendingCount} color="#F59E0B" />
        <StatPill icon="calendar-check-outline" label="Today" value={confirmedToday} color="#3B82F6" />
        <StatPill icon="check-circle-outline" label="Done" value={completed} color="#22C55E" />
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{marginTop: 40}} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="calendar-blank-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>No appointments here</Text>
              <Text style={styles.emptySubText}>
                {activeTab === 'Pending'
                  ? 'No new requests waiting.'
                  : 'Nothing in this list yet.'}
              </Text>
            </View>
          }
          renderItem={({item: b}) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardLeft}>
                  <View style={styles.nameRow}>
                    <Text style={styles.customerName}>{b.employeeName}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {backgroundColor: STATUS_COLOR[b.status] + '20'},
                      ]}>
                      <Text style={[styles.statusText, {color: STATUS_COLOR[b.status]}]}>
                        {b.status.replace('_', ' ')}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.serviceName}>{b.serviceName} · {b.centerName}</Text>
                  <View style={styles.metaRow}>
                    <Icon name="calendar-outline" size={13} color={Colors.textSecondary} />
                    <Text style={styles.metaText}>{b.bookingDate}</Text>
                    <Icon name="clock-outline" size={13} color={Colors.textSecondary} style={{marginLeft: 8}} />
                    <Text style={styles.metaText}>{b.startTime} – {b.endTime}</Text>
                  </View>
                  {b.notes ? (
                    <Text style={styles.notes} numberOfLines={2}>
                      Note: {b.notes}
                    </Text>
                  ) : null}
                  {b.rejectionReason ? (
                    <Text style={styles.rejection}>Rejected: {b.rejectionReason}</Text>
                  ) : null}
                </View>
              </View>

              {/* Action buttons */}
              {b.status === 'PENDING' && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.acceptBtn]}
                    disabled={updating === b.id}
                    onPress={() => handleAction(b.id, 'CONFIRMED')}>
                    <Icon name="check" size={16} color="#fff" />
                    <Text style={styles.acceptText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.rejectBtn]}
                    disabled={updating === b.id}
                    onPress={() => handleReject(b.id)}>
                    <Icon name="close" size={16} color={Colors.error} />
                    <Text style={styles.rejectText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}

              {b.status === 'CONFIRMED' && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.completeBtn]}
                    disabled={updating === b.id}
                    onPress={() => handleAction(b.id, 'COMPLETED')}>
                    <Icon name="check-all" size={16} color="#fff" />
                    <Text style={styles.completeText}>Mark Completed</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.noShowBtn]}
                    disabled={updating === b.id}
                    onPress={() => handleAction(b.id, 'NO_SHOW')}>
                    <Text style={styles.noShowText}>No Show</Text>
                  </TouchableOpacity>
                </View>
              )}

              {updating === b.id && (
                <ActivityIndicator
                  size="small"
                  color={Colors.primary}
                  style={{marginTop: Spacing.sm}}
                />
              )}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const StatPill = ({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: string;
}) => (
  <View style={[styles.statPill, {borderColor: color + '30', backgroundColor: color + '10'}]}>
    <Icon name={icon} size={20} color={color} />
    <Text style={[styles.statValue, {color}]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {flex: 1},
  title: {...Typography.h4},
  subtitle: {...Typography.caption, color: Colors.textSecondary, marginTop: 2},

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  statPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: 2,
  },
  statValue: {fontFamily: 'DMSans-Bold', fontSize: 18},
  statLabel: {...Typography.caption, color: Colors.textSecondary},

  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  tabText: {fontFamily: 'DMSans-Medium', fontSize: 11, color: Colors.textSecondary},
  tabTextActive: {color: Colors.textInverse},

  list: {padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl},

  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  cardTop: {flexDirection: 'row', alignItems: 'flex-start'},
  cardLeft: {flex: 1},
  nameRow: {flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 3},
  customerName: {...Typography.label},
  statusBadge: {paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full},
  statusText: {fontFamily: 'DMSans-Medium', fontSize: 10},
  serviceName: {...Typography.bodySmall, marginBottom: 4},
  metaRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 4},
  metaText: {...Typography.caption, color: Colors.textSecondary, marginLeft: 3},
  notes: {...Typography.caption, color: Colors.textTertiary, fontStyle: 'italic', marginTop: 2},
  rejection: {fontSize: 12, fontFamily: 'DMSans-Regular', color: Colors.error, marginTop: 4},

  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  acceptBtn: {backgroundColor: '#16a34a', borderColor: '#16a34a'},
  acceptText: {fontFamily: 'DMSans-SemiBold', fontSize: 13, color: '#fff'},
  rejectBtn: {backgroundColor: 'transparent', borderColor: Colors.error + '50'},
  rejectText: {fontFamily: 'DMSans-SemiBold', fontSize: 13, color: Colors.error},
  completeBtn: {backgroundColor: '#2563eb', borderColor: '#2563eb'},
  completeText: {fontFamily: 'DMSans-SemiBold', fontSize: 13, color: '#fff'},
  noShowBtn: {backgroundColor: 'transparent', borderColor: '#f97316' + '60'},
  noShowText: {fontFamily: 'DMSans-SemiBold', fontSize: 13, color: '#f97316'},

  empty: {
    alignItems: 'center',
    paddingTop: Spacing.huge,
    gap: Spacing.sm,
  },
  emptyText: {...Typography.label, color: Colors.textSecondary},
  emptySubText: {...Typography.caption, color: Colors.textTertiary, textAlign: 'center'},
});

export default StaffAppointmentsScreen;
