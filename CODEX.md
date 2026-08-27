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
* **Quy Tắc Hover & Animation (BẮT BUỘC):**
  * Hover chỉ được thay đổi **màu chữ/nền, opacity, border, box-shadow, filter hoặc glow**; trạng thái focus phải dùng `focus-visible` rõ ràng và tương đương hover về khả năng nhận biết.
  * **Không dùng `scale-*`, `translate-*`, thay đổi width/height/padding/margin hoặc transform làm dịch chuyển/phóng to** trên hover, focus hay active. Mọi tương tác phải giữ nguyên hình học và vị trí của block để Grid không rung, lệch hoặc đứt gãy.
  * Transition tương tác dùng thời lượng **160–220ms**, ưu tiên `ease-out`, và chỉ khai báo các thuộc tính thật sự thay đổi; không dùng `transition-all`.
  * Animation xuất hiện nội dung chỉ dùng **fade bằng opacity**, tối đa **480ms**, chạy một lần; không làm nội dung trượt, nảy, phóng to hoặc tạo layout shift.
  * Chỉ cho phép animation lặp vô hạn khi truyền đạt trạng thái đang xử lý, ví dụ `animate-spin` cho biểu tượng loading hoặc `animate-pulse` cho skeleton; dừng ngay khi trạng thái kết thúc.
  * Bắt buộc hỗ trợ `prefers-reduced-motion: reduce`: vô hiệu hóa chuyển động không thiết yếu, rút ngắn animation/transition và không phụ thuộc riêng vào animation để truyền đạt thông tin.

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
* **Giới hạn bạn bè:** ❌ Không giới hạn số lượng bạn bè.
* **Tìm kiếm bạn bè:** Tìm chính xác hoặc gần đúng theo **Số điện thoại** hoặc **Username**.
* **Chi tiết bạn bè `/friends/[profileId]`:** Chỉ hai bên của friendship `accepted` được truy cập. Hiển thị ngày kết bạn từ `responded_at`, số ngày bạn bè theo ngày lịch Việt Nam, tổng cuộc hẹn có cả hai participant và tổng cuộc hẹn `completed` mà cả hai `accepted`; danh sách cuộc hẹn phải phân trang và kiểm tra quyền ở server.
* **Công nợ theo hóa đơn & Đối soát tập trung:** Phải tách `payer_id` khỏi `uploader_id`; tạo duy nhất một debt cho `(receipt_id, creditor_id, debtor_id)`, số nguyên VND > 0. Không tự bù trừ công nợ hai chiều. Công nợ sau khi unfriend hoặc trong cuộc hẹn nhóm được quản lý & đối soát qua trang/modal **Công Nợ Tập Trung** (`/expenses` hoặc `/debts`) hoặc màn `/dates/[id]`.
* **Thanh toán:** Chỉ cho phép `unpaid → submitted → confirmed` hoặc `submitted → rejected → submitted`. Người nợ submit, chủ nợ confirm/reject; reject bắt buộc lý do 1–300 ký tự. Mọi transition có audit, idempotency, concurrency check và notification chống trùng.
* **QR:** Chỉ người nợ được xem QR của chủ nợ cho đúng debt; QR dùng đúng số tiền và mã nội dung duy nhất. Không tạo QR khi thiếu cấu hình ngân hàng và không làm lộ dữ liệu ngoài phạm vi hai bên.

### 3. Vòng đời Cuộc hẹn (Date Lifecycle)
* **Trạng thái cuộc hẹn:**
  * `Pending` (Chờ xác nhận): trạng thái ngay sau khi tạo.
  * `Upcoming` (Sắp diễn ra): chỉ khi chưa đến `starts_at` và có ít nhất 02 người xác nhận tham gia. Nếu có người từ chối nhưng vẫn còn từ 02 người xác nhận, vẫn là `Upcoming`; không bắt buộc 100% đồng ý. Người tạo có quyền xác nhận hoàn thành sớm (`Completed`) hoặc hủy cuộc hẹn (`Cancelled`).
  * `Cancelled` (Đã hủy): nếu chỉ có 01 người được mời và họ từ chối, hoặc tất cả người được mời từ chối; cũng dùng khi người tạo xác nhận cuộc hẹn không hoàn thành hoặc khi quá giờ `starts_at` mà < 2 người `accepted`. Hủy thủ công do user gõ 1–300 ký tự; Hủy tự động bởi hệ thống tự gán lý do mặc định chuẩn.
  * `AwaitingReview` (Chờ đánh giá): tự động gán khi hiện tại vượt qua `starts_at` **VÀ có ít nhất 02 người `accepted`**.
  * `Completed` (Hoàn thành): người tạo xác nhận hoàn thành từ `Upcoming` (hoàn thành sớm trước thời hạn hẹn) hoặc từ `AwaitingReview` $\rightarrow$ **Cộng 1 điểm bạn bè cho tất cả cặp người tham gia đang là bạn bè**.
  * `confirmed_count` đếm các participant có `response = accepted`. **Người tạo cuộc hẹn LUÔN LUÔN mặc định là 1 participant với `response = accepted` ban đầu.** Khi nhiều điều kiện cùng đúng, ưu tiên `Cancelled` do không đủ người / quá giờ, rồi `AwaitingReview`, rồi `Upcoming`, cuối cùng giữ `Pending`.
