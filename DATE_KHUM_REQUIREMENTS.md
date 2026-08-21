# 📋 Tổng Hợp Yêu Cầu Project "Date khum?"

> Tài liệu này tổng hợp toàn bộ yêu cầu dựa trên câu trả lời và yêu cầu cập nhật mới nhất của bạn.

---

## I. TỔNG QUAN & MỤC TIÊU

| Hạng mục | Chi tiết |
|----------|----------|
| **Tên ứng dụng** | Date khum? |
| **Đối tượng** | Nhóm bạn bè thân (5–15 người) |
| **Quy mô ban đầu** | Dưới 20 người dùng |
| **Ngôn ngữ UI** | Chỉ tiếng Việt |
| **Nền tảng** | Web (chỉ web, không có kế hoạch mobile app) |
| **Mục đích** | Kết bạn, tìm kiếm bạn bè, đặt lịch hẹn đi chơi cùng nhau và quản lý hoạt động nhóm |

---

## II. XÁC THỰC & TÀI KHOẢN

| Hạng mục | Chi tiết |
|----------|----------|
| **Đăng ký bằng** | Số điện thoại (bắt buộc, dùng để đăng nhập) + Mật khẩu + Username (unique) |
| **Avatar** | Cho phép đặt lúc đăng ký hoặc bổ sung sau |
| **Xác minh OTP** | ❌ Không cần |
| **Đăng nhập MXH** | ❌ Không hỗ trợ (chỉ phone + password) |
| **Yêu cầu mật khẩu** | Không yêu cầu độ mạnh, tùy người dùng |

### Quy tắc Username
- Có tiền tố `@` (giống Instagram/Twitter, ví dụ: `@datekhum`)
- Tối thiểu **3 ký tự** (không tính `@`)
- Cho phép sử dụng: chữ cái, số, dấu `.` và dấu `_`
- **Bắt buộc unique** (không trùng giữa các tài khoản)
- Có thể tìm kiếm bạn bè qua username

### Chức năng Settings
- Đặt/đổi avatar
- Đổi username
- Đổi mật khẩu
- Đăng xuất

---

## III. HỆ THỐNG BẠN BÈ

| Hạng mục | Chi tiết |
|----------|----------|
| **Cơ chế kết bạn** | Gửi lời mời → Người nhận chấp nhận/từ chối (giống Facebook) |
| **Hủy kết bạn** | ✅ Có (unfriend) |
| **Giới hạn bạn bè** | Tối đa **10 người** |
| **Tìm kiếm bạn bè qua** | Số điện thoại hoặc Username |

### Kết quả tìm kiếm hiển thị
- Avatar
- Username
- Số điện thoại (hiển thị đầy đủ hoặc che bớt)
- Điểm bạn bè
- Trạng thái: đã kết bạn / chưa kết bạn

---

## IV. TẠO LỊCH HẸN (DATE)

| Hạng mục | Chi tiết |
|----------|----------|
| **Người tham gia tối đa** | Không giới hạn (miễn là đã kết bạn với người tạo) |
| **Thời gian** | Cho phép chọn khoảng thời gian: ngày bắt đầu → ngày kết thúc (hỗ trợ hẹn nhiều ngày) |
| **Số hoạt động tối đa** | Không giới hạn |

### Thông tin cuộc hẹn
1. **Tiêu đề cuộc hẹn**
2. **Thời gian**: Ngày bắt đầu → Ngày kết thúc, Giờ hẹn
3. **Người tham gia**: Chọn từ danh sách bạn bè
4. **Danh sách hoạt động** (không giới hạn số lượng, tích hợp bình chọn & Google Maps)
5. **Dress code** (tùy chọn, tối đa 3 màu)

### Mỗi hoạt động gồm
| Trường | Bắt buộc? |
|--------|-----------|
| Tên hoạt động | ✅ Bắt buộc |
| Địa điểm | Tùy chọn (Tích hợp Google Maps) |
| Link tham khảo | Tùy chọn, **tối đa 1 link** |
| Thứ tự hoạt động | ✅ Có thể sắp xếp |

### Dress Code
- **Tùy chọn** (có thể bỏ qua khi tạo hẹn)
- Chọn tối đa **3 màu** từ bộ **13 màu**:

| Màu | Tên |
|-----|-----|
| ⚫ | Đen (Black) |
| ⚪ | Trắng (White) |
| 🔴 | Đỏ (Red) |
| 🔵 | Xanh dương (Blue) |
| 🟢 | Xanh lá (Green) |
| 🟡 | Vàng (Yellow) |
| 🩷 | Hồng (Pink) |
| 🟠 | Cam (Orange) |
| 🟣 | Tím (Purple) |
| 🟤 | Nâu (Brown) |
| 🩶 | Xám (Gray) |
| 🫘 | Be (Beige) |
| 🫐 | Navy (Xanh navy) |

---

## V. TRẠNG THÁI & VÒNG ĐỜI CUỘC HẸN

### Sơ đồ trạng thái

```mermaid
stateDiagram-v2
    [*] --> Pending : Tạo cuộc hẹn
    Pending --> Confirmed : Tất cả người được mời xác nhận
    Pending --> Cancelled : Người tạo hủy
    Confirmed --> InProgress : Đến giờ hẹn
    Confirmed --> Cancelled : Người tạo hủy
    InProgress --> Completed : Người tạo xác nhận thành công
    InProgress --> Failed : Người tạo xác nhận thất bại
    Cancelled --> [*]
    Completed --> [*]
    Failed --> [*]
```

