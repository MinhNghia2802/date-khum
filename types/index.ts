export type DateStatus =
  | "pending"
  | "upcoming"
  | "awaiting_review"
  | "completed"
  | "cancelled";

export type Profile = {
  id: string;
  fullName: string;
  username: string;
  phone?: string;
  avatarUrl?: string;
  friendshipScore?: number;
  status?: "friend" | "pending" | "none";
  friendshipId?: string;
  bankCode?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  participantResponse?: "pending" | "accepted" | "declined";
};

export type DateActivity = {
  id: string;
  title: string;
  location?: string;
  referenceUrl?: string;
  startTime?: string;
  votes: number;
  hasVoted?: boolean;
};

export type DatePlan = {
  id: string;
  title: string;
  description?: string;
  startsAt: string;
  status: DateStatus;
  creatorId: string;
  participants: Profile[];
  dressCode: string[];
  activities: DateActivity[];
};

export type DirectMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content?: string;
  imageUrl?: string;
  imagePath?: string;
  createdAt: string;
  optimistic?: boolean;
};

export type DirectConversation = {
  conversationId?: string;
  friend: Profile;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
};

export type DirectChatRoomData = {
  conversationId?: string;
  friend: Profile;
  messages: DirectMessage[];
  canMessage: boolean;
};

export type FriendshipStreak = {
  friend: Profile;
  currentStreak: number;
  longestStreak: number;
  lastQualifiedWeek: string;
};

export type SharedDate = {
  id: string;
  title: string;
  startsAt: string;
  status: DateStatus;
  creatorId: string;
  currentResponse: string;
  friendResponse: string;
  participantCount: number;
  participants: Profile[];
};

export type DebtStatus = "unpaid" | "submitted" | "rejected" | "confirmed";

export type Debt = {
  id: string;
  receiptId: string;
  amount: number;
  status: DebtStatus;
  creditorId: string;
  debtorId: string;
  paymentCode: string;
  merchantName?: string;
  receiptTotal: number;
  dateId: string;
  dateTitle: string;
  createdAt: string;
  rejectionReason?: string;
  creditorName?: string;
  debtorName?: string;
  bankCode?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
};

export type FriendDetail = {
  friend: Profile;
  friendshipId: string;
  friendsSince: string;
  friendshipDays: number;
  friendshipScore: number;
  currentStreak: number;
  longestStreak: number;
  totalSharedDates: number;
  completedSharedDates: number;
  sharedDates: SharedDate[];
  nextCursor?: string;
};

export type BillItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  assigneeIds: string[];
};

export type BillSplitMode = "equal" | "by_item";

export type ScannedBill = {
  merchantName: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  serviceFee: number;
  extraFee: number;
  discount: number;
  total: number;
  confidence: number;
};