* **Dress Code:** Tùy chọn, tối đa chọn **3 màu** từ danh sách 13 màu cố định (*Đen, Trắng, Đỏ, Xanh dương, Xanh lá, Vàng, Hồng, Cam, Tím, Nâu, Xám, Be, Navy*).

### 4. Điểm Bạn Bè & Huy Hiệu (Gamification)
* Điểm bạn bè được tính **song phương giữa từng cặp bạn bè**.
* **Chỉ tăng, KHÔNG BAO GIỜ bị trừ**.
* Hoàn thành 1 Date $\rightarrow$ Mọi cặp người tham gia là bạn bè hợp lệ trong Date đó đều được cộng +1 điểm với nhau.
* Hiển thị hệ thống Huy hiệu (Badges) vinh danh khi đạt các cột mốc.
* **Chuỗi hẹn hò theo cặp:** Mỗi cặp bạn bè phải có ít nhất 01 cuộc hẹn `Completed` mà cả hai đều `accepted` trong mỗi tuần lịch Thứ Hai–Chủ Nhật (`Asia/Ho_Chi_Minh`) để giữ chuỗi. Một tuần chỉ cộng tối đa 1; bỏ lỡ trọn một tuần thì `current_streak = 0`, nhưng giữ `longest_streak`.
* Cuộc hẹn nhóm tính chuỗi cho các cặp thành viên đang là bạn bè hợp lệ `accepted`; xử lý phải idempotent và dùng cặp canonical `user_low_id`–`user_high_id`.
* Dashboard hiển thị ngăn xếp top 5 chuỗi đang hoạt động với user hiện tại, sắp xếp theo `current_streak`, `longest_streak`, tuần gần nhất rồi tên; tuyệt đối không dùng tổng số cuộc hẹn hoàn thành thay cho chuỗi.
* **Block Điểm gắn kết:** Lấy top 5 bạn bè theo điểm song phương giảm dần (hòa điểm thì tên A–Z), giữ nguyên kích thước card và chỉ hiển thị 01 người mỗi lần. Tự chuyển bản ghi sau mỗi 10 giây, lặp vòng, tạm dừng khi tab ẩn; chỉ dùng fade opacity và tuân thủ `prefers-reduced-motion`.

### 5. Chia Bill Nâng Cao với AI Gemini (OCR) & Nhập Thủ Công
* **Tách món độc lập (Không gộp theo số lượng):** Mọi món/hạng mục có số lượng $Q > 1$ đều phải được tách thành $Q$ dòng độc lập (mỗi dòng số lượng = 1, đơn giá = thành tiền) cho cả Quét AI OCR và Nhập thủ công.
* **2 Cơ chế chia bill:**
  * **Chia đều:** Tổng bill thực tế (sau khi trừ giảm giá, cộng chi phí phát sinh/thuế/phí) chia đều cho tất cả thành viên xác nhận tham gia ($N$). Không yêu cầu gán món.
  * **Chia theo đầu người (Gán món):** Cho phép gán từng thành viên chịu trách nhiệm chi trả cho từng món cụ thể. Một thành viên có thể chịu trách nhiệm cho nhiều hạng mục trong 1 bill (bao người khác, gọi nhiều món...).
* **Công thức tính toán (Giảm giá & Chi phí phát sinh):**
  * Tiền món của từng người: $\text{itemTotal}_i = \sum \text{tiền các món thành viên } i \text{ chịu trách nhiệm}$.
  * **Giảm giá (Voucher/Khuyến mãi) và Chi phí phát sinh (Ship/Phụ thu/Thuế/Phí DV) đều được CHIA ĐỀU** cho tất cả $N$ thành viên: $\text{tạm tính}_i = \text{itemTotal}_i - \lfloor \text{Giảm giá}/N \rfloor + \lfloor \text{Phát sinh}/N \rfloor$.
* **Thuật toán xử lý phần dư làm tròn (Rounding Remainder):** Làm tròn `Math.floor` về số nguyên VND; dồn chênh lệch phần dư 1–2 VND vào phần tiền của Người trả hóa đơn (`payer_id`) để đảm bảo $\sum \text{finalAmount}_i \equiv \text{Tổng bill thực tế}$. Không tạo công nợ cho người có số tiền $\le 0\text{ VND}$.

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
- [ ] Hệ thống bạn bè không giới hạn số lượng, kết bạn/hủy kết bạn hoạt động chính xác.
- [ ] Màn chi tiết bạn bè tính đúng ngày kết bạn, số ngày, thống kê/lịch sử cuộc hẹn và chỉ hai bên có quyền truy cập.
- [ ] Công nợ, QR và vòng đời `unpaid/submitted/rejected/confirmed` đúng vai trò debtor/creditor, có audit, idempotency, RLS và notification.
- [ ] Luồng tạo Date, chọn bạn bè, chọn Dresscode (tối đa 3 màu) hoạt động mượt mà.
- [ ] OCR hóa đơn bóc tách chính xác và bảng tính chia tiền chuẩn từng đồng (VND), phần dư dồn vào payer.
- [ ] Realtime Chat và Realtime Thông báo hoạt động không bị lag/duplicate tin nhắn.
- [ ] Responsive hoàn hảo trên màn hình điện thoại (mobile viewport).
- [ ] Code sạch, có typing đầy đủ trong TypeScript, không có lỗi linter/build.
