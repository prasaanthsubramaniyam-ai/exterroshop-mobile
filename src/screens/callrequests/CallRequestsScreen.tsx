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
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {requestsApi, CallRequest, RequestStatus} from '../../api/requests';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';

const STATUS_COLOR: Record<RequestStatus, string> = {
  PENDING: '#F59E0B',
  ACCEPTED: '#22C55E',
  DECLINED: '#EF4444',
};

const STATUS_ICON: Record<RequestStatus, string> = {
  PENDING: 'clock-outline',
  ACCEPTED: 'phone-check',
  DECLINED: 'phone-off',
};

const TABS = ['Received', 'Sent'] as const;
type Tab = (typeof TABS)[number];

const CallRequestsScreen = () => {
  const navigation = useNavigation();
  const {user} = useSelector((state: RootState) => state.auth);
  const [requests, setRequests] = useState<CallRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('Received');
  const [updating, setUpdating] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await requestsApi.getMyRequests();
      setRequests(data ?? []);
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
    (id: number, status: RequestStatus) => {
      const label = status === 'ACCEPTED' ? 'accept' : 'decline';
      Alert.alert(
        `${status === 'ACCEPTED' ? 'Accept' : 'Decline'} Request`,
        `Are you sure you want to ${label} this call request?`,
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: status === 'ACCEPTED' ? 'Accept' : 'Decline',
            style: status === 'ACCEPTED' ? 'default' : 'destructive',
            onPress: async () => {
              setUpdating(id);
              try {
                await requestsApi.updateStatus(id, status);
                load();
              } catch {
                Alert.alert('Error', 'Could not update request');
              } finally {
                setUpdating(null);
              }
            },
          },
        ],
      );
    },
    [load],
  );

  // Received = requests where current user is the owner (product seller)
  // Sent = requests where current user is the requester
  const received = requests.filter(r => r.ownerId === user?.id);
  const sent = requests.filter(r => r.requesterId === user?.id);
  const displayed = activeTab === 'Received' ? received : sent;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Call Requests</Text>
        <View style={{width: 30}} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab} ({tab === 'Received' ? received.length : sent.length})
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
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="phone-outline" size={52} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>No {activeTab.toLowerCase()} requests</Text>
              {activeTab === 'Received' ? (
                <Text style={styles.emptySubtitle}>
                  When buyers request your contact, they'll appear here
                </Text>
              ) : (
                <Text style={styles.emptySubtitle}>
                  Request a seller's contact from any product listing
                </Text>
              )}
            </View>
          }
          renderItem={({item: r}) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View
                  style={[
                    styles.statusIcon,
                    {backgroundColor: STATUS_COLOR[r.status] + '18'},
                  ]}>
                  <Icon
                    name={STATUS_ICON[r.status]}
                    size={22}
                    color={STATUS_COLOR[r.status]}
                  />
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.cardTitleRow}>
                    <Text style={styles.productTitle} numberOfLines={1}>
                      {r.productTitle}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {backgroundColor: STATUS_COLOR[r.status] + '20'},
                      ]}>
                      <Text
                        style={[styles.statusText, {color: STATUS_COLOR[r.status]}]}>
                        {r.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.personName}>
                    {activeTab === 'Received'
                      ? `From: ${r.requesterName}`
                      : `To seller: ${r.ownerName}`}
                  </Text>
                  <Text style={styles.createdAt}>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </Text>

                  {/* Show phone when accepted */}
                  {r.status === 'ACCEPTED' && (
                    <View style={styles.phoneRow}>
                      <Icon name="phone" size={14} color={Colors.primary} />
                      <Text style={styles.phone}>
                        {activeTab === 'Received'
                          ? r.requesterPhone ?? 'Not provided'
                          : r.ownerPhone ?? 'Not provided'}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Actions for received pending requests */}
              {activeTab === 'Received' && r.status === 'PENDING' && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.acceptBtn]}
                    disabled={updating === r.id}
                    onPress={() => handleAction(r.id, 'ACCEPTED')}>
                    <Icon name="check" size={16} color="#fff" />
                    <Text style={styles.acceptText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.declineBtn]}
                    disabled={updating === r.id}
                    onPress={() => handleAction(r.id, 'DECLINED')}>
                    <Icon name="close" size={16} color={Colors.error} />
                    <Text style={styles.declineText}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}

              {updating === r.id && (
                <ActivityIndicator size="small" color={Colors.primary} style={{marginTop: 8}} />
              )}
            </View>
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

  list: {padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl},

  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  cardTop: {flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md},
  statusIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardContent: {flex: 1},
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 3,
  },
  productTitle: {...Typography.label, flex: 1},
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  statusText: {fontFamily: 'DMSans-Medium', fontSize: 10},
  personName: {...Typography.bodySmall, marginBottom: 2},
  createdAt: {...Typography.caption, color: Colors.textTertiary},
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: BorderRadius.md,
    alignSelf: 'flex-start',
  },
  phone: {fontFamily: 'DMSans-SemiBold', fontSize: 14, color: Colors.primary},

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
  declineBtn: {backgroundColor: 'transparent', borderColor: Colors.error + '50'},
  declineText: {fontFamily: 'DMSans-SemiBold', fontSize: 13, color: Colors.error},

  empty: {alignItems: 'center', paddingTop: 80, gap: Spacing.md, paddingHorizontal: Spacing.xl},
  emptyTitle: {...Typography.h5, color: Colors.textSecondary},
  emptySubtitle: {...Typography.bodySmall, textAlign: 'center', color: Colors.textTertiary},
});

export default CallRequestsScreen;
