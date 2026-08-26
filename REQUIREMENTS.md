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
- Đặt/đổi ảnh mã QR nhận tiền cá nhân & **Tự động quét bóc tách thông tin bằng Gemini OCR** (nhận diện Mã ngân hàng VietQR, Số tài khoản, Tên chủ tài khoản và auto-fill vào form)
- Đổi username
- Đổi mật khẩu
- Đăng xuất

---

## III. HỆ THỐNG BẠN BÈ

| Hạng mục | Chi tiết |
|----------|----------|
| **Cơ chế kết bạn** | Gửi lời mời → Người nhận chấp nhận/từ chối (giống Facebook) |
| **Hủy kết bạn** | ✅ Có (unfriend) |
| **Giới hạn bạn bè** | ❌ Không giới hạn số lượng bạn bè |
| **Tìm kiếm bạn bè qua** | Số điện thoại hoặc Username |

### Kết quả tìm kiếm hiển thị
- Avatar
- Username
- Số điện thoại (hiển thị đầy đủ hoặc che bớt)
- Điểm bạn bè
- Trạng thái: đã kết bạn / chưa kết bạn

### Màn chi tiết bạn bè `/friends/[profileId]`

#### Quyền truy cập và định danh quan hệ

* Chỉ hai tài khoản thuộc một quan hệ `friendships.status = accepted` mới được mở màn chi tiết của nhau.
* API không được tin `profileId` từ client; phải xác thực user hiện tại là một đầu của quan hệ bạn bè trước khi trả dữ liệu.
* Cặp người dùng luôn được chuẩn hóa thành `user_low_id`–`user_high_id` để truy vấn điểm, chuỗi và công nợ không bị trùng chiều.
* Thông tin tài chính chỉ hiển thị cho đúng hai bên liên quan. RLS phải chặn người thứ ba, kể cả khi họ cùng tham gia cuộc hẹn hoặc cùng hóa đơn.

#### Khối thông tin chung

Màn hình hiển thị avatar, tên, username, điểm gắn kết, chuỗi hiện tại và các thống kê:

| Thông tin | Quy tắc tính |
|---|---|
| **Ngày kết bạn** | Lấy `friendships.responded_at` tại lần lời mời được chuyển sang `accepted`, hiển thị theo `Asia/Ho_Chi_Minh`. |
| **Số ngày là bạn bè** | Số ngày lịch đã trôi qua từ ngày kết bạn đến ngày hiện tại; cùng ngày là `0 ngày`. Không dùng số giờ làm tròn để tránh lệch múi giờ. |
| **Tổng cuộc hẹn đã tạo chung** | Đếm các `dates` có cả hai tài khoản trong `date_participants`, không phụ thuộc ai là người tạo; bao gồm mọi trạng thái để phản ánh toàn bộ lịch sử đã lên kèo. |
| **Tổng cuộc hẹn hoàn thành** | Chỉ đếm `dates.status = completed` và cả hai participant đều có `response = accepted`. |

Các số liệu phải được tính ở server/database, không tải toàn bộ dữ liệu về client để tự đếm.

#### Danh sách cuộc hẹn chung

* Liệt kê các cuộc hẹn có cả hai người trong `date_participants`, mới nhất trước.
* Mỗi item gồm tiêu đề, thời gian, trạng thái cuộc hẹn, phản hồi của hai người, người tạo và tổng số thành viên.
* Cho phép lọc: tất cả, sắp tới, chờ đánh giá, hoàn thành và đã hủy.
* Chọn item điều hướng tới `/dates/[id]`; quyền truy cập vẫn phải được kiểm tra lại ở trang cuộc hẹn.
* Phân trang theo cursor, mặc định 10 bản ghi; không tải toàn bộ lịch sử trong một response.

### Công nợ và thanh toán giữa hai người bạn

#### Cách hình thành công nợ & Quản lý Hóa đơn (Multi-Receipts)

