import React, {useEffect, useState, useCallback, useRef} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {chatApi, ChatMessage} from '../../api/chat';
import {ProfileStackParamList} from '../../navigation/types';
import {Colors, Typography, Spacing, BorderRadius} from '../../theme';
import Avatar from '../../components/common/Avatar';

type RouteType = RouteProp<ProfileStackParamList, 'ChatConversation'>;

const ChatConversationScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const {conversationId, productId, productTitle, otherUserName} = route.params;

  const {user} = useSelector((state: RootState) => state.auth);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [convId, setConvId] = useState<number | undefined>(conversationId);
  const flatRef = useRef<FlatList>(null);

  const loadMessages = useCallback(async () => {
    if (!convId) {
      setLoading(false);
      return;
    }
    try {
      const result = await chatApi.getMessages(convId);
      // Messages come newest-first from backend; reverse for display
      setMessages([...(result.content ?? [])].reverse());
      await chatApi.markRead(convId);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [convId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleSend = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setText('');
    try {
      if (convId) {
        const msg = await chatApi.sendMessage(convId, trimmed);
        setMessages(prev => [...prev, msg]);
      } else {
        // Start new conversation
        const result = await chatApi.startConversation(productId, trimmed);
        setConvId(result.conversationId);
        setMessages([result.message]);
      }
      setTimeout(() => flatRef.current?.scrollToEnd({animated: true}), 100);
    } catch {
      setText(trimmed); // restore on failure
    } finally {
      setSending(false);
    }
  }, [text, sending, convId, productId]);

  const renderMessage = ({item: msg}: {item: ChatMessage}) => {
    const isMine = msg.senderId === user?.id;
    return (
      <View style={[styles.msgRow, isMine ? styles.msgRowRight : styles.msgRowLeft]}>
        {!isMine && (
          <Avatar name={msg.senderName} size="xs" style={styles.msgAvatar} />
        )}
        <View
          style={[
            styles.bubble,
            isMine ? styles.bubbleMine : styles.bubbleOther,
          ]}>
          <Text
            style={[
              styles.bubbleText,
              isMine ? styles.bubbleTextMine : styles.bubbleTextOther,
            ]}>
            {msg.content}
          </Text>
          <Text
            style={[
              styles.bubbleTime,
              isMine ? styles.bubbleTimeMine : styles.bubbleTimeOther,
            ]}>
            {new Date(msg.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Avatar name={otherUserName ?? 'User'} size="sm" />
          <View>
            <Text style={styles.headerName}>{otherUserName ?? 'User'}</Text>
            <Text style={styles.headerProduct} numberOfLines={1}>{productTitle}</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        {/* Messages */}
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{flex: 1}} />
        ) : (
          <FlatList
            ref={flatRef}
            data={messages}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.messageList}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Icon name="chat-plus-outline" size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyChatText}>
                  Start the conversation about "{productTitle}"
                </Text>
              </View>
            }
            onContentSizeChange={() =>
              flatRef.current?.scrollToEnd({animated: false})
            }
            renderItem={renderMessage}
          />
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={Colors.textTertiary}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={1000}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}>
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Icon name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.background},
  flex: {flex: 1},

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.md,
  },
  backBtn: {padding: 4},
  headerInfo: {flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm},
  headerName: {...Typography.label},
  headerProduct: {...Typography.caption, color: Colors.textSecondary, maxWidth: 200},

  messageList: {
    padding: Spacing.base,
    gap: Spacing.sm,
    paddingBottom: Spacing.base,
  },

  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 6,
  },
  msgRowLeft: {justifyContent: 'flex-start'},
  msgRowRight: {justifyContent: 'flex-end'},
  msgAvatar: {marginRight: 6},

  bubble: {
    maxWidth: '75%',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xl,
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: Colors.backgroundSecondary,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bubbleText: {fontFamily: 'DMSans-Regular', fontSize: 14, lineHeight: 20},
  bubbleTextMine: {color: '#fff'},
  bubbleTextOther: {color: Colors.textPrimary},
  bubbleTime: {fontFamily: 'DMSans-Regular', fontSize: 10, marginTop: 3, textAlign: 'right'},
  bubbleTimeMine: {color: 'rgba(255,255,255,0.65)'},
  bubbleTimeOther: {color: Colors.textTertiary},

  emptyChat: {
    alignItems: 'center',
    paddingTop: 80,
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyChatText: {
    ...Typography.bodySmall,
    textAlign: 'center',
    color: Colors.textSecondary,
  },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontFamily: 'DMSans-Regular',
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.backgroundSecondary,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {opacity: 0.4},
});

export default ChatConversationScreen;
