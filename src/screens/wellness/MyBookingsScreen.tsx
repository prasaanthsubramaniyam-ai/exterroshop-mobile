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
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wellnessBookingApi, WellnessBooking, BookingStatus} from '../../api/wellness';
import {WellnessStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type NavProp = NativeStackNavigationProp<WellnessStackParamList, 'MyBookings'>;

const STATUS_COLOR: Record<BookingStatus, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#3B82F6',
  COMPLETED: '#22C55E',
  REJECTED: '#EF4444',
  CANCELLED: '#9CA3AF',
  NO_SHOW: '#F97316',
};

const TABS = ['Upcoming', 'Past'] as const;

const MyBookingsScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [bookings, setBookings] = useState<WellnessBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Past'>('Upcoming');

  const load = useCallback(async () => {
    try {
      const data = await wellnessBookingApi.myBookings();
      setBookings(data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const handleCancel = useCallback((id: number) => {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel this appointment?', [
      {text: 'No', style: 'cancel'},
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await wellnessBookingApi.cancel(id);
            load();
          } catch {
            Alert.alert('Error', 'Failed to cancel booking. Please try again.');
          }
        },
      },
    ]);
  }, [load]);

  const upcoming = bookings.filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED');
  const past = bookings.filter(
    b => b.status === 'COMPLETED' || b.status === 'CANCELLED' ||
         b.status === 'REJECTED' || b.status === 'NO_SHOW',
  );
  const displayed = activeTab === 'Upcoming' ? upcoming : past;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Bookings</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('BookAppointment')}>
          <Icon name="plus" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab} {tab === 'Upcoming' ? `(${upcoming.length})` : `(${past.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{marginTop: 40}} />
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="calendar-remove-outline" size={52} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>No {activeTab.toLowerCase()} appointments</Text>
              {activeTab === 'Upcoming' && (
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => navigation.navigate('BookAppointment')}>
                  <Text style={styles.emptyBtnText}>Book an Appointment</Text>
                </TouchableOpacity>
              )}
            </View>
          }
          renderItem={({item: b}) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('BookingDetail', {bookingId: b.id})}>
              <View style={styles.cardTop}>
                <View style={styles.cardLeft}>
                  <Text style={styles.service}>{b.serviceName}</Text>
                  <Text style={styles.center}>{b.centerName}</Text>
                </View>
                <View
                  style={[styles.statusBadge, {backgroundColor: STATUS_COLOR[b.status] + '20'}]}>
                  <Text style={[styles.statusText, {color: STATUS_COLOR[b.status]}]}>
                    {b.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>

              <View style={styles.cardMeta}>
                <View style={styles.metaRow}>
                  <Icon name="account-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{b.staffName}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Icon name="calendar-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{b.bookingDate}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Icon name="clock-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{b.startTime} – {b.endTime}</Text>
                </View>
              </View>

              {b.rejectionReason && (
                <Text style={styles.rejection}>Reason: {b.rejectionReason}</Text>
              )}

              {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => handleCancel(b.id)}>
                  <Text style={styles.cancelText}>Cancel Appointment</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {padding: 4},
  title: {...Typography.h4, flex: 1, textAlign: 'center'},
  addBtn: {padding: 4},

  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundSecondary,
  },
  tabActive: {backgroundColor: Colors.primary},
  tabText: {...Typography.label, fontSize: 13, color: Colors.textSecondary},
  tabTextActive: {color: Colors.textInverse},

  list: {padding: Spacing.base, gap: Spacing.sm},

  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  cardLeft: {flex: 1},
  service: {...Typography.label},
  center: {...Typography.bodySmall, marginTop: 2},
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusText: {fontFamily: 'DMSans-Medium', fontSize: 10},
  cardMeta: {gap: 4},
  metaRow: {flexDirection: 'row', alignItems: 'center', gap: 5},
  metaText: {...Typography.bodySmall, fontSize: 12},
  rejection: {
    marginTop: Spacing.sm,
    fontSize: 12,
    fontFamily: 'DMSans-Regular',
    color: Colors.error,
  },
  cancelBtn: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.error + '60',
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: Colors.error,
  },

  empty: {alignItems: 'center', paddingTop: Spacing.huge, gap: Spacing.md},
  emptyTitle: {...Typography.bodySmall, textAlign: 'center'},
  emptyBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    marginTop: 4,
  },
  emptyBtnText: {...Typography.buttonSmall},
});

export default MyBookingsScreen;
