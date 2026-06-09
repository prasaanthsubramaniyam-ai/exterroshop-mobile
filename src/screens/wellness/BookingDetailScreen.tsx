import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wellnessBookingApi, WellnessBooking, BookingStatus} from '../../api/wellness';
import {WellnessStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type RouteType = RouteProp<WellnessStackParamList, 'BookingDetail'>;

const STATUS_COLOR: Record<BookingStatus, string> = {
  PENDING: '#F59E0B',
  CONFIRMED: '#3B82F6',
  COMPLETED: '#22C55E',
  REJECTED: '#EF4444',
  CANCELLED: '#9CA3AF',
  NO_SHOW: '#F97316',
};

const STATUS_ICON: Record<BookingStatus, string> = {
  PENDING: 'clock-outline',
  CONFIRMED: 'check-circle-outline',
  COMPLETED: 'check-all',
  REJECTED: 'close-circle-outline',
  CANCELLED: 'cancel',
  NO_SHOW: 'account-remove-outline',
};

const BookingDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const {bookingId} = route.params;

  const [booking, setBooking] = useState<WellnessBooking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    wellnessBookingApi
      .getById(bookingId)
      .then(setBooking)
      .catch(() => Alert.alert('Error', 'Failed to load booking'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleCancel = () => {
    Alert.alert('Cancel Booking', 'Cancel this appointment?', [
      {text: 'No', style: 'cancel'},
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await wellnessBookingApi.cancel(bookingId);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to cancel. Please try again.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ActivityIndicator color={Colors.primary} style={{flex: 1}} />
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Text style={Typography.body}>Booking not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const canCancel = booking.status === 'PENDING' || booking.status === 'CONFIRMED';
  const color = STATUS_COLOR[booking.status];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <View style={{width: 30}} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status banner */}
        <View style={[styles.statusBanner, {backgroundColor: color + '18', borderColor: color + '40'}]}>
          <Icon name={STATUS_ICON[booking.status]} size={28} color={color} />
          <View style={styles.statusInfo}>
            <Text style={[styles.statusLabel, {color}]}>{booking.status.replace('_', ' ')}</Text>
            <Text style={styles.statusDesc}>
              {booking.status === 'PENDING' && 'Awaiting confirmation from staff'}
              {booking.status === 'CONFIRMED' && 'Your appointment is confirmed!'}
              {booking.status === 'COMPLETED' && 'Session completed successfully'}
              {booking.status === 'REJECTED' && 'Appointment was declined'}
              {booking.status === 'CANCELLED' && 'Appointment was cancelled'}
              {booking.status === 'NO_SHOW' && 'Marked as no-show by staff'}
            </Text>
          </View>
        </View>

        {/* Details card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Appointment Info</Text>
          <DetailRow icon="spa-outline" label="Service" value={booking.serviceName} />
          <DetailRow icon="building-outline" label="Center" value={booking.centerName} />
          <DetailRow icon="account-outline" label="Staff" value={booking.staffName} />
          <DetailRow icon="calendar-outline" label="Date" value={booking.bookingDate} />
          <DetailRow
            icon="clock-outline"
            label="Time"
            value={`${booking.startTime} – ${booking.endTime}`}
          />
          <DetailRow
            icon="timer-outline"
            label="Duration"
            value={`${booking.durationMinutes} minutes`}
          />
        </View>

        {booking.notes ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Notes</Text>
            <Text style={styles.notesText}>{booking.notes}</Text>
          </View>
        ) : null}

        {booking.rejectionReason ? (
          <View style={[styles.card, styles.rejectionCard]}>
            <Text style={styles.rejectionTitle}>Rejection Reason</Text>
            <Text style={styles.rejectionText}>{booking.rejectionReason}</Text>
          </View>
        ) : null}

        <Text style={styles.bookingId}>Booking ID: #{booking.id}</Text>
        <Text style={styles.createdAt}>
          Booked on {new Date(booking.createdAt).toLocaleDateString()}
        </Text>

        {canCancel && (
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
            <Icon name="close-circle-outline" size={18} color={Colors.error} />
            <Text style={styles.cancelText}>Cancel Appointment</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const DetailRow = ({icon, label, value}: {icon: string; label: string; value: string}) => (
  <View style={styles.detailRow}>
    <Icon name={icon} size={18} color={Colors.textSecondary} style={styles.detailIcon} />
    <View style={styles.detailContent}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {padding: 4},
  headerTitle: {...Typography.h5},

  content: {padding: Spacing.base, gap: Spacing.md, paddingBottom: Spacing.xxxl},

  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.base,
  },
  statusInfo: {flex: 1},
  statusLabel: {fontFamily: 'DMSans-SemiBold', fontSize: 15},
  statusDesc: {...Typography.bodySmall, marginTop: 2},

  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
    gap: Spacing.md,
  },
  cardTitle: {...Typography.h5, marginBottom: 4},

  detailRow: {flexDirection: 'row', alignItems: 'flex-start'},
  detailIcon: {marginRight: Spacing.md, marginTop: 2},
  detailContent: {flex: 1},
  detailLabel: {...Typography.bodySmall},
  detailValue: {...Typography.label},

  notesText: {...Typography.body},

  rejectionCard: {borderColor: Colors.error + '40', backgroundColor: Colors.error + '08'},
  rejectionTitle: {fontFamily: 'DMSans-SemiBold', fontSize: 14, color: Colors.error},
  rejectionText: {...Typography.body, color: Colors.error},

  bookingId: {...Typography.caption, textAlign: 'center', marginTop: 4},
  createdAt: {...Typography.caption, textAlign: 'center'},

  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.error + '50',
    marginTop: 4,
  },
  cancelText: {fontFamily: 'DMSans-Medium', fontSize: 14, color: Colors.error},
});

export default BookingDetailScreen;
