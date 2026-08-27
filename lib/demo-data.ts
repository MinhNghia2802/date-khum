import type { DatePlan, Profile } from "@/types";

export const currentUser: Profile = { id: "me", fullName: "Người dùng mới", username: "@banmoi", phone: "Chưa cập nhật", friendshipScore: 0 };
export const friends: Profile[] = [];
export const pendingRequests: Profile[] = [];
export const dates: DatePlan[] = [];
export const notifications: Array<{ id: string; title: string; detail: string; unread: boolean; href: string }> = [];

export const statusLabels = { pending: "Chờ xác nhận", upcoming: "Sắp diễn ra", awaiting_review: "Chờ đánh giá", completed: "Đã hoàn thành", cancelled: "Đã hủy" } as const;
export const dressCodeColors = [
  { name: "Đen", value: "#18181b" }, { name: "Trắng", value: "#f5f5f4" }, { name: "Đỏ", value: "#ef4444" },
  { name: "Xanh dương", value: "#3b82f6" }, { name: "Xanh lá", value: "#22c55e" }, { name: "Vàng", value: "#eab308" },
  { name: "Hồng", value: "#ff61bf" }, { name: "Cam", value: "#f97316" }, { name: "Tím", value: "#a855f7" },
  { name: "Nâu", value: "#92400e" }, { name: "Xám", value: "#71717a" }, { name: "Be", value: "#d6c6a5" }, { name: "Navy", value: "#1e3a8a" },
] as const;
