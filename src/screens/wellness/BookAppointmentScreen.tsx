import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {format} from 'date-fns';
import {
  wellnessCenterApi,
  wellnessServiceApi,
  wellnessStaffApi,
  wellnessBookingApi,
  WellnessCenter,
  WellnessService,
  StaffProfile,
  AvailableSlot,
} from '../../api/wellness';
import {WellnessStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

type NavProp = NativeStackNavigationProp<WellnessStackParamList, 'BookAppointment'>;

type Step = 'center' | 'service' | 'staff' | 'datetime' | 'confirm';
const STEPS: Step[] = ['center', 'service', 'staff', 'datetime', 'confirm'];
const STEP_LABELS = ['Center', 'Service', 'Staff', 'Date & Time', 'Confirm'];

interface Selection {
  center: WellnessCenter | null;
  service: WellnessService | null;
  staff: StaffProfile | null;
  date: string;
  slot: AvailableSlot | null;
  notes: string;
}

const BookAppointmentScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [step, setStep] = useState<Step>('center');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [centers, setCenters] = useState<WellnessCenter[]>([]);
  const [services, setServices] = useState<WellnessService[]>([]);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);

  const [sel, setSel] = useState<Selection>({
    center: null,
    service: null,
    staff: null,
    date: format(new Date(), 'yyyy-MM-dd'),
    slot: null,
    notes: '',
  });

  useEffect(() => {
    setLoading(true);
    wellnessCenterApi
      .getAll()
      .then(setCenters)
      .catch(() => Alert.alert('Error', 'Failed to load centers'))
      .finally(() => setLoading(false));
  }, []);

  const selectCenter = useCallback((center: WellnessCenter) => {
    setSel(s => ({...s, center, service: null, staff: null, slot: null}));
    setLoading(true);
    Promise.all([wellnessServiceApi.getAll(), wellnessStaffApi.getByCenter(center.id)])
      .then(([svcs, staff]) => {
        setServices(svcs);
        setStaffList(staff);
        setStep('service');
      })
      .catch(() => Alert.alert('Error', 'Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const selectService = useCallback((service: WellnessService) => {
    setSel(s => ({...s, service, staff: null, slot: null}));
    setStep('staff');
  }, []);

  const loadSlots = useCallback((staffId: number, date: string, serviceId: number) => {
    setLoading(true);
    wellnessStaffApi
      .getSlots(staffId, date, serviceId)
      .then(setSlots)
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, []);

  const selectStaff = useCallback((staff: StaffProfile) => {
    setSel(s => ({...s, staff, slot: null}));
    setStep('datetime');
    loadSlots(staff.id, sel.date, sel.service!.id);
  }, [loadSlots, sel.date, sel.service]);

  const onDateChange = useCallback((date: string) => {
    setSel(s => ({...s, date, slot: null}));
    if (sel.staff && sel.service) {
      loadSlots(sel.staff.id, date, sel.service.id);
    }
  }, [loadSlots, sel.staff, sel.service]);

  const handleSubmit = async () => {
    if (!sel.center || !sel.service || !sel.staff || !sel.slot) {return;}
    setSubmitting(true);
    try {
      await wellnessBookingApi.create({
        centerId: sel.center.id,
        serviceId: sel.service.id,
        staffId: sel.staff.id,
        bookingDate: sel.date,
        startTime: sel.slot.startTime,
        notes: sel.notes || undefined,
      });
      Alert.alert('Booked!', 'Your appointment has been submitted successfully.', [
        {text: 'View Bookings', onPress: () => navigation.replace('MyBookings')},
        {text: 'Done', onPress: () => navigation.goBack()},
      ]);
    } catch (e: unknown) {
      const msg =
        (e as {response?: {data?: {message?: string}}})?.response?.data?.message ??
        'Booking failed. Please try again.';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const stepIdx = STEPS.indexOf(step);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (stepIdx === 0) {navigation.goBack();}
            else {setStep(STEPS[stepIdx - 1]);}
          }}
          style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Appointment</Text>
        <View style={{width: 30}} />
      </View>

      {/* Step indicator */}
      <View style={styles.stepsRow}>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.stepItem}>
            <View
              style={[
                styles.stepDot,
                i < stepIdx && styles.stepDone,
                i === stepIdx && styles.stepActive,
              ]}>
              {i < stepIdx ? (
                <Icon name="check" size={12} color={Colors.textInverse} />
              ) : (
                <Text
                  style={[
                    styles.stepNum,
                    i === stepIdx && {color: Colors.primary},
                  ]}>
                  {i + 1}
                </Text>
              )}
            </View>
            {i < STEPS.length - 1 && (
              <View style={[styles.stepLine, i < stepIdx && styles.stepLineDone]} />
            )}
          </View>
        ))}
      </View>
      <Text style={styles.stepLabel}>{STEP_LABELS[stepIdx]}</Text>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{flex: 1}} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Step: Center */}
          {step === 'center' && (
            <>
              {centers.map(c => (
                <OptionCard
                  key={c.id}
                  title={c.name}
                  subtitle={c.location}
                  badge={c.genderType.replace('_', ' ')}
                  badgeColor={c.genderType === 'MALE_ONLY' ? '#3B82F6' : c.genderType === 'FEMALE_ONLY' ? '#EC4899' : Colors.primary}
                  icon="office-building-outline"
                  onPress={() => selectCenter(c)}
                />
              ))}
            </>
          )}

          {/* Step: Service */}
          {step === 'service' && (
            <>
              {services.map(s => (
                <OptionCard
                  key={s.id}
                  title={s.name}
                  subtitle={s.description ?? ''}
                  badge={`${s.durationMinutes} min`}
                  badgeColor={Colors.primary}
                  icon="scissors-cutting"
                  onPress={() => selectService(s)}
                />
              ))}
            </>
          )}

          {/* Step: Staff */}
          {step === 'staff' && (
            <>
              {staffList.map(s => (
                <OptionCard
                  key={s.id}
                  title={s.userName}
                  subtitle={s.specialization ?? 'General'}
                  badge={`${s.workingStart}–${s.workingEnd}`}
                  badgeColor={Colors.primary}
                  icon="account-outline"
                  onPress={() => selectStaff(s)}
                />
              ))}
            </>
          )}

          {/* Step: Date & Time */}
          {step === 'datetime' && (
            <View style={styles.datetimeSection}>
              <Text style={styles.sectionTitle}>Select Date</Text>
              <TextInput
                style={styles.dateInput}
                value={sel.date}
                onChangeText={onDateChange}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={styles.dateHint}>Enter date in YYYY-MM-DD format</Text>

              <Text style={[styles.sectionTitle, {marginTop: Spacing.xl}]}>Available Slots</Text>
              {slots.length === 0 ? (
                <Text style={styles.noSlots}>No slots available for this date.</Text>
              ) : (
                <View style={styles.slotsGrid}>
                  {slots.map(slot => (
                    <TouchableOpacity
                      key={slot.startTime}
                      disabled={!slot.available}
                      onPress={() => setSel(s => ({...s, slot}))}
                      style={[
                        styles.slotBtn,
                        !slot.available && styles.slotDisabled,
                        sel.slot?.startTime === slot.startTime && styles.slotSelected,
                      ]}>
                      <Text
                        style={[
                          styles.slotText,
                          !slot.available && styles.slotTextDisabled,
                          sel.slot?.startTime === slot.startTime && styles.slotTextSelected,
                        ]}>
                        {slot.startTime}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <TouchableOpacity
                style={[styles.continueBtn, !sel.slot && styles.continueBtnDisabled]}
                disabled={!sel.slot}
                onPress={() => setStep('confirm')}>
                <Text style={styles.continueBtnText}>Continue</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Step: Confirm */}
          {step === 'confirm' && (
            <View style={styles.confirmSection}>
              <Text style={styles.sectionTitle}>Review & Confirm</Text>

              <View style={styles.summaryCard}>
                <SummaryRow label="Center" value={sel.center?.name ?? ''} />
                <SummaryRow label="Service" value={sel.service?.name ?? ''} />
                <SummaryRow label="Staff" value={sel.staff?.userName ?? ''} />
                <SummaryRow label="Date" value={sel.date} />
                <SummaryRow label="Time" value={sel.slot?.startTime ?? ''} />
                <SummaryRow
                  label="Duration"
                  value={`${sel.service?.durationMinutes ?? 0} minutes`}
                />
              </View>

              <Text style={styles.notesLabel}>Notes (optional)</Text>
              <TextInput
                style={styles.notesInput}
                value={sel.notes}
                onChangeText={notes => setSel(s => ({...s, notes}))}
                placeholder="Any special requests?"
                placeholderTextColor={Colors.textTertiary}
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity
                style={[styles.confirmBtn, submitting && styles.confirmBtnDisabled]}
                disabled={submitting}
                onPress={handleSubmit}>
                {submitting ? (
                  <ActivityIndicator color={Colors.textInverse} />
                ) : (
                  <>
                    <Icon name="calendar-check" size={18} color={Colors.textInverse} />
                    <Text style={styles.confirmBtnText}>Confirm Booking</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const OptionCard = ({
  title,
  subtitle,
  badge,
  badgeColor,
  icon,
  onPress,
}: {
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  icon: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.optionCard} onPress={onPress} activeOpacity={0.8}>
    <View style={[styles.optionIcon, {backgroundColor: badgeColor + '15'}]}>
      <Icon name={icon} size={22} color={badgeColor} />
    </View>
    <View style={styles.optionInfo}>
      <Text style={styles.optionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.optionSubtitle} numberOfLines={1}>{subtitle}</Text> : null}
    </View>
    <View style={[styles.badgePill, {backgroundColor: badgeColor + '15'}]}>
      <Text style={[styles.badgeText, {color: badgeColor}]}>{badge}</Text>
    </View>
    <Icon name="chevron-right" size={18} color={Colors.textTertiary} />
  </TouchableOpacity>
);

const SummaryRow = ({label, value}: {label: string; value: string}) => (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={styles.summaryValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},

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

  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
  },
  stepItem: {flexDirection: 'row', alignItems: 'center', flex: 1},
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  stepActive: {borderColor: Colors.primary},
  stepDone: {borderColor: Colors.primary, backgroundColor: Colors.primary},
  stepNum: {fontSize: 11, fontFamily: 'DMSans-Medium', color: Colors.textTertiary},
  stepLine: {flex: 1, height: 2, backgroundColor: Colors.border, marginHorizontal: 4},
  stepLineDone: {backgroundColor: Colors.primary},
  stepLabel: {
    ...Typography.bodySmall,
    textAlign: 'center',
    fontFamily: 'DMSans-Medium',
    paddingVertical: Spacing.sm,
  },

  content: {padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl},

  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
    gap: Spacing.md,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionInfo: {flex: 1},
  optionTitle: {...Typography.label},
  optionSubtitle: {...Typography.bodySmall, marginTop: 2},
  badgePill: {paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: BorderRadius.full},
  badgeText: {fontFamily: 'DMSans-Medium', fontSize: 11},

  datetimeSection: {gap: Spacing.sm},
  sectionTitle: {...Typography.h5},
  dateInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    ...Typography.body,
    backgroundColor: Colors.inputBackground,
  },
  dateHint: {...Typography.caption, marginTop: -4},
  noSlots: {...Typography.bodySmall, textAlign: 'center', paddingVertical: Spacing.xl},
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  slotBtn: {
    width: '30%',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  slotSelected: {borderColor: Colors.primary, backgroundColor: Colors.primary},
  slotDisabled: {backgroundColor: Colors.backgroundSecondary, borderColor: Colors.border},
  slotText: {...Typography.bodySmall, fontFamily: 'DMSans-Medium'},
  slotTextSelected: {color: Colors.textInverse},
  slotTextDisabled: {textDecorationLine: 'line-through', color: Colors.textTertiary},
  continueBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.base,
  },
  continueBtnDisabled: {opacity: 0.4},
  continueBtnText: {...Typography.button},

  confirmSection: {gap: Spacing.md},
  summaryCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  summaryRow: {flexDirection: 'row', justifyContent: 'space-between'},
  summaryLabel: {...Typography.bodySmall},
  summaryValue: {...Typography.label, fontSize: 13},
  notesLabel: {...Typography.label, marginTop: 4},
  notesInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    ...Typography.body,
    backgroundColor: Colors.inputBackground,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.base,
    marginTop: 4,
    ...Shadow.md,
  },
  confirmBtnDisabled: {opacity: 0.6},
  confirmBtnText: {...Typography.button},
});

export default BookAppointmentScreen;
