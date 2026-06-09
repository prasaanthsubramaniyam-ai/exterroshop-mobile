import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector, useDispatch} from 'react-redux';
import {RootState, AppDispatch} from '../../redux/store';
import {
  fetchBalancesThunk,
  fetchRequestsThunk,
  applyLeaveThunk,
  cancelLeaveThunk,
  clearLeaveError,
} from '../../redux/slices/leaveSlice';
import {LeaveBalance, LeaveStatus} from '../../types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

const STATUS_COLOUR: Record<LeaveStatus, string> = {
  PENDING:   Colors.warning,
  APPROVED:  Colors.success,
  REJECTED:  Colors.error,
  CANCELLED: Colors.textTertiary,
};
const STATUS_ICON: Record<LeaveStatus, string> = {
  PENDING:   'clock-outline',
  APPROVED:  'check-circle-outline',
  REJECTED:  'close-circle-outline',
  CANCELLED: 'cancel',
};

const LeaveScreen = () => {
  const navigation = useNavigation();
  const dispatch   = useDispatch<AppDispatch>();
  const {balances, requests, loading, applying, error} = useSelector((s: RootState) => s.leave);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'balances' | 'requests'>('balances');
  const [applyModal, setApplyModal] = useState(false);

  // Apply form state
  const [selTypeId, setSelTypeId] = useState<number | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate,   setEndDate]   = useState('');
  const [reason,    setReason]    = useState('');

  const load = useCallback(async () => {
    await Promise.all([
      dispatch(fetchBalancesThunk()),
      dispatch(fetchRequestsThunk()),
    ]);
  }, [dispatch]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearLeaveError());
    }
  }, [error, dispatch]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const openApply = (balance?: LeaveBalance) => {
    setSelTypeId(balance?.leaveType.id ?? null);
    setStartDate('');
    setEndDate('');
    setReason('');
    setApplyModal(true);
  };

  const handleApply = async () => {
    if (!selTypeId || !startDate || !endDate || !reason.trim()) {
      Alert.alert('Incomplete', 'Please fill all fields.'); return;
    }
    const result = await dispatch(applyLeaveThunk({
      leaveTypeId: selTypeId,
      startDate,
      endDate,
      reason: reason.trim(),
    }));
    if (applyLeaveThunk.fulfilled.match(result)) {
      setApplyModal(false);
      setTab('requests');
    }
  };

  const handleCancel = (id: number) => {
    Alert.alert('Cancel Leave', 'Cancel this leave request?', [
      {text: 'Yes, Cancel', style: 'destructive', onPress: () => dispatch(cancelLeaveThunk(id))},
      {text: 'No', style: 'cancel'},
    ]);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'});

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Leave</Text>
        <TouchableOpacity style={styles.applyBtn} onPress={() => openApply()}>
          <Icon name="plus" size={18} color={Colors.textInverse} />
          <Text style={styles.applyBtnText}>Apply</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['balances', 'requests'] as const).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'balances' ? 'Leave Balance' : 'My Requests'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>

        {loading && balances.length === 0 && requests.length === 0 && (
          <ActivityIndicator color={Colors.primary} style={{marginTop: Spacing.xl}} />
        )}

        {/* Balances tab */}
        {tab === 'balances' && (
          <View style={styles.tabContent}>
            {balances.map(b => (
              <View key={b.leaveType.id} style={styles.balanceCard}>
                <View style={styles.balanceTop}>
                  <View>
                    <Text style={styles.balanceName}>{b.leaveType.name}</Text>
                    <Text style={styles.balanceCode}>{b.leaveType.code} · {b.leaveType.isPaid ? 'Paid' : 'Unpaid'}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.applySmallBtn, b.remaining === 0 && {opacity: 0.4}]}
                    disabled={b.remaining === 0}
                    onPress={() => openApply(b)}>
                    <Text style={styles.applySmallText}>Apply</Text>
                  </TouchableOpacity>
                </View>
                {/* Progress bar */}
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, {
                    width: `${Math.min(100, (b.used / b.allocated) * 100)}%` as unknown as number,
                    backgroundColor: b.remaining <= 2 ? Colors.warning : Colors.success,
                  }]} />
                </View>
                <View style={styles.balanceNums}>
                  <Text style={styles.balanceNumLeft}>{b.used} used</Text>
                  <Text style={styles.balanceNumRight}>{b.remaining} / {b.allocated} remaining</Text>
                </View>
              </View>
            ))}
            {!loading && balances.length === 0 && (
              <Text style={styles.empty}>No leave balances found.</Text>
            )}
          </View>
        )}

        {/* Requests tab */}
        {tab === 'requests' && (
          <View style={styles.tabContent}>
            {requests.map(r => (
              <View key={r.id} style={styles.requestCard}>
                <View style={styles.requestTop}>
                  <View style={[styles.statusChip, {backgroundColor: STATUS_COLOUR[r.status] + '20'}]}>
                    <Icon name={STATUS_ICON[r.status]} size={13} color={STATUS_COLOUR[r.status]} />
                    <Text style={[styles.statusText, {color: STATUS_COLOUR[r.status]}]}>{r.status}</Text>
                  </View>
                  {r.status === 'PENDING' && (
                    <TouchableOpacity onPress={() => handleCancel(r.id)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={styles.requestType}>{r.leaveType.name}</Text>
                <Text style={styles.requestDates}>
                  {formatDate(r.startDate)} — {formatDate(r.endDate)} · {r.days}d
                </Text>
                <Text style={styles.requestReason} numberOfLines={2}>{r.reason}</Text>
                {r.reviewNote && (
                  <Text style={styles.reviewNote}>Note: {r.reviewNote}</Text>
                )}
              </View>
            ))}
            {!loading && requests.length === 0 && (
              <Text style={styles.empty}>No leave requests yet.</Text>
            )}
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Apply Leave Modal */}
      <Modal visible={applyModal} animationType="slide" transparent onRequestClose={() => setApplyModal(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Apply for Leave</Text>
              <TouchableOpacity onPress={() => setApplyModal(false)}>
                <Icon name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              {/* Leave type picker */}
              <Text style={styles.fieldLabel}>Leave Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: Spacing.md}}>
                {balances.map(b => (
                  <TouchableOpacity
                    key={b.leaveType.id}
                    style={[styles.typeChip, selTypeId === b.leaveType.id && styles.typeChipActive]}
                    onPress={() => setSelTypeId(b.leaveType.id)}>
                    <Text style={[styles.typeChipText, selTypeId === b.leaveType.id && styles.typeChipTextActive]}>
                      {b.leaveType.name}
                    </Text>
                    <Text style={[styles.typeChipSub, selTypeId === b.leaveType.id && {color: Colors.textInverse}]}>
                      {b.remaining}d left
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.fieldLabel}>Start Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={startDate}
                onChangeText={setStartDate}
                placeholder="e.g. 2025-06-10"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.fieldLabel}>End Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={endDate}
                onChangeText={setEndDate}
                placeholder="e.g. 2025-06-12"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.fieldLabel}>Reason</Text>
              <TextInput
                style={[styles.input, styles.inputMulti]}
                value={reason}
                onChangeText={setReason}
                placeholder="Brief reason for leave…"
                placeholderTextColor={Colors.textTertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={[styles.submitBtn, applying && {opacity: 0.7}]}
                onPress={handleApply}
                disabled={applying}>
                {applying
                  ? <ActivityIndicator color={Colors.textInverse} />
                  : <Text style={styles.submitBtnText}>Submit Application</Text>
                }
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  backBtn:      {width: 38, height: 38, alignItems: 'center', justifyContent: 'center'},
  title:        {...Typography.h4, color: Colors.textPrimary},
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  applyBtnText: {...Typography.bodySmall, color: Colors.textInverse, fontWeight: '700'},

  tabs: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: 4,
    marginBottom: Spacing.md,
  },
  tab: {flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: BorderRadius.md},
  tabActive:    {backgroundColor: Colors.cardBackground, ...Shadow.sm},
  tabText:      {...Typography.bodySmall, color: Colors.textSecondary},
  tabTextActive:{fontWeight: '700', color: Colors.textPrimary},

  tabContent: {paddingHorizontal: Spacing.base},

  balanceCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  balanceTop:  {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm},
  balanceName: {...Typography.h5, color: Colors.textPrimary},
  balanceCode: {...Typography.caption, color: Colors.textTertiary, marginTop: 2},
  applySmallBtn:{
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  applySmallText:{...Typography.caption, color: Colors.primary, fontWeight: '700'},
  progressBg: {
    height: 6,
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: 3,
    marginBottom: Spacing.xs,
    overflow: 'hidden',
  },
  progressFill: {height: '100%', borderRadius: 3},
  balanceNums:  {flexDirection: 'row', justifyContent: 'space-between'},
  balanceNumLeft: {...Typography.caption, color: Colors.textTertiary},
  balanceNumRight:{...Typography.caption, color: Colors.textSecondary, fontWeight: '500'},

  requestCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  requestTop:  {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8},
  statusChip:  {flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: BorderRadius.full, paddingHorizontal: 10, paddingVertical: 3},
  statusText:  {...Typography.caption, fontWeight: '600'},
  cancelText:  {...Typography.caption, color: Colors.error, fontWeight: '600'},
  requestType: {...Typography.h5, color: Colors.textPrimary, marginBottom: 3},
  requestDates:{...Typography.bodySmall, color: Colors.textSecondary, marginBottom: 4},
  requestReason:{...Typography.bodySmall, color: Colors.textTertiary},
  reviewNote:  {...Typography.caption, color: Colors.info, marginTop: 6, fontStyle: 'italic'},

  empty: {...Typography.body, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xl},

  // Modal
  modalOverlay: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)'},
  modalSheet: {
    backgroundColor: Colors.cardBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.base,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  modalTitle: {...Typography.h4, color: Colors.textPrimary},
  fieldLabel: {...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6},
  input: {
    backgroundColor: Colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    ...Typography.body,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  inputMulti: {minHeight: 80, paddingTop: 10},
  typeChip: {
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  typeChipActive:    {backgroundColor: Colors.primary, borderColor: Colors.primary},
  typeChipText:      {...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '600'},
  typeChipTextActive:{color: Colors.textInverse},
  typeChipSub:       {...Typography.caption, color: Colors.textTertiary, marginTop: 2},
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  submitBtnText: {...Typography.body, color: Colors.textInverse, fontWeight: '700'},

  bottomSpacer: {height: Spacing.xxxl},
});

export default LeaveScreen;
