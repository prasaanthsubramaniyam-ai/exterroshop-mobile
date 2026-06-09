import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {chatApi, Conversation} from '../../api/chat';
import {ProfileStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius, Shadow} from '../../theme';
import Avatar from '../../components/common/Avatar';

type NavProp = NativeStackNavigationProp<ProfileStackParamList, 'ChatList'>;

const ChatListScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await chatApi.getConversations();
      setConversations(data ?? []);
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

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Messages</Text>
          {totalUnread > 0 && (
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>{totalUnread}</Text>
            </View>
          )}
        </View>
        <View style={{width: 30}} />
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{marginTop: 40}} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={item => String(item.id)}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="chat-outline" size={56} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>No messages yet</Text>
              <Text style={styles.emptySubtitle}>
                Start a conversation from a product listing
              </Text>
            </View>
          }
          renderItem={({item: c}) => (
            <TouchableOpacity
              style={[styles.card, c.unreadCount > 0 && styles.cardUnread]}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('ChatConversation', {
                  conversationId: c.id,
                  productId: c.productId,
                  productTitle: c.productTitle,
                  otherUserId: c.otherUserId,
                  otherUserName: c.otherUserName,
                })
              }>
              <Avatar name={c.otherUserName} uri={c.otherUserAvatar} size="md" />
              <View style={styles.cardContent}>
                <View style={styles.cardTop}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {c.otherUserName}
                  </Text>
                  {c.lastMessageAt && (
                    <Text style={styles.time}>
                      {formatTime(c.lastMessageAt)}
                    </Text>
                  )}
                </View>
                <View style={styles.cardBottom}>
                  <Text
                    style={[styles.lastMsg, c.unreadCount > 0 && styles.lastMsgUnread]}
                    numberOfLines={1}>
                    {c.lastMessage ?? c.productTitle}
                  </Text>
                  {c.unreadCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{c.unreadCount}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.productLabel} numberOfLines={1}>
                  Re: {c.productTitle}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) {
    return d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  }
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return d.toLocaleDateString([], {weekday: 'short'});
  return d.toLocaleDateString([], {month: 'short', day: 'numeric'});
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
  headerCenter: {flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  title: {...Typography.h4},
  totalBadge: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  totalBadgeText: {fontFamily: 'DMSans-Bold', fontSize: 11, color: '#fff'},

  list: {paddingVertical: Spacing.sm},

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  cardUnread: {backgroundColor: Colors.primary + '06'},
  cardContent: {flex: 1},
  cardTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2},
  userName: {...Typography.label, flex: 1},
  time: {...Typography.caption, color: Colors.textTertiary},
  cardBottom: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  lastMsg: {...Typography.bodySmall, flex: 1, color: Colors.textSecondary},
  lastMsgUnread: {fontFamily: 'DMSans-SemiBold', color: Colors.textPrimary},
  badge: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {fontFamily: 'DMSans-Bold', fontSize: 11, color: '#fff'},
  productLabel: {...Typography.caption, color: Colors.textTertiary, marginTop: 2},

  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {...Typography.h5, color: Colors.textSecondary},
  emptySubtitle: {...Typography.bodySmall, textAlign: 'center', color: Colors.textTertiary},
});

export default ChatListScreen;
