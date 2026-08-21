# 🤖 QUY TẮC PHÁT TRIỂN & CHỈ THỊ DÀNH CHO CODEX / AI AGENT (PROJECT: "DATE KHUM?")

> **BẮT BUỘC:** Tất cả các AI Agent (Codex, OpenAI Codex, Antigravity, Claude, Cursor, Gemini...) trước khi đọc code, đề xuất kiến trúc hoặc viết mã cho dự án **"Date khum?"** PHẢI đọc kỹ và tuân thủ tuyệt đối các quy tắc trong tài liệu này.
> 
> **Nguồn chân lý (Source of Truth):** [`DATE_KHUM_REQUIREMENTS.md`](file:///e:/date-khum/DATE_KHUM_REQUIREMENTS.md)

---

## 📌 I. NGUYÊN TẮC CỐT LÕI (CORE PRINCIPLES)

1. **Tuân thủ đúng nghiệp vụ trong requirements:** Không tự ý thay đổi luồng nghiệp vụ, không lược bỏ tính năng, không tự ý bổ sung các tính năng rườm rà vượt ngoài phạm vi yêu cầu khi chưa có sự đồng ý của User.
2. **Giao diện 100% Tiếng Việt:** Tất cả nhãn (labels), tiêu đề, nút bấm, placeholder, thông báo lỗi (validation/error), toast, thông báo realtime đều phải viết bằng **Tiếng Việt** tự nhiên, thân thiện và chính xác.
3. **Chất lượng UI/UX chuẩn cao cấp:** Không làm giao diện sơ sài dạng MVP cơ bản. Phải áp dụng đúng design system: mượt mà, responsive tốt trên cả Mobile lẫn Desktop, micro-interactions, dark mode chuẩn chỉnh.
4. **Bảo mật & RLS First:** Sử dụng Supabase với Row Level Security (RLS) chặt chẽ cho toàn bộ các bảng (Users, Friends, Dates, Activities, Expenses, Chat, Photos, Notifications...).

---

## 🎨 II. DESIGN SYSTEM, LOGO & BỐ CỤC UI (BẮT BUỘC)

* **Logo Dự Án (Brand Asset):**
  * Sử dụng file logo chính thức tại: `public/Date-khum-logo.png` (đường dẫn web: `/Date-khum-logo.png`).
  * Tích hợp đồng bộ tại: Thanh điều hướng Header, màn hình Đăng ký / Đăng nhập (Auth), Favicon trình duyệt và các nơi hiển thị thương hiệu.
* **Icon Library:**
  * Thống nhất dùng duy nhất `lucide-react` cho toàn bộ icon chức năng (kích thước chuẩn 16px/20px/24px, nét vẽ tối giản, đồng bộ độ dày nét).
* **Chế độ hiển thị:** **Dark Mode độc quyền** (Không hỗ trợ/không tạo nút chuyển Light Mode).
* **Bảng màu chủ đạo (Color Palette Tokens):**
  * `Background chính`: `#1C1540` (Deep Dark Purple / Tím than sâu)
  * `Header / Accent / Tiêu đề / Điểm nhấn`: `#FF61BF` (Vibrant Pink / Hồng Neon)
  * `Text / Chữ chính`: `#F2EDE3` (Warm Ivory / Trắng ngà dịu mắt)
  * `Surface / Card / Container`: Các sắc độ tím đậm, slate tím hài hòa với nền `#1C1540` (kết hợp hiệu ứng glassmorphism / backdrop-blur tinh tế).
* **Typography:** Font **Inter** (Sans-serif) làm font mặc định.
* **Bố Cục Khoa Học & Hệ Thống Grid (Grid System Rules - BẮT BUỘC):**
  * Mọi layout dashboard, danh sách, form, thẻ card phải xây dựng trên hệ thống **CSS Grid & Flexbox chuẩn chỉ**.
  * **Cùng kích thước hàng ngang (Equal Height & Width):** Tất cả các block/card nội dung được xếp ngang hàng nhau **BẮT BUỘC PHẢI CÓ CÙNG SIZE CHIỀU CAO** (`h-full`, `items-stretch`, `grid grid-cols-...`).
  * **Tuyệt đối không "thò thụt":** Không để xảy ra tình trạng mỗi block một kích thước lộn xộn, lệch hàng hay đứt gãy bố cục.
  * Tuân thủ hệ quy chuẩn khoảng cách (spacing scale thống nhất: `gap-4`, `gap-6`, `p-4`, `p-6`).

---

## 🛠️ III. TECH STACK CHUẨN

* **Frontend:** **Next.js 15** (App Router, Server Actions / Route Handlers, React 19 / React 18).
* **Styling:** **Tailwind CSS v4** + **Shadcn/ui** (Radix UI primitives).
* **State Management:** **Zustand** cho Client State toàn cục (Auth state, Date draft, Realtime cache).
* **Backend, Database & Storage:** **Supabase**
  * Supabase Auth (Phone + Password authentication).
  * Supabase PostgreSQL Database.
  * Supabase Realtime (Broadcast & Postgres Changes cho Chat & Notifications).
  * Supabase Storage (Buckets: `avatars`, `receipts`, `date-photos`).
* **AI Integration:** **Gemini API** (`@google/genai` hoặc `google-genai` với model Gemini Flash) chuyên trách bóc tách OCR hóa đơn & gợi ý chia bill.

---

## 📋 IV. QUY TẮC NGHIỆP VỤ ĐẶC THÙ (KHÔNG ĐƯỢC VI PHẠM)

### 1. Tài khoản & Đăng nhập
* **Đăng nhập:** Định danh bằng **Số điện thoại** + **Mật khẩu**.
* **Username:**
  * Bắt buộc có tiền tố `@` (ví dụ: `@nguyenvana`).
  * Tối thiểu 3 ký tự (sau `@`), gồm chữ cái, số, `.`, `_`.
  * **Bắt buộc Unique** (không trùng lặp).
* **KHÔNG:** Không làm OTP SMS, không làm đăng nhập mạng xã hội (Google, Facebook...), không áp đặt độ phức tạp mật khẩu phiền toái.

### 2. Hệ thống Bạn bè (Friendship)
* **Giới hạn cứng:** Mỗi tài khoản có **TỐI ĐA 10 BẠN BÈ**. Khi đã đủ 10 bạn, hệ thống phải chặn không cho gửi hoặc chấp nhận thêm lời mời kết bạn mới (kèm thông báo rõ ràng).
* **Tìm kiếm bạn bè:** Tìm chính xác hoặc gần đúng theo **Số điện thoại** hoặc **Username**.

### 3. Vòng đời Cuộc hẹn (Date Lifecycle)
* **Trạng thái cuộc hẹn:**
  * `Pending`: Chờ tất cả bạn bè được mời bấm xác nhận tham gia.
  * `Confirmed`: 100% người được mời đã xác nhận.
  * `InProgress`: Đang trong khoảng thời gian diễn ra cuộc hẹn.
  * `Completed`: Người tạo xác nhận cuộc hẹn thành công $\rightarrow$ **Cộng 1 điểm bạn bè cho tất cả người tham gia**.
  * `Failed`: Người tạo xác nhận cuộc hẹn thất bại.
  * `Cancelled`: Người tạo hủy cuộc hẹn (chỉ khả dụng khi đang ở `Pending` hoặc `Confirmed`).
* **Dress Code:** Tùy chọn, tối đa chọn **3 màu** từ danh sách 13 màu cố định (*Đen, Trắng, Đỏ, Xanh dương, Xanh lá, Vàng, Hồng, Cam, Tím, Nâu, Xám, Be, Navy*).

### 4. Điểm Bạn Bè & Huy Hiệu (Gamification)
* Điểm bạn bè được tính **song phương giữa từng cặp bạn bè**.
* **Chỉ tăng, KHÔNG BAO GIỜ bị trừ**.
* Hoàn thành 1 Date $\rightarrow$ Mọi cặp người tham gia trong Date đó đều được cộng +1 điểm với nhau.
* Hiển thị hệ thống Huy hiệu (Badges) vinh danh khi đạt các cột mốc.

### 5. Chia Bill Nâng Cao với AI Gemini (OCR)
* Tải ảnh hóa đơn $\rightarrow$ Gửi lên Gemini API với Structured Prompt $\rightarrow$ Trả về JSON gồm:
  * Danh sách món/dịch vụ + đơn giá
  * Tổng tiền bill gốc
  * Tiền thuế / phí dịch vụ
  * Giảm giá / Khuyến mãi / Voucher
* Cho phép gán từng món cho người cụ thể hoặc chia đều.
* Tự động trừ khuyến mãi và chia đều thuế/phí theo tỷ lệ phần trăm tiền món của từng người.

---

## 📂 V. CẤU TRÚC THƯ MỤC DỰ ÁN ĐỀ XUẤT (STANDARDIZED STRUCTURE)

```
date-khum/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Route group: /login, /register
│   ├── (main)/                 # Route group: /dashboard, /friends, /history, /profile
│   │   └── dates/              # /dates/[id], /dates/create
│   ├── api/                    # Route handlers (AI OCR, webhooks, etc.)
│   ├── globals.css             # Tailwind & theme variables
│   └── layout.tsx              # Root Layout (Dark mode, Fonts, Providers)
├── components/                 # UI Components
│   ├── ui/                     # Shadcn components (Button, Dialog, Input, etc.)
│   ├── common/                 # Header, Sidebar, BottomNav, Notifications
│   ├── dates/                  # DateCard, ActivityList, DressCodePicker, DateChat
│   ├── expenses/               # BillScanner, ItemAssignment, ExpenseSummary
│   └── friends/                # FriendList, FriendSearch, FriendRequestModal
├── hooks/                      # Custom React hooks (useRealtimeChat, useNotifications)
├── lib/                        # Utility functions, Supabase Client/Server, Gemini SDK
│   ├── supabase/               # Supabase client, server, middleware
│   ├── gemini.ts               # Gemini OCR prompt & parser logic
│   └── utils.ts                # Tailwind merge, formatting helpers
├── store/                      # Zustand stores (useAuthStore, useDateStore)
├── types/                      # TypeScript definitions (database.types.ts, date.ts...)
├── supabase/                   # Supabase migrations, seed data, RLS policies
│   └── migrations/
└── DATE_KHUM_REQUIREMENTS.md   # Source of truth requirements
```

---

## ⚠️ VI. CHECKLIST KIỂM THỬ TRƯỚC KHI BÀN GIAO (AGENT DEFINITION OF DONE)

- [ ] Logo chính thức `Date-khum-logo.png` được hiển thị sắc nét, đúng tỷ lệ tại Header, Auth và Favicon.
- [ ] Bố cục giao diện tuân thủ Grid System: Các block nội dung ngang hàng có cùng chiều cao (equal height), không bị thò thụt hay lệch kích thước.
- [ ] Giao diện đúng mã màu `#1C1540`, `#FF61BF`, `#F2EDE3` và thuần Dark Mode.
- [ ] Không có text Tiếng Anh trên UI người dùng.
- [ ] Giới hạn tối đa 10 bạn bè hoạt động chính xác.
- [ ] Luồng tạo Date, chọn bạn bè, chọn Dresscode (tối đa 3 màu) hoạt động mượt mà.
- [ ] OCR hóa đơn bóc tách chính xác và bảng tính chia tiền chuẩn từng đồng (VND).
- [ ] Realtime Chat và Realtime Thông báo hoạt động không bị lag/duplicate tin nhắn.
- [ ] Responsive hoàn hảo trên màn hình điện thoại (mobile viewport).
- [ ] Code sạch, có typing đầy đủ trong TypeScript, không có lỗi linter/build.

