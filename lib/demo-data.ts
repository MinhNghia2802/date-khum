import type { DatePlan, Profile } from "@/types";

export const currentUser: Profile = {
  id: "me",
  fullName: "Minh Anh",
  username: "@minhanh",
  phone: "0987 654 321",
  friendshipScore: 24,
};

export const friends: Profile[] = [
  { id: "an", fullName: "Gia An", username: "@giaan", phone: "0901 ••• 842", friendshipScore: 18, status: "friend" },
  { id: "linh", fullName: "Khánh Linh", username: "@khanhlinh", phone: "0932 ••• 109", friendshipScore: 12, status: "friend" },
  { id: "duy", fullName: "Quang Duy", username: "@quangduy", phone: "0877 ••• 536", friendshipScore: 9, status: "friend" },
  { id: "nhi", fullName: "Yến Nhi", username: "@yennhi", phone: "0966 ••• 218", friendshipScore: 7, status: "friend" },
  { id: "bao", fullName: "Hoàng Bảo", username: "@hoangbao", phone: "0914 ••• 657", friendshipScore: 4, status: "friend" },
];

export const pendingRequests: Profile[] = [
  { id: "my", fullName: "Trà My", username: "@tramy", phone: "0888 ••• 225", status: "pending" },
  { id: "tung", fullName: "Thanh Tùng", username: "@thanhtung", phone: "0908 ••• 612", status: "pending" },
];

export const dates: DatePlan[] = [
  {
    id: "sinh-nhat-linh",
    title: "Sinh nhật Linh tuổi 24",
    description: "Một tối thật vui, ăn ngon rồi cùng nhau chụp thật nhiều ảnh nhé.",
    startsAt: "2026-08-29T18:30:00+07:00",
    endsAt: "2026-08-29T22:30:00+07:00",
    status: "upcoming",
    creatorId: "me",
    participants: [currentUser, ...friends.slice(0, 4)],
    dressCode: ["Hồng", "Trắng"],
    activities: [
      { id: "a1", title: "Ăn tối tại Pizza 4P’s", location: "Saigon Centre, Quận 1", startTime: "18:30", votes: 5, hasVoted: true },
      { id: "a2", title: "Chụp photobooth", location: "Life4cuts Nguyễn Huệ", startTime: "20:30", votes: 4 },
    ],
  },
  {
    id: "camping-tri-an",
    title: "Camping hồ Trị An",
    description: "Trốn thành phố hai ngày một đêm.",
    startsAt: "2026-09-05T06:00:00+07:00",
    endsAt: "2026-09-06T15:00:00+07:00",
    status: "pending",
    creatorId: "an",
    participants: [currentUser, friends[0], friends[2], friends[4]],
    dressCode: ["Be", "Nâu", "Trắng"],
    activities: [
      { id: "a3", title: "Cắm trại ven hồ", location: "Hồ Trị An, Đồng Nai", votes: 3 },
      { id: "a4", title: "Nướng BBQ", votes: 4, hasVoted: true },
    ],
  },
  {
    id: "coffee-cuoi-tuan",
    title: "Cà phê cuối tuần",
    startsAt: "2026-08-16T09:00:00+07:00",
    endsAt: "2026-08-16T11:30:00+07:00",
    status: "completed",
    creatorId: "linh",
    participants: [currentUser, friends[1], friends[3]],
    dressCode: [],
    activities: [{ id: "a5", title: "Cà phê và tám chuyện", location: "Oromia Coffee, Quận 3", votes: 3 }],
  },
];

export const notifications = [
  { id: "n1", title: "Trà My muốn kết bạn", detail: "Vừa xong", unread: true, href: "/friends" },
  { id: "n2", title: "Camping hồ Trị An", detail: "Gia An mời bạn tham gia", unread: true, href: "/dates/camping-tri-an" },
  { id: "n3", title: "Cuộc hẹn đã được xác nhận", detail: "Sinh nhật Linh tuổi 24 · 2 giờ trước", unread: false, href: "/dates/sinh-nhat-linh" },
];

export const statusLabels = {
  pending: "Chờ xác nhận",
  upcoming: "Sắp diễn ra",
  awaiting_review: "Chờ đánh giá",
  completed: "Đã hoàn thành",
  cancelled: "Đã hủy",
} as const;

export const dressCodeColors = [
  { name: "Đen", value: "#18181b" },
  { name: "Trắng", value: "#f5f5f4" },
  { name: "Đỏ", value: "#ef4444" },
  { name: "Xanh dương", value: "#3b82f6" },
  { name: "Xanh lá", value: "#22c55e" },
  { name: "Vàng", value: "#eab308" },
  { name: "Hồng", value: "#ff61bf" },
  { name: "Cam", value: "#f97316" },
  { name: "Tím", value: "#a855f7" },
  { name: "Nâu", value: "#92400e" },
  { name: "Xám", value: "#71717a" },
  { name: "Be", value: "#d6c6a5" },
  { name: "Navy", value: "#1e3a8a" },
];
