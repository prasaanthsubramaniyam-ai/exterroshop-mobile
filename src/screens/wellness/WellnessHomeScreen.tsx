import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {wellnessBookingApi, WellnessBooking} from '../../api/wellness';
import {WellnessStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type NavProp = NativeStackNavigationProp<WellnessStackParamList, 'WellnessHome'>;

const STATUS_COLOR: Record<string, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#3B82F6',
  COMPLETED: '#22C55E',
  REJECTED: '#EF4444',
  CANCELLED: '#9CA3AF',
  NO_SHOW: '#F97316',
};

const WellnessHomeScreen = () => {
  const navigation = useNavigation<NavProp>();
  const {user} = useSelector((state: RootState) => state.auth);
  const isStaff = user?.role === 'STAFF';
  const isAdmin = user?.role === 'SUPER_ADMIN';
  const [bookings, setBookings] = useState<WellnessBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      let data: WellnessBooking[];
      if (isAdmin) {
        data = await wellnessBookingApi.allBookings();
      } else if (isStaff) {
        data = await wellnessBookingApi.staffBookings();
      } else {
        data = await wellnessBookingApi.myBookings();
      }
      setBookings(data ?? []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isStaff]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const upcoming = bookings.filter(
    b => b.status === 'PENDING' || b.status === 'CONFIRMED',
  );
  const pending = bookings.filter(b => b.status === 'PENDING').length;
  const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length;
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = bookings.filter(b => b.bookingDate === today).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Beauty Services</Text>
            <Text style={styles.subtitle}>
              {isAdmin
                ? 'Admin Overview'
                : isStaff
                ? `Hi, ${user?.name?.split(' ')[0] ?? 'Staff'}`
                : `Hi, ${user?.name?.split(' ')[0] ?? 'there'}`}
            </Text>
          </View>
          <View style={styles.iconBadge}>
            <Icon name="scissors-cutting" size={22} color={Colors.primary} />
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard icon="calendar-multiple" label="Total" value={bookings.length} color={Colors.primary} />
          <StatCard icon="clock-outline" label="Pending" value={pending} color="#F59E0B" />
          <StatCard icon="check-circle-outline" label="Confirmed" value={confirmed} color="#22C55E" />
          <StatCard icon="calendar-today" label="Today" value={todayCount} color="#8B5CF6" />
        </View>

        {/* Hero / CTA */}
        {isStaff ? (
          <TouchableOpacity
            style={styles.heroCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('StaffAppointments')}>
            <View style={styles.heroLeft}>
              <Text style={styles.heroTitle}>My Appointments</Text>
              <Text style={styles.heroDesc}>
                View, accept, complete or reject your bookings
              </Text>
              <View style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>Manage Now</Text>
                <Icon name="arrow-right" size={16} color={Colors.textInverse} />
              </View>
            </View>
            <Icon name="calendar-check" size={64} color="rgba(255,255,255,0.25)" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.heroCard}
            activeOpacity={0.9}
            onPress={() =>
              isAdmin
                ? navigation.navigate('MyBookings')
                : navigation.navigate('BookAppointment')
            }>
            <View style={styles.heroLeft}>
              <Text style={styles.heroTitle}>
                {isAdmin ? 'All Bookings' : 'Book a Session'}
              </Text>
              <Text style={styles.heroDesc}>
                {isAdmin
                  ? 'Browse and manage all appointments'
                  : 'Choose a service at your preferred center'}
              </Text>
              <View style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>
                  {isAdmin ? 'View Bookings' : 'Get Started'}
                </Text>
                <Icon name="arrow-right" size={16} color={Colors.textInverse} />
              </View>
            </View>
            <Icon name="calendar-check" size={64} color="rgba(255,255,255,0.25)" />
          </TouchableOpacity>
        )}

        {/* Quick actions */}
        <View style={styles.actionsRow}>
          {isStaff ? (
            <>
              <QuickAction
                icon="format-list-checks"
                label="My Appointments"
                onPress={() => navigation.navigate('StaffAppointments')}
              />
              <QuickAction
                icon="clock-alert-outline"
                label={`${pending} Pending`}
                onPress={() => navigation.navigate('StaffAppointments')}
              />
            </>
          ) : (
            <>
              <QuickAction
                icon="calendar-text"
                label={isAdmin ? 'All Bookings' : 'My Bookings'}
                onPress={() => navigation.navigate('MyBookings')}
              />
              {!isAdmin && (
                <QuickAction
                  icon="plus-circle-outline"
                  label="Book Now"
                  onPress={() => navigation.navigate('BookAppointment')}
                />
              )}
            </>
          )}
        </View>

        {/* Recent / upcoming */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {isStaff ? 'Upcoming Appointments' : isAdmin ? 'Recent Bookings' : 'Upcoming Appointments'}
            </Text>
            <TouchableOpacity
              onPress={() =>
                isStaff
                  ? navigation.navigate('StaffAppointments')
                  : navigation.navigate('MyBookings')
              }>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator color={Colors.primary} style={{marginTop: 16}} />
          ) : upcoming.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon
                name="calendar-blank-outline"
                size={40}
                color={Colors.textTertiary}
              />
              <Text style={styles.emptyText}>
                {isStaff ? 'No upcoming appointments' : 'No upcoming appointments'}
              </Text>
              {!isAdmin && !isStaff && (
                <TouchableOpacity
                  style={styles.bookBtn}
                  onPress={() => navigation.navigate('BookAppointment')}>
                  <Text style={styles.bookBtnText}>Book one now</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            upcoming.slice(0, 4).map(b => (
              <TouchableOpacity
                key={b.id}
                style={styles.bookingCard}
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('BookingDetail', {bookingId: b.id})
                }>
                <View style={styles.bookingLeft}>
                  <View
                    style={[
                      styles.statusDot,
                      {backgroundColor: STATUS_COLOR[b.status]},
                    ]}
                  />
                  <View style={styles.bookingInfo}>
                    <Text style={styles.bookingService}>{b.serviceName}</Text>
                    <Text style={styles.bookingMeta}>
                      {isStaff || isAdmin ? b.employeeName : b.staffName} · {b.centerName}
                    </Text>
                    <Text style={styles.bookingDate}>
                      {b.bookingDate} · {b.startTime}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusPill,
                    {backgroundColor: STATUS_COLOR[b.status] + '20'},
                  ]}>
                  <Text
                    style={[styles.statusText, {color: STATUS_COLOR[b.status]}]}>
                    {b.status.replace('_', ' ')}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({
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
  <View style={[styles.statCard, {borderColor: color + '25'}]}>
    <Icon name={icon} size={18} color={color} />
    <Text style={[styles.statValue, {color}]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const QuickAction = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.quickIcon}>
      <Icon name={icon} size={24} color={Colors.primary} />
    </View>
    <Text style={styles.quickLabel}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.base,
  },
  title: {...Typography.h4, fontSize: 22},
  subtitle: {...Typography.bodySmall},
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.cardBackground,
    gap: 2,
  },
  statValue: {fontFamily: 'DMSans-Bold', fontSize: 16},
  statLabel: {...Typography.caption, color: Colors.textSecondary, fontSize: 10},

  heroCard: {
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primary,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.md,
    marginBottom: Spacing.lg,
  },
  heroLeft: {flex: 1, marginRight: Spacing.base},
  heroTitle: {
    fontFamily: 'DMSans-Bold',
    fontSize: 20,
    color: Colors.textInverse,
    marginBottom: 4,
  },
  heroDesc: {
    fontFamily: 'DMSans-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  heroBtnText: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: 13,
    color: Colors.textInverse,
  },

  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  quickAction: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary + '12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {...Typography.label, fontSize: 13},

  section: {paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl},
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {...Typography.h5},
  seeAll: {...Typography.link, fontSize: 13},

  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  emptyText: {...Typography.bodySmall, textAlign: 'center'},
  bookBtn: {
    marginTop: 4,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  bookBtnText: {...Typography.buttonSmall},

  bookingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  bookingLeft: {flexDirection: 'row', alignItems: 'flex-start', flex: 1},
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
    marginRight: Spacing.sm,
  },
  bookingInfo: {flex: 1},
  bookingService: {...Typography.label},
  bookingMeta: {...Typography.bodySmall, marginTop: 2},
  bookingDate: {...Typography.caption, marginTop: 2},
  statusPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusText: {fontFamily: 'DMSans-Medium', fontSize: 10},
});

export default WellnessHomeScreen;