* **Hỗ trợ nhiều hóa đơn trong 1 cuộc hẹn**: Một cuộc hẹn có thể có nhiều hóa đơn do các thành viên khác nhau chi trả (ví dụ: A trả tiền ăn, B trả tiền cafe). Mỗi hóa đơn có `payer_id` (người trả tiền thực tế), danh sách món và bảng phân bổ riêng.
* **Quy tắc 1 người trả đại diện (`payer_id`)**: Mỗi hóa đơn gắn với 1 `payer_id` duy nhất. Nếu có trường hợp 2 người cùng đóng tiền trước cho 1 bữa ăn (co-payers), người dùng tách thành 2 hóa đơn con tương ứng số tiền mỗi người đã thanh toán.
* **Quyền tạo bill**: Mọi thành viên tham gia cuộc hẹn (`response = accepted`) đều có quyền tạo hóa đơn và chọn mình làm `payer_id`.
* **Sinh công nợ**: Sau khi hóa đơn được chốt (`finalized`), hệ thống tính số tiền cuối cùng của từng người:
  * Với mỗi người có phần tiền phải trả $> 0$ và khác `payer_id`, tạo một bản ghi công nợ: `creditor_id = payer_id`, `debtor_id = người phải trả`, `amount = phần tiền cuối cùng (số nguyên VND)`.
  * Không tạo công nợ cho chính người trả bill (`payer_id`).
  * Thành viên có số tiền tính ra $= 0 \text{ VND}$ không sinh bản ghi công nợ.
* **Tính duy nhất**: Mỗi bộ `(receipt_id, creditor_id, debtor_id)` là duy nhất, ngăn việc sinh nợ trùng lặp.

#### Danh sách hóa đơn & Cơ chế Bù trừ Công nợ (Bilateral Debt Netting)

* **Minh bạch theo từng hóa đơn**: Danh sách công nợ hiển thị chi tiết theo từng hóa đơn (tên quán, ngày, tổng tiền, vai trò `Bạn cần trả` hoặc `Bạn cần nhận`, và trạng thái thanh toán).
* **Số dư ròng (Net Balance) & Tất toán bù trừ**:
  * Ở đầu màn hình Chi tiết bạn bè (`/friends/[profileId]`) và Quản lý nợ (`/debts`), hệ thống hiển thị tổng tiền đang nợ, tổng tiền cần nhận và **Số dư ròng (Net Balance)** giữa 2 người (ví dụ: *"A nợ B 100k, B nợ A 60k ➔ A nợ ròng B 40k"*).
  * Cung cấp nút **"Tất toán bù trừ"**: Cho phép tạo 1 mã VietQR động gộp đúng số dư ròng để thanh toán cấn trừ tất cả các khoản nợ hai chiều còn tồn đọng giữa 2 người.
* **Bộ lọc & Phân trang**: Lọc theo tất cả, cần trả, cần nhận, chờ xác nhận (`submitted`), đã thanh toán (`confirmed`). Phân trang theo cursor (mặc định 10 bản ghi).

#### Vòng đời thanh toán (Debt Lifecycle)

```mermaid
stateDiagram-v2
    [*] --> Unpaid : Chốt hóa đơn
    Unpaid --> Submitted : Người nợ báo đã trả (VietQR / Tiền mặt)
    Submitted --> Confirmed : Chủ nợ xác nhận đã nhận đủ tiền
    Submitted --> Rejected : Chủ nợ từ chối (bắt buộc kèm lý do)
    Rejected --> Submitted : Người nợ gửi lại xác nhận
    Confirmed --> [*]
```

| State | Ý nghĩa và quyền thao tác |
|---|---|
| `unpaid` | Chưa báo thanh toán. Người nợ xem ảnh QR / mã VietQR, copy thông tin hoặc chọn trả tiền mặt rồi bấm gửi báo thanh toán. |
| `submitted` | Người nợ đã báo thanh toán; chỉ chủ nợ (`creditor_id`) mới có quyền bấm **"Đã nhận tiền"** (`confirmed`) hoặc **"Chưa nhận được tiền"** (`rejected`). |
| `rejected` | Chủ nợ từ chối nhận tiền, bắt buộc nhập lý do 1–300 ký tự; người nợ nhận thông báo, kiểm tra lại và có thể submit lại. |
| `confirmed` | Chủ nợ đã xác nhận nhận đủ tiền; trạng thái kết thúc, chuyển vào lịch sử đã thanh toán, không thể sửa trực tiếp. |

* **Thanh toán 100%**: Giai đoạn đầu chỉ hỗ trợ thanh toán toàn bộ 100% khoản nợ trong 1 lần, không chia nhỏ trả góp.

#### Bộ công cụ thanh toán & QR chuyển khoản

* **Cấu hình QR cá nhân trong Settings**: Người dùng tải lên ảnh mã QR nhận tiền cá nhân của mình trong Settings tài khoản.
* **Sinh mã thanh toán động**:
  * Khi người nợ mở thanh toán, hệ thống hiển thị ảnh QR nhận tiền của chủ nợ và mã VietQR.
  * Tự động nhúng sẵn **Số tiền nợ chính xác** và **Nội dung chuyển khoản tự sinh** theo cú pháp chuẩn: `DK <Short_Debt_ID> <Username_Người_Nợ>` (ví dụ: `DK D789 nguyen_a` - ngắn gọn, không dấu, chống cắt chữ ngân hàng).
