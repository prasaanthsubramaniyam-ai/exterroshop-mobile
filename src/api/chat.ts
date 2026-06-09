import apiClient from './client';

export interface ChatMessage {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  id: number;
  productId: number;
  productTitle: string;
  productImage?: string;
  otherUserId: number;
  otherUserName: string;
  otherUserAvatar?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

const unwrap = <T>(r: {data: {data: T}}): T => r.data.data;

export const chatApi = {
  getConversations: () =>
    apiClient
      .get<{data: Conversation[]}>('/chat/conversations')
      .then(unwrap)
      .catch(() => [] as Conversation[]),

  getMessages: (conversationId: number, page = 0) =>
    apiClient
      .get<{data: {content: ChatMessage[]; totalPages: number}}>(`/chat/conversations/${conversationId}/messages`, {
        params: {page, size: 30},
      })
      .then(r => r.data.data)
      .catch(() => ({content: [] as ChatMessage[], totalPages: 0})),

  sendMessage: (conversationId: number, content: string) =>
    apiClient
      .post<{data: ChatMessage}>(`/chat/conversations/${conversationId}/messages`, {content})
      .then(unwrap),

  startConversation: (productId: number, content: string) =>
    apiClient
      .post<{data: {conversationId: number; message: ChatMessage}}>('/chat/conversations', {productId, content})
      .then(unwrap),

  markRead: (conversationId: number) =>
    apiClient.post(`/chat/conversations/${conversationId}/read`).catch(() => {}),
};
