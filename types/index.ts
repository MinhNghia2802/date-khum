export type DateStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "failed"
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
  endsAt: string;
  status: DateStatus;
  creatorId: string;
  participants: Profile[];
  dressCode: string[];
  activities: DateActivity[];
};

export type BillItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  assigneeIds: string[];
};

export type ScannedBill = {
  merchantName: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  serviceFee: number;
  discount: number;
  total: number;
  confidence: number;
};