* **Bộ công cụ Copy 1-chạm thông minh**:
  * Nút `Sao chép Số tài khoản`
  * Nút `Sao chép Số tiền chính xác`
  * Nút `Sao chép Nội dung chuyển khoản`
  * Nút `Tải ảnh mã QR về máy`
* **Fallback khi Chủ nợ chưa cài đặt QR**:
  * Vẫn cho phép chốt bill và ghi nhận công nợ bình thường.
  * Màn thanh toán của người nợ hiển thị thông báo *"Chủ nợ chưa thiết lập QR nhận tiền"* kèm nút gửi thông báo in-app nhắc chủ nợ cập nhật QR.
  * Người nợ có thể chọn phương thức *"Thanh toán bằng tiền mặt"*.
  * Khi chủ nợ vừa tải QR lên Settings, màn thanh toán tự động cập nhật hiển thị QR ngay lập tức mà không cần chỉnh sửa bill.

#### Báo đã thanh toán & Xác nhận giao dịch

* **Báo thanh toán**: Người nợ bấm `Tôi đã thanh toán`, chọn phương thức (`Chuyển khoản VietQR` hoặc `Tiền mặt trực tiếp`), có thể nhập ghi chú giao dịch (không bắt buộc ảnh biên lai).
* **An toàn dữ liệu & Chống Race Condition**:
  * Request thanh toán và duyệt tiền phải có `idempotency_key` chống bấm đúp gửi 2 lần.
  * Sử dụng khóa dòng (Row-level Locking) hoặc Optimistic Concurrency trong Database để chống xung đột khi 2 bên thao tác cùng lúc.
* **Xác nhận & Từ chối**:
  * Chủ nợ bấm `Đã nhận tiền` ➔ Chuyển `submitted → confirmed`, lưu `confirmed_at`, `confirmed_by`, gửi thông báo in-app cho người nợ.
  * Chủ nợ bấm `Chưa nhận được tiền` ➔ Bắt buộc nhập lý do 1–300 ký tự (ví dụ: *"Chưa thấy tiền vào Techcombank"*, *"Chuyển thiếu 20k nè"*), chuyển sang `rejected`, gửi thông báo in-app kèm lý do cho người nợ.
* **Tính năng Nhắc nhẹ (Nudge)**:
  * Chủ nợ có nút *"Nhắc thanh toán"* nếu người nợ chưa trả sau 24h.
  * Người nợ có nút *"Nhắc duyệt tiền"* nếu chủ nợ chưa xác nhận submission sau 24h.
  * Giới hạn chống spam: Tối đa **1 lần / 24h** cho mỗi khoản nợ.

#### Khóa Hóa Đơn & Sửa/Hủy Bill Đã Chốt

* **Sửa / Hủy Bill**: Cho phép Người tạo bill hoặc Host HỦY / SỬA bill **NẾU CHƯA CÓ AI trong bill đó chuyển sang trạng thái `confirmed`**.
  * Nếu sửa bill: Hệ thống xóa các khoản nợ cũ chưa thanh toán và tính toán lại bảng công nợ mới.
  * Nếu đã có ít nhất 1 người đã thanh toán (`confirmed`): Khóa cứng bill (**Read-only / Immutable**), tuyệt đối không cho phép sửa/hủy trực tiếp để bảo vệ tính toàn vẹn số tiền đã trả.

#### Bảo lưu nghĩa vụ tài chính & Lịch sử kiểm toán (Audit Trail)

* **Bảo lưu khi Hủy kết bạn (Unfriend)**: Việc hủy kết bạn hoặc xóa quan hệ không làm xóa các nghĩa vụ tài chính chưa hoàn tất; hai bên tiếp tục truy cập và đối soát thanh toán qua **Trang Quản Lý Công Nợ Tập Trung (`/debts`)** hoặc tại **Màn Chi Tiết Cuộc Hẹn (`/dates/[id]`)**.
* **Audit Trail**: Toàn bộ thao tác tài chính (tạo bill, sửa bill, submit thanh toán, confirm, reject kèm lý do) được ghi vết chi tiết vào bảng `debt_audit_logs` (lưu actor, timestamp, action, old_state, new_state, metadata).

#### Thông báo tài chính bắt buộc

