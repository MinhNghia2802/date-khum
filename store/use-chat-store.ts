"use client";

import { create } from "zustand";
import type { DirectConversation, DirectMessage } from "@/types";

type ChatState = {
  conversations: DirectConversation[];
  messages: Record<string, DirectMessage[]>;
  totalUnread: number;
  activeFriendId?: string;
  setConversations: (items: DirectConversation[]) => void;
  setMessages: (key: string, items: DirectMessage[]) => void;
  addMessage: (key: string, message: DirectMessage) => void;
  replaceMessage: (key: string, optimisticId: string, message: DirectMessage) => void;
  setTotalUnread: (count: number) => void;
  markFriendRead: (friendId: string) => void;
  touchConversation: (friendId: string, preview: string, createdAt: string) => void;
  applyUnreadCounts: (counts: Record<string, number>, total: number) => void;
  setActiveFriend: (friendId?: string) => void;
};

export const useChatStore = create<ChatState>((set) => ({
  conversations: [], messages: {}, totalUnread: 0, activeFriendId: undefined,
  setConversations: (conversations) => set({ conversations, totalUnread: conversations.reduce((sum, item) => sum + item.unreadCount, 0) }),
  setMessages: (key, items) => set((state) => ({ messages: { ...state.messages, [key]: items } })),
  addMessage: (key, message) => set((state) => { const current = state.messages[key] ?? []; return current.some((item) => item.id === message.id) ? state : { messages: { ...state.messages, [key]: [...current, message] } }; }),
  replaceMessage: (key, optimisticId, message) => set((state) => ({ messages: { ...state.messages, [key]: (state.messages[key] ?? []).map((item) => item.id === optimisticId ? message : item) } })),
  setTotalUnread: (totalUnread) => set({ totalUnread }),
  markFriendRead: (friendId) => set((state) => ({ conversations: state.conversations.map((item) => item.friend.id === friendId ? { ...item, unreadCount: 0 } : item), totalUnread: Math.max(0, state.totalUnread - (state.conversations.find((item) => item.friend.id === friendId)?.unreadCount ?? 0)) })),
  touchConversation: (friendId, preview, createdAt) => set((state) => { const found = state.conversations.find((item) => item.friend.id === friendId); if (!found) return state; const updated = { ...found, lastMessage: preview, lastMessageAt: createdAt }; return { conversations: [updated, ...state.conversations.filter((item) => item.friend.id !== friendId)] }; }),
  applyUnreadCounts: (counts, totalUnread) => set((state) => { const activeUnread = state.activeFriendId ? counts[state.activeFriendId] ?? 0 : 0; return { totalUnread: Math.max(0, totalUnread - activeUnread), conversations: state.conversations.map((item) => ({ ...item, unreadCount: item.friend.id === state.activeFriendId ? 0 : counts[item.friend.id] ?? 0 })) }; }),
  setActiveFriend: (activeFriendId) => set({ activeFriendId }),
}));