| Trạng thái | Mô tả |
|------------|--------|
| **Pending** | Vừa tạo, chờ tất cả người được mời phản hồi |
| **Confirmed** | Tất cả người được mời đã xác nhận tham gia |
| **In Progress** | Đang diễn ra |
| **Completed** | Người tạo xác nhận cuộc hẹn thành công |
| **Failed** | Người tạo xác nhận cuộc hẹn thất bại |
| **Cancelled** | Người tạo hủy cuộc hẹn |

---

## VI. HỆ THỐNG ĐIỂM BẠN BÈ & BADGE (HUY HIỆU)

| Hạng mục | Chi tiết |
|----------|----------|
| **Cơ chế điểm** | Mỗi cuộc hẹn thành công → tất cả người tham gia **+1 điểm** |
| **Trừ điểm** | ❌ Không bao giờ bị trừ, chỉ tăng |
| **Hiển thị điểm** | Điểm bạn bè giữa 2 người, hiển thị riêng với từng người bạn trong danh sách bạn bè |
| **Badge / Huy hiệu** | Hệ thống huy hiệu thành tích khi đạt các mốc điểm/cuộc hẹn (ví dụ: "Cạ cứng", "Thánh đi quẩy",...) |

---

## VII. THÔNG BÁO (NOTIFICATION) & CHAT

| Hạng mục | Chi tiết |
|----------|----------|
| **Thông báo** | In-app notification cho tất cả sự kiện (lời mời, hủy date, hoàn thành, nhắc giờ,...) |
| **Chat nhóm** | Kênh chat riêng biệt trong từng cuộc hẹn để các thành viên trao đổi trực tiếp |

---

## VIII. CÁC TÍNH NĂNG NÂNG CAO TRONG CUỘC HẸN

### 1. 🧾 Chia Bill / Chi Phí Nâng Cao với AI Gemini (OCR)
- **Tự động OCR hóa đơn bằng Gemini API**: Tải ảnh hóa đơn lên -> AI tự động quét và bóc tách dữ liệu:
  - Danh sách món/dịch vụ và giá tiền tương ứng
  - Tổng tiền hóa đơn
  - Các khoản giảm giá, voucher, thuế/phí dịch vụ
- **Gán Bill linh hoạt**:
  - Gán từng món cho người tham gia cụ thể (hoặc chia đều món đó cho nhóm)
  - Tự động tính toán số tiền cuối cùng mỗi người cần trả (đã áp dụng trừ khuyến mãi theo tỷ lệ/số tiền)
  - Bảng tổng hợp chi trả rõ ràng cho từng thành viên trong cuộc hẹn.

### 2. 🗳️ Bình Chọn (Voting)
- Bình chọn địa điểm / thời gian / hoạt động giữa các thành viên trong cuộc hẹn trước khi chốt.

### 3. 🗺️ Tích hợp Google Maps
- Tìm kiếm, hiển thị địa điểm hẹn trực quan và lấy chỉ đường.

### 4. 📸 Album Ảnh Kỷ Niệm
- Cho phép người tham gia tải ảnh lên album chung của cuộc hẹn sau khi hoàn thành.

---

## IX. LỊCH SỬ & HIỂN THỊ

- **Trang lịch sử**: Bộ lọc trạng thái (thành công/thất bại/hủy), thời gian, người tham gia, thống kê tổng quan và truy cập album kỷ niệm cũ.
- **Trang chính (Dashboard)**: Cuộc hẹn sắp tới, lời mời chờ, điểm bạn bè, quick create, huy hiệu đạt được.

---

## X. GIAO DIỆN & TRẢI NGHIỆM

| Hạng mục | Chi tiết |
|----------|----------|
| **Phong cách** | Tối giản, hiện đại (Minimalist) |
| **Chế độ** | Chỉ Dark Mode |
| **Font chữ** | Inter (Sans-serif) |
| **Logo & Brand Asset** | File logo chính: `/Date-khum-logo.png` (nằm trong `public/Date-khum-logo.png`), hiển thị tại Header, Auth, Favicon |
| **Icon Library** | `lucide-react` (nét vẽ đồng bộ, tinh gọn, kích thước chuẩn) |
| **Responsive** | Cân bằng cả Desktop và Mobile |
| **Color Palette** | Background: `#1C1540` \| Header/Title: `#FF61BF` \| Text: `#F2EDE3` |
| **Bố cục & Grid System** | Bắt buộc tuân theo **CSS Grid / Flexbox chuẩn**. Các block nội dung xếp ngang hàng phải có **cùng kích thước chiều cao (Equal Height)**, bố trí khoa học, tuyệt đối không thò thụt |

---

## XI. KỸ THUẬT & TRIỂN KHAI

| Layer | Đề xuất tech stack |
|-------|-------------------|
| **Framework** | **Next.js 15** (App Router) |
| **UI Library** | **Tailwind CSS v4 + Shadcn/ui** |
| **State** | **Zustand** |
| **Backend & DB** | **Supabase** (Auth, Database, Realtime Chat/Notification, Storage lưu ảnh/hoá đơn) |
| **AI Integration** | **Gemini API** (google-genai / Gemini 2.5 Flash OCR hoá đơn) |
| **Deployment** | **Vercel** |

---

> **Tài liệu này là nguồn chân lý (source of truth)** cho toàn bộ quá trình phát triển project Date khum?