* Thông báo tạo công nợ mới sau khi chốt hóa đơn.
* Thông báo người nợ đã báo thanh toán (chuyển khoản / tiền mặt).
* Thông báo chủ nợ đã xác nhận nhận đủ tiền.
* Thông báo chủ nợ từ chối xác nhận (kèm lý do chi tiết).
* Thông báo nhắc thanh toán / nhắc duyệt tiền (Nudge).
* Thông báo nhắc chủ nợ cập nhật mã QR trong Settings.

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
    Pending --> Upcoming : Đủ người xác nhận tham gia và chưa đến giờ bắt đầu
    Pending --> Cancelled : Không còn đủ người tham gia / hủy có lý do
    Upcoming --> AwaitingReview : Vượt qua thời điểm bắt đầu
    Pending --> AwaitingReview : Vượt qua thời điểm bắt đầu
    AwaitingReview --> Completed : Người tạo xác nhận hoàn thành
    AwaitingReview --> Cancelled : Người tạo xác nhận không hoàn thành
    Cancelled --> [*]
    Completed --> [*]
```

| Trạng thái | Mô tả |
|------------|--------|
| **Pending — Chờ xác nhận** | Trạng thái ngay sau khi khởi tạo; chờ phản hồi của người được mời hoặc chờ đủ điều kiện tối thiểu để diễn ra. |
| **Upcoming — Sắp diễn ra** | Chỉ được gán khi thời điểm hiện tại chưa đến `starts_at` và có ít nhất 02 người xác nhận tham gia; với cuộc hẹn từ 3 người trở lên, 02 người xác nhận là mức tối thiểu, không bắt buộc 100% đồng ý. Người từ chối không làm hủy nếu vẫn còn ít nhất 02 người xác nhận. |
| **AwaitingReview — Chờ đánh giá** | Tự động gán khi thời điểm hiện tại đã vượt qua `starts_at` **VÀ có ít nhất 02 người xác nhận tham gia (`accepted`)**. |
| **Completed — Hoàn thành** | Người tạo xác nhận cuộc hẹn đã hoàn thành; chỉ chuyển từ `AwaitingReview`. |
| **Cancelled — Đã hủy** | Hủy do không đủ người tham gia hoặc người tạo xác nhận không hoàn thành. Hủy thủ công do người dùng bấm bắt buộc nhập lý do 1–300 ký tự; Hủy tự động bởi hệ thống được gán string lý do mặc định chuẩn của hệ thống. |

### Quy tắc quyết định trạng thái

* `confirmed_count` là số người có `response = accepted`. **Người tạo cuộc hẹn LUÔN LUÔN mặc định là 1 thành viên tham gia với `response = accepted` ban đầu.**
* Nếu chỉ có 01 người được mời và người đó từ chối, hoặc tất cả người được mời từ chối, trạng thái chuyển `Cancelled`.
* Nếu qua thời điểm `starts_at` mà số người xác nhận `accepted < 2` (ví dụ chỉ có người tạo), hệ thống tự động chuyển sang `Cancelled` với lý do hệ thống: `"Hệ thống tự động hủy do không đủ số lượng người xác nhận tham gia trước giờ hẹn"`.
* Nếu còn ít nhất 02 người xác nhận tham gia và chưa đến `starts_at`, trạng thái chuyển `Upcoming`, kể cả khi có người từ chối. Với 3 người trở lên, không yêu cầu tất cả phải đồng ý.
* Khi nhiều điều kiện cùng xuất hiện, ưu tiên theo thứ tự: `Cancelled` do không còn người hợp lệ / thiếu số lượng khi quá giờ → `AwaitingReview` do quá giờ và đủ $\ge 2$ người → `Upcoming` đủ tối thiểu 02 người → giữ `Pending`.
* Lý do hủy phải được lưu cùng bản ghi thay đổi trạng thái. Phân biệt rõ lý do gõ từ UI (1–300 ký tự) khi hủy thủ công và lý do hệ thống gán tự động khi auto-cancel.

---

## VI. HỆ THỐNG ĐIỂM BẠN BÈ & BADGE (HUY HIỆU)

| Hạng mục | Chi tiết |
|----------|----------|
| **Cơ chế điểm** | Mỗi cuộc hẹn thành công → tất cả người tham gia **+1 điểm** |
| **Trừ điểm** | ❌ Không bao giờ bị trừ, chỉ tăng |
| **Hiển thị điểm** | Điểm bạn bè giữa 2 người, hiển thị riêng với từng người bạn trong danh sách bạn bè |
| **Badge / Huy hiệu** | Hệ thống huy hiệu thành tích khi đạt các mốc điểm/cuộc hẹn (ví dụ: "Cạ cứng", "Thánh đi quẩy",...) |

### Chuỗi hẹn hò theo từng cặp bạn bè

Chuỗi hẹn hò (friendship streak) được tính **riêng cho từng cặp người dùng**, tương tự cơ chế chuỗi lửa. Một cuộc hẹn nhóm có thể duy trì chuỗi cho nhiều cặp bạn bè cùng lúc.

#### Đơn vị và mốc thời gian

* Một chu kỳ được tính theo **tuần lịch Việt Nam**, từ `00:00 Thứ Hai` đến `23:59:59 Chủ Nhật`, múi giờ `Asia/Ho_Chi_Minh`.
* Tuần của cuộc hẹn được xác định theo `starts_at`, sau khi quy đổi về múi giờ Việt Nam.
* Tuần hiện tại chưa kết thúc được xem là thời gian còn lại để giữ chuỗi; không reset chuỗi giữa tuần chỉ vì chưa có cuộc hẹn hoàn thành.

#### Cuộc hẹn hợp lệ để giữ chuỗi

Một cuộc hẹn chỉ được tính cho cặp A–B khi đồng thời thỏa mãn:

* Cuộc hẹn có trạng thái `Completed`.
* A và B đều có `response = accepted` trong cuộc hẹn đó.
* A và B đang là một cặp bạn bè hợp lệ (`friendships.status = accepted`) tại thời điểm cuộc hẹn chuyển sang `Completed`.
* Một cặp chỉ được ghi nhận tối đa **01 lần trong cùng một tuần**; nhiều cuộc hẹn hoàn thành trong tuần không cộng thêm nhiều tuần chuỗi.
* Cuộc hẹn `Pending`, `Upcoming`, `AwaitingReview` hoặc `Cancelled` không được tính.

Với cuộc hẹn nhóm có các thành viên A, B, C cùng xác nhận và hoàn thành, tuần đó được ghi nhận cho tất cả các cặp thành viên **đang là bạn bè của nhau** (ví dụ A–B, A–C; nếu B và C chưa kết bạn thì cặp B–C không tính).

#### Quy tắc tăng, giữ và mất chuỗi

* Chuỗi bắt đầu ở `1` khi cặp bạn bè có tuần hợp lệ đầu tiên.
* Mỗi tuần lịch liên tiếp có ít nhất 01 cuộc hẹn hợp lệ thì `current_streak` tăng thêm `1`.
* Nếu một tuần đã kết thúc mà cặp bạn bè không có cuộc hẹn hợp lệ, chuỗi bị ngắt và `current_streak` trở về `0`.
* Sau khi chuỗi đã ngắt, cuộc hẹn hợp lệ tiếp theo bắt đầu một chuỗi mới từ `1`; giá trị `longest_streak` lịch sử vẫn được giữ lại.
* Việc hủy hoặc không hoàn thành một cuộc hẹn không làm mất chuỗi ngay lập tức nếu trong cùng tuần vẫn có một cuộc hẹn hợp lệ khác.
* Việc tính lại phải idempotent: cùng một cuộc hẹn hoặc cùng một tuần không được cộng chuỗi hai lần khi trigger/job chạy lại.

#### Dữ liệu lưu trữ tối thiểu

Mỗi bản ghi chuỗi đại diện cho một cặp canonical `user_low_id`–`user_high_id` và tối thiểu gồm:

* `current_streak`: số tuần liên tiếp hiện tại.
* `longest_streak`: chuỗi cao nhất từng đạt.
* `last_qualified_week`: ngày Thứ Hai đại diện cho tuần hợp lệ gần nhất.
* `updated_at`: thời điểm tính gần nhất.

Nguồn chân lý vẫn là các cuộc hẹn `Completed` và danh sách participant đã `accepted`; bảng chuỗi chỉ là dữ liệu tổng hợp/cache và phải có khả năng tính lại.

#### Block “Chuỗi hẹn hò” trên Dashboard

* Không hiển thị tổng số cuộc hẹn `Completed` của người dùng.
* Hiển thị dạng **ngăn xếp tối đa 05 người bạn** có `current_streak > 0` với người dùng hiện tại.
* Mỗi item hiển thị avatar, tên người bạn và số tuần chuỗi kèm biểu tượng lửa; ví dụ `🔥 6 tuần`.
* Sắp xếp lần lượt theo: `current_streak` giảm dần → `longest_streak` giảm dần → tuần hợp lệ gần nhất mới nhất → tên người bạn A–Z.
* Nếu không có chuỗi đang hoạt động, hiển thị empty state tiếng Việt và CTA tạo cuộc hẹn.
* UI phải cập nhật sau khi cuộc hẹn chuyển sang `Completed` hoặc khi job kết tuần phát hiện chuỗi đã bị ngắt.

#### Block “Điểm gắn kết” trên Dashboard

* Điểm gắn kết được lấy từ điểm bạn bè song phương giữa người dùng hiện tại và từng người bạn.
* Chọn tối đa **05 người bạn có điểm gắn kết cao nhất**, sắp xếp theo điểm giảm dần; nếu bằng điểm thì sắp xếp tên A–Z để kết quả ổn định.
* Block phải giữ nguyên kích thước của card thống kê hiện tại, **không hiển thị danh sách 5 dòng cùng lúc**.
* Mỗi thời điểm chỉ hiển thị 01 người: avatar, tên, username và số điểm gắn kết.
* Bắt đầu từ người có điểm cao nhất, tự động chuyển lần lượt qua top 5 sau mỗi **10 giây**, hết danh sách thì quay lại người đầu tiên.
* Chỉ dùng hiệu ứng fade opacity khi thay đổi bản ghi; không `scale`, `translate` hoặc làm thay đổi kích thước/layout của card.
* Khi chỉ có 01 người phù hợp thì không chạy bộ đếm tự động. Khi chưa có bạn bè, hiển thị empty state tiếng Việt mà vẫn giữ nguyên kích thước card.
* Tự động tạm dừng khi tab trình duyệt không hiển thị và tiếp tục khi tab hoạt động trở lại; người dùng dùng `prefers-reduced-motion` vẫn nhận thay đổi nội dung nhưng không có animation chuyển cảnh.

---

## VII. THÔNG BÁO (NOTIFICATION) & CHAT

| Hạng mục | Chi tiết |
|----------|----------|
| **Thông báo** | In-app notification cho tất cả sự kiện (lời mời, hủy date, hoàn thành, nhắc giờ,...) |
| **Chat nhóm** | Kênh chat riêng biệt trong từng cuộc hẹn để các thành viên trao đổi trực tiếp |

---

## VIII. CÁC TÍNH NĂNG NÂNG CAO TRONG CUỘC HẸN

### 1. 🧾 Chia Bill / Chi Phí Nâng Cao với AI Gemini (OCR) & Thuật Toán Phân Bổ

#### a. Cơ chế nhập liệu hóa đơn (Hybrid)
- **Tự động OCR hóa đơn bằng Gemini API**: Tải ảnh hóa đơn lên ➔ AI tự động quét và bóc tách dữ liệu:
  - Tên quán/địa điểm
  - Danh sách món/dịch vụ (tên món, số lượng, đơn giá, thành tiền)
  - Tổng tiền hóa đơn gốc
  - Các khoản giảm giá, voucher khuyến mãi, thuế VAT và phí dịch vụ.
- **Tự do chỉnh sửa & Tạo thủ công 100%**:
  - Người dùng có thể chỉnh sửa/thêm/xóa bất kỳ dòng món ăn, giá tiền hoặc phí/voucher nào nếu AI nhận diện chưa chuẩn.
  - Cho phép tạo hóa đơn thủ công từ đầu mà không cần tải ảnh (phục vụ ăn uống quán vỉa hè, chi tiêu không có bill giấy).

#### b. 4 Hình thức phân bổ món ăn (Item Allocation)
Hệ thống hỗ trợ 4 cơ chế gán món linh hoạt cho từng dòng trong hóa đơn:
1. **Món cá nhân (Solo)**: Gán 100% tiền món cho 1 người thụ hưởng cụ thể.
2. **Món chung toàn nhóm (All)**: Chia đều tiền món cho tất cả thành viên tham gia cuộc hẹn (`date_participants`).
3. **Món nhóm nhỏ (Custom Subgroup)**: Tích chọn danh sách một nhóm thành viên cụ thể cùng chia món (ví dụ: 3/5 người uống bia, 2 người không uống sẽ không bị tính tiền bia).
4. **Món theo số lượng / tỷ lệ (Portion-based)**: Phân bổ theo số phần (ví dụ: A ăn 2 phần, B ăn 1 phần).

#### c. Phân bổ Khuyến mãi (Voucher) và Thuế / Phí dịch vụ (Equal Split)
- **Cơ chế chia đều**: Tổng số tiền giảm giá/voucher và tổng số tiền Thuế VAT / Phí dịch vụ được **chia đều cho tất cả thành viên tham gia chia bill** trong hóa đơn đó:
  $$\text{Discount}_{\text{mỗi người}} = \frac{\text{Tổng Voucher}}{\text{Số người tham gia chia bill}}$$
  $$\text{Fee/Tax}_{\text{mỗi người}} = \frac{\text{Tổng Thuế + Phí}}{\text{Số người tham gia chia bill}}$$
  $$\text{Tiền tạm tính}_i = \text{Tiền món}_i - \text{Discount}_{\text{mỗi người}} + \text{Fee/Tax}_{\text{mỗi người}}$$

#### d. Thuật toán làm tròn tiền VND & Bảo toàn Tổng tiền 100% (Zero-Sum Invariant)
- **Làm tròn xuống số nguyên VND (`Math.floor`)**:
  - Tiền phải trả của từng người nợ được làm tròn về số nguyên VND:
    $$\text{FinalAmount}_i = \lfloor \text{Tiền tạm tính}_i \rfloor$$
  - Phần dư lẻ 1–2 VND phát sinh do phép chia được **dồn toàn bộ vào phần tiền của Người trả hóa đơn (`payer_id`)**:
    $$\text{FinalAmount}_{\text{payer}} = \text{TotalReceiptAmount} - \sum_{i \neq \text{payer}} \text{FinalAmount}_i$$
  - **Bất biến tài chính bắt buộc**: $\sum_{i=1}^{n} \text{FinalAmount}_i \equiv \text{TotalReceiptAmount}$ chính xác 100%, không bao giờ lệch 1 đồng.
- **Thành viên có tiền phải trả $= 0 \text{ VND}$**: Không tạo bản ghi công nợ trong hệ thống.
- **Bảng tổng hợp chi trả**: Hiển thị chi tiết từng người đã ăn món gì, được giảm bao nhiêu, chịu thuế bao nhiêu và số tiền cuối cùng cần thanh toán.

### 2. 🗳️ Bình Chọn (Voting)
- Bình chọn địa điểm / thời gian / hoạt động giữa các thành viên trong cuộc hẹn trước khi chốt.

### 3. 🗺️ Tích hợp Google Maps
- Tìm kiếm, hiển thị địa điểm hẹn trực quan và lấy chỉ đường.

### 4. 📸 Album Ảnh Kỷ Niệm (Date Memories)

#### a. Điều kiện & Quyền hạn
- **Thời điểm mở album**: Chỉ kích hoạt và cho phép tải ảnh khi cuộc hẹn chuyển sang trạng thái **`Completed` (Hoàn thành)**.
- **Quyền upload**: Chỉ những người tham gia có trạng thái xác nhận **`response = accepted`** (bao gồm cả Người tạo cuộc hẹn - Host).
- **Quyền xóa ảnh**:
  - **Chính chủ upload**: Được quyền xóa ảnh do chính mình tải lên.
  - **Host (Người tạo cuộc hẹn)**: Có quyền quản trị, được phép xóa bất kỳ ảnh nào trong album cuộc hẹn đó.
  - Các thành viên khác không được xóa ảnh của người khác.

#### b. Giới hạn kỹ thuật & Quy cách File
- **Số lượng ảnh tối đa**: Tối đa **10 ảnh / mỗi cuộc hẹn** (tính chung cho cả album).
- **Batch upload**: Cho phép chọn và tải lên tối đa **10 ảnh / lần**.
- **Dung lượng tối đa**: Tối đa **5MB / file ảnh**.
- **Định dạng file**: Hỗ trợ `JPG`, `PNG`, `WEBP`, `HEIC` (hệ thống tự động nén và chuyển đổi tối ưu sang `WEBP` client-side trước khi tải lên Supabase Storage).

#### c. Tương tác & Chú thích (Caption & Reaction)
- **Chú thích (Caption)**: Tùy chọn, tối đa **50 ký tự** cho mỗi ảnh.
- **Thả cảm xúc (Reactions)**: Hỗ trợ đa cảm xúc trên từng bức ảnh (Thả tim ❤️, Haha 😂, Thích 👍, v.v.). Thành viên có thể bấm để thả, đổi hoặc gỡ reaction của mình.
- **Tải ảnh (Download)**: Cho phép tải từng ảnh đơn lẻ về máy.
- **Ảnh bìa cuộc hẹn**: Giữ nguyên avatar mặc định theo chủ đề/màu sắc của cuộc hẹn, không dùng ảnh album làm ảnh bìa.

#### d. Giao diện hiển thị (UI/UX)
- **Chế độ hiển thị danh sách**: Dạng lưới chuẩn (**CSS Grid responsive**), các ô ảnh vuông/tỉ lệ đồng đều, bo góc, hiệu ứng hover mượt mà.
- **Chế độ xem chi tiết (Lightbox Modal)**: Bấm vào ảnh mở popup phóng to toàn màn hình, hỗ trợ phím mũi tên hoặc nút điều hướng để lướt qua lại giữa các ảnh.
- **Thông tin hiển thị trong Lightbox**: Avatar & Username người đăng, thời gian đăng, caption (nếu có), danh sách reaction kèm số lượng, nút tải về và nút xóa (hiển thị khi có quyền).

#### e. Thông báo In-app
- Khi cuộc hẹn được Host xác nhận chuyển sang `Completed`, hệ thống tự động gửi thông báo in-app đến tất cả thành viên tham gia (`accepted`): *"Cuộc hẹn [Tên cuộc hẹn] đã hoàn thành! Hãy cùng chia sẻ những bức ảnh kỷ niệm đáng nhớ nhé 📸"*.

### 5. 💳 Tự động nhận diện QR & Thông tin Ngân hàng bằng Gemini OCR trong Cài đặt (Bank QR Auto-Detection)

#### a. Mục tiêu & Nghiệp vụ
- Khi người dùng tải lên ảnh mã QR tài khoản cá nhân (ảnh chụp màn hình từ App ngân hàng, ảnh in VietQR, ảnh thẻ ngân hàng...), hệ thống sử dụng **Gemini Vision (Gemini 2.5 Flash)** để tự động quét, nhận diện và trích xuất thông tin tài khoản.
- Tự động điền (Auto-fill) các trường dữ liệu:
  1. **Mã ngân hàng (Bank Code)**: Tự động chuẩn hóa về mã ngân hàng ngắn chuẩn VietQR (ví dụ: `MB`, `VCB`, `TCB`, `ICB`, `BIDV`, `ACB`, `VPB`, `TPB`, `STB`, `VBA`, `MSB`, `OCB`, `SHB`, `HDB`, `VIB`, `CAKE`, `TIMO`,...).
  2. **Số tài khoản (Account Number)**: Bóc tách chính xác chuỗi số tài khoản nhận tiền.
  3. **Tên chủ tài khoản (Account Name)**: Tự động chuẩn hóa chữ IN HOA (không dấu hoặc có dấu theo ngân hàng).

#### b. Quy trình & Trải nghiệm người dùng (UX)
1. **Chọn ảnh**: Người dùng bấm nút *"Tải ảnh QR cá nhân"* hoặc *"Thay ảnh QR"*.
2. **Quét thông minh**: Trong quá trình upload, hệ thống hiển thị trạng thái đang xử lý bằng AI: *"✨ Gemini đang nhận diện ngân hàng, STK & chủ tài khoản..."*.
3. **Điền thông tin tự động**:
   - Nếu nhận diện thành công: Tự động cập nhật 3 ô input (Mã NH, STK, Tên chủ tài khoản) và thông báo Toast: *"✨ Đã nhận diện thành công: [Mã NH] - [STK] - [Tên chủ TK]. Hãy kiểm tra lại trước khi lưu!"*.
   - Nếu ảnh mờ / không thể bóc tách đầy đủ: Toast cảnh báo nhẹ nhàng: *"Không thể tự nhận diện đầy đủ thông tin từ ảnh, bạn có thể nhập bổ sung bằng tay."* Ảnh QR vẫn được lưu bình thường và không làm gián đoạn luồng sử dụng.
4. **Xác nhận & Lưu**: Người dùng có toàn quyền kiểm tra, chỉnh sửa lại nếu cần trước khi nhấn nút *"Lưu tài khoản nhận tiền"*.

---

## IX. LỊCH SỬ & HIỂN THỊ

- **Trang lịch sử**: Bộ lọc trạng thái (thành công/thất bại/hủy), thời gian, người tham gia, thống kê tổng quan và truy cập album kỷ niệm cũ.
- **Trang chi tiết bạn bè**: Thông tin quan hệ, thống kê và danh sách cuộc hẹn chung, điểm/chuỗi theo cặp, danh sách công nợ hai chiều, QR thanh toán và luồng báo–xác nhận thanh toán có audit.
- **Trang chính (Dashboard)**: Cuộc hẹn sắp tới, lời mời chờ, điểm bạn bè, quick create, huy hiệu đạt được và block top 5 chuỗi hẹn hò theo từng cặp bạn bè.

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
