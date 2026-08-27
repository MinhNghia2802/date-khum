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
| **Mục đích** | Kết bạn, tìm kiếm bạn bè, trò chuyện trực tiếp 1-1 (Messenger / Locket style), đặt lịch hẹn đi chơi cùng nhau và quản lý hoạt động nhóm |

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

#### Cách hình thành công nợ

* Mỗi hóa đơn phải có `payer_id` xác định người thực tế đã thanh toán; `uploader_id` chỉ là người tải ảnh và không mặc định là chủ nợ.
* Sau khi hóa đơn được chốt, hệ thống lấy số tiền cuối cùng của từng người từ bảng chia bill sau khi phân bổ món, thuế, phí và khuyến mãi.
* Với mỗi người có phần phải trả khác `payer_id`, tạo một công nợ: `creditor_id = payer_id`, `debtor_id = người phải trả`, `amount = phần tiền cuối cùng`.
* Không tạo công nợ cho chính người trả hóa đơn. Số tiền dùng số nguyên VND và phải lớn hơn `0`.
* Mỗi bộ `(receipt_id, creditor_id, debtor_id)` là duy nhất để thao tác lưu/chạy lại không tạo công nợ trùng.
* Các khoản hai chiều không tự động bù trừ để giữ lịch sử hóa đơn minh bạch. Có thể bổ sung tính năng bù trừ sau bằng một nghiệp vụ riêng.

#### Danh sách hóa đơn trên màn chi tiết bạn bè

* Chỉ hiển thị hóa đơn tạo ra công nợ trực tiếp giữa hai người đang xem.
* Mỗi item hiển thị cuộc hẹn, tên cửa hàng, ngày hóa đơn, tổng hóa đơn, số tiền giữa hai người, vai trò `Bạn cần trả` hoặc `Bạn cần nhận`, và trạng thái thanh toán.
* Có bộ lọc: tất cả, cần trả, cần nhận, chờ xác nhận và đã thanh toán.
* Hiển thị tổng tiền đang cần trả và tổng tiền đang cần nhận ở đầu tab; chỉ cộng các khoản chưa `confirmed`.
* Phân trang cursor, mặc định 10 bản ghi.

#### Vòng đời thanh toán

```mermaid
stateDiagram-v2
    [*] --> Unpaid : Chốt hóa đơn
    Unpaid --> Submitted : Người nợ báo đã chuyển khoản
    Submitted --> Confirmed : Chủ nợ xác nhận đã nhận tiền
    Submitted --> Rejected : Chủ nợ từ chối xác nhận
    Rejected --> Submitted : Người nợ gửi lại thông tin thanh toán
    Confirmed --> [*]
```

| State | Ý nghĩa và quyền thao tác |
|---|---|
| `unpaid` | Chưa báo thanh toán. Người nợ được xem QR và gửi xác nhận đã chuyển khoản. |
| `submitted` | Người nợ đã báo thanh toán; chỉ chủ nợ được xác nhận hoặc từ chối. |
| `rejected` | Chủ nợ từ chối, bắt buộc nhập lý do 1–300 ký tự; người nợ có thể gửi lại. |
| `confirmed` | Chủ nợ đã xác nhận nhận đủ tiền; trạng thái kết thúc, không sửa trực tiếp. |

Phiên bản đầu chỉ hỗ trợ thanh toán **toàn bộ một khoản nợ**, chưa hỗ trợ trả một phần. Mọi thay đổi trạng thái phải lưu actor, thời gian và lịch sử audit; không ghi đè làm mất sự kiện cũ.

#### QR thanh toán

* Người dùng có thể cấu hình tài khoản nhận tiền gồm ngân hàng, số tài khoản và tên chủ tài khoản trong Settings.
* Chỉ người đang nợ mới được lấy QR của chủ nợ cho đúng khoản nợ.
* QR chứa đúng số tiền, thông tin ngân hàng và nội dung chuyển khoản duy nhất, ví dụ `DK <short_payment_id>` để đối soát.
* Không nhúng API key hoặc dữ liệu ngân hàng nhạy cảm vào client ngoài các trường cần thiết để hiển thị QR.
* Nếu chủ nợ chưa cấu hình tài khoản nhận tiền, hiển thị hướng dẫn liên hệ/chuyển khoản thủ công; không cho tạo QR giả hoặc thiếu dữ liệu.

#### Báo đã thanh toán và xác nhận

* Người nợ bấm `Tôi đã thanh toán`, xác nhận số tiền và có thể nhập mã giao dịch/ghi chú hoặc tải ảnh biên lai; request phải có idempotency key.
* Hệ thống chuyển `unpaid/rejected → submitted`, lưu `submitted_at`, `submitted_by` và gửi thông báo realtime/in-app cho chủ nợ.
* Chủ nợ bấm `Đã nhận tiền` để chuyển `submitted → confirmed`, lưu `confirmed_at`, `confirmed_by` và thông báo cho người nợ.
* Chủ nợ có thể `Chưa nhận được tiền`; bắt buộc lý do 1–300 ký tự, chuyển sang `rejected` và thông báo cho người nợ.
* Người nợ không được tự chuyển khoản nợ sang `confirmed`; chủ nợ không được tạo submission thay người nợ.
* API phải dùng optimistic concurrency hoặc kiểm tra state hiện tại để ngăn hai request đồng thời xác nhận/từ chối cùng một khoản.
* Sau khi hủy kết bạn hoặc giữa các thành viên chưa là bạn bè trong cuộc hẹn nhóm, lịch sử và nghĩa vụ tài chính chưa hoàn tất vẫn không bị xóa; người dùng truy cập và đối soát thanh toán qua **Trang/Modal Quản Lý Công Nợ Tập Trung** (`/expenses` hoặc `/debts`) hoặc trực tiếp tại **Màn Chi Tiết Cuộc Hẹn** (`/dates/[id]`).

#### Thông báo bắt buộc

* Tạo công nợ mới sau khi chốt hóa đơn.
* Người nợ báo đã thanh toán.
* Chủ nợ xác nhận đã nhận tiền.
* Chủ nợ từ chối xác nhận, kèm lý do.
* Thông báo liên kết trực tiếp tới màn chi tiết bạn bè và đúng khoản thanh toán, đồng thời chống gửi trùng khi request được retry.

---

## IV. TẠO LỊCH HẸN (DATE)

| Hạng mục | Chi tiết |
|----------|----------|
| **Người tham gia tối đa** | Không giới hạn (miễn là đã kết bạn với người tạo) |
| **Thời gian** | Chọn 01 ngày cụ thể diễn ra cuộc hẹn (loại bỏ chọn giờ bắt đầu/kết thúc và không chọn ngày kết thúc) |
| **Số hoạt động tối đa** | Không giới hạn |

### Thông tin cuộc hẹn
1. **Tiêu đề cuộc hẹn**
2. **Ngày hẹn**: Chọn ngày diễn ra cuộc hẹn (`starts_at` đại diện cho ngày hẹn)
3. **Người tham gia**: Chọn từ danh sách bạn bè
4. **Danh sách hoạt động** (không giới hạn số lượng, mỗi hoạt động có thể có giờ bắt đầu tùy chọn, tích hợp bình chọn & Google Maps)
5. **Dress code** (tùy chọn, tối đa 3 màu)

### Mỗi hoạt động gồm
| Trường | Bắt buộc? |
|--------|-----------|
| Tên hoạt động | ✅ Bắt buộc |
| Giờ hoạt động (`startTime`) | Tùy chọn (ví dụ: `19:00`) |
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

### Chỉnh sửa cuộc hẹn (Edit Date)

* **Quyền hạn truy cập & thực hiện:** Chỉ duy nhất người tạo cuộc hẹn (`creator_id`) mới có quyền chỉnh sửa thông tin cuộc hẹn. Người tham gia thông thường chỉ có quyền xem, phản hồi lời mời và bình chọn hoạt động.
* **Trạng thái cho phép chỉnh sửa:**
  * Chỉ cho phép chỉnh sửa khi cuộc hẹn đang ở trạng thái **`Pending`** (Chờ xác nhận) hoặc **`Upcoming`** (Sắp diễn ra - khi chưa kết thúc ngày hẹn).
  * Khóa chỉnh sửa tuyệt đối (Read-only) khi cuộc hẹn đã chuyển sang `AwaitingReview` (đã qua ngày hẹn), `Completed` (đã hoàn thành) hoặc `Cancelled` (đã hủy).
* **Phạm vi thông tin được phép chỉnh sửa:**
  * **Tiêu đề cuộc hẹn (`title`):** Bắt buộc, 1–100 ký tự.
  * **Mô tả (`description`):** Tùy chọn, tối đa 500 ký tự.
  * **Ngày hẹn (`starts_at`):** Cho phép thay đổi ngày diễn ra cuộc hẹn. Hệ thống tự động đánh giá lại trạng thái cuộc hẹn sau khi dời ngày.
  * **Trang phục (Dress Code):** Tùy chọn, chọn tối đa 3 màu từ 13 màu chuẩn.
  * **Danh sách hoạt động (`activities`):** Cho phép thêm mới, chỉnh sửa tên/giờ hoạt động/địa điểm (Google Maps)/link tham khảo, xóa bớt, sắp xếp lại thứ tự. Hoạt động giữ nguyên ID sẽ giữ nguyên số lượt bình chọn (`activity_votes`); hoạt động bị xóa sẽ tự động xóa các vote liên quan.
  * **Thành viên tham gia (`participants`):** Cho phép mời thêm bạn bè (thành viên mới thêm vào có trạng thái ban đầu là `pending`). Chỉ cho phép xóa bớt người đang ở trạng thái `pending` hoặc `declined`, không tự ý xóa người đã `accepted`. Người tạo (`creator_id`) luôn là thành viên cố định.
* **Bảo toàn dữ liệu & Phản hồi:** Chỉnh sửa cuộc hẹn KHÔNG làm reset trạng thái `accepted` của những thành viên đã đồng ý trước đó. Cập nhật `updated_at = now()`.
* **Thông báo hệ thống (Notifications):** Gửi thông báo in-app/realtime cho toàn bộ thành viên trong cuộc hẹn khi có cập nhật; gửi thông báo mời tham gia mới cho thành viên vừa được thêm vào.

### Nút "Quản lý cuộc hẹn" trên Màn Chi Tiết (`/dates/[id]`)

Dành riêng cho người tạo cuộc hẹn (`creator_id`), hiển thị dạng **Dropdown Menu** điều phối các hành động quản trị:
1. **Chỉnh sửa cuộc hẹn:** Mở form/modal chỉnh sửa cuộc hẹn (chỉ khả dụng khi cuộc hẹn đang ở trạng thái `Pending` hoặc `Upcoming`).
2. **Đánh dấu hoàn thành cuộc hẹn:** Xác nhận hoàn thành cuộc hẹn (khả dụng khi đang `Upcoming` để hoàn thành sớm hoặc `AwaitingReview`) $\rightarrow$ Kích hoạt cộng 1 điểm bạn bè cho các cặp bạn bè tham gia.
3. **Hủy cuộc hẹn:** Mở popup nhập lý do hủy bắt buộc 1–300 ký tự $\rightarrow$ Chuyển trạng thái sang `Cancelled`.

---

## V. TRẠNG THÁI & VÒNG ĐỜI CUỘC HẸN

### Sơ đồ trạng thái

```mermaid
stateDiagram-v2
    [*] --> Pending : Tạo cuộc hẹn
    Pending --> Upcoming : Đủ người xác nhận tham gia và chưa qua ngày hẹn
    Pending --> Cancelled : Không còn đủ người tham gia / hủy có lý do
    Upcoming --> Completed : Người tạo xác nhận hoàn thành sớm
    Upcoming --> AwaitingReview : Đã qua ngày hẹn (hết ngày)
    Pending --> AwaitingReview : Đã qua ngày hẹn (hết ngày)
    AwaitingReview --> Completed : Người tạo xác nhận hoàn thành
    AwaitingReview --> Cancelled : Người tạo xác nhận không hoàn thành
    Cancelled --> [*]
    Completed --> [*]
```

| Trạng thái | Mô tả |
|------------|--------|
| **Pending — Chờ xác nhận** | Trạng thái ngay sau khi khởi tạo; chờ phản hồi của người được mời hoặc chờ đủ điều kiện tối thiểu để diễn ra. |
| **Upcoming — Sắp diễn ra** | Chỉ được gán khi thời điểm hiện tại chưa kết thúc ngày hẹn (`starts_at` tính đến hết 23:59:59 của ngày hẹn) và có ít nhất 02 người xác nhận tham gia; với cuộc hẹn từ 3 người trở lên, 02 người xác nhận là mức tối thiểu, không bắt buộc 100% đồng ý. Người từ chối không làm hủy nếu vẫn còn ít nhất 02 người xác nhận. Tại trạng thái này, người tạo có quyền xác nhận hoàn thành sớm cuộc hẹn (`Completed`) trước/trong ngày hoặc hủy cuộc hẹn (`Cancelled`). |
| **AwaitingReview — Chờ đánh giá** | Tự động gán khi thời điểm hiện tại đã vượt qua ngày hẹn (sau 23:59:59 của ngày hẹn theo `Asia/Ho_Chi_Minh`) **VÀ có ít nhất 02 người xác nhận tham gia (`accepted`)**. |
| **Completed — Hoàn thành** | Người tạo xác nhận cuộc hẹn đã hoàn thành; cho phép chuyển từ `Upcoming` (xác nhận hoàn thành trong ngày hoặc sớm hơn) hoặc chuyển từ `AwaitingReview` (xác nhận hoàn thành sau khi qua ngày hẹn). |
| **Cancelled — Đã hủy** | Hủy do không đủ người tham gia hoặc người tạo xác nhận không hoàn thành. Hủy thủ công do người dùng bấm bắt buộc nhập lý do 1–300 ký tự; Hủy tự động bởi hệ thống được gán string lý do mặc định chuẩn của hệ thống. |

### Quy tắc quyết định trạng thái

* `confirmed_count` là số người có `response = accepted`. **Người tạo cuộc hẹn LUÔN LUÔN mặc định là 1 thành viên tham gia với `response = accepted` ban đầu.**
* Nếu chỉ có 01 người được mời và người đó từ chối, hoặc tất cả người được mời từ chối, trạng thái chuyển `Cancelled`.
* Nếu qua hết ngày hẹn (`starts_at` sau 23:59:59) mà số người xác nhận `accepted < 2` (ví dụ chỉ có người tạo), hệ thống tự động chuyển sang `Cancelled` với lý do hệ thống: `"Hệ thống tự động hủy do không đủ số lượng người xác nhận tham gia trong ngày hẹn"`.
* Nếu còn ít nhất 02 người xác nhận tham gia và chưa qua ngày hẹn, trạng thái chuyển `Upcoming`, kể cả khi có người từ chối. Với 3 người trở lên, không yêu cầu tất cả phải đồng ý.
* Người tạo cuộc hẹn có quyền xác nhận hoàn thành (`Completed`) ngay từ trạng thái `Upcoming` (hoàn thành sớm hoặc trong ngày hẹn) hoặc từ trạng thái `AwaitingReview` (sau khi đã qua ngày hẹn).
* Khi nhiều điều kiện cùng xuất hiện, ưu tiên theo thứ tự: `Cancelled` do không còn người hợp lệ / thiếu số lượng khi quá ngày hẹn → `AwaitingReview` do qua ngày hẹn và đủ $\ge 2$ người → `Upcoming` đủ tối thiểu 02 người → giữ `Pending`.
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

## VII. HỆ THỐNG TRÒ CHUYỆN (DIRECT CHAT - MESSENGER / LOCKET STYLE) & THÔNG BÁO

### 1. 💬 Màn Hình Trò Chuyện Độc Lập (`/chat` & `/chat/[friendId]`)

Tính năng Trò chuyện được **tách biệt hoàn toàn thành một module độc lập**, mang phong cách tương tác nhanh và gần gũi của **Messenger** kết hợp trải nghiệm chia sẻ hình ảnh thân mật kiểu **Locket**.

> ⚠️ **Quy tắc cốt lõi:** Cuộc hẹn (`/dates/[id]`) **KHÔNG CÒN** gắn với tính năng Trò chuyện và không còn chứa tab/block Trò chuyện. Màn chi tiết cuộc hẹn chỉ tập trung vào Tổng quan, Hoạt động & Bình chọn, Chia bill (Gemini OCR) và Album ảnh kỷ niệm.

```mermaid
flowchart LR
    A[Màn hình Trò chuyện /chat] --> B[Danh sách Hội thoại bạn bè]
    A --> C[Khung Chat 1-1 với bạn bè]
    D[Màn Chi tiết bạn bè /friends/id] -- Nút Nhắn tin --> C
    E[Màn Danh sách bạn bè /friends] -- Nút Nhắn tin --> C
```

#### a. Cấu trúc Giao diện (Messenger / Locket Layout)
* **Tuyến đường (Routes):**
  * `/chat`: Màn hình trò chuyện trung tâm.
  * `/chat/[friendId]`: Cửa sổ trò chuyện trực tiếp 1-1 với bạn bè có ID tương ứng.
* **Bố cục Desktop:**
  * **Cột trái (Danh sách hội thoại):** Chiếm ~320px–380px. Hiển thị ô tìm kiếm nhanh bạn bè, danh sách bạn bè đã kết bạn (`friendships.status = accepted`), avatar, tên, username, trích đoạn tin nhắn mới nhất (`last_message`), thời gian gửi và huy hiệu số tin chưa đọc (Unread badge).
  * **Cột phải (Cửa sổ chat 1-1):** Header hiển thị avatar, tên người bạn, username và nút truy cập nhanh trang cá nhân bạn bè (`/friends/[friendId]`). Khung hiển thị luồng tin nhắn cuộn mượt mà; thanh công cụ soạn tin nhắn ở đáy hỗ trợ nhập văn bản, chọn emoji và gửi ảnh đính kèm (Locket-style photo).
* **Bố cục Mobile:**
  * Tại `/chat`: Hiển thị danh sách các cuộc hội thoại bạn bè toàn màn hình.
  * Khi bấm vào một người bạn: Chuyển sang `/chat/[friendId]` hiển thị khung chat 1-1 kèm nút quay lại (Back button) danh sách hội thoại.

#### b. Phân quyền & Bảo mật RLS (Row Level Security)
* **Điều kiện nhắn tin:** Chỉ **hai tài khoản đang là bạn bè hợp lệ** (`friendships.status = accepted`) mới được phép tạo hội thoại, đọc và gửi tin nhắn cho nhau.
* **Chuẩn hóa cặp hội thoại (Canonical Identity):** Mỗi cặp bạn bè được định danh duy nhất theo cặp `user_low_id`–`user_high_id` (hoặc `conversation_id` duy nhất giữa 2 user) để tránh phân mảnh dữ liệu.
* **Quyền riêng tư tuyệt đối:** Supabase RLS chặn hoàn toàn mọi user thứ ba truy cập hoặc lắng nghe channel realtime của cuộc trò chuyện không thuộc về họ.
* **Khi Hủy kết bạn (Unfriend):**
  * Cuộc hội thoại tự động chuyển sang chế độ **Chỉ đọc (Read-only)** để lưu giữ kỷ niệm lịch sử.
  * Khóa ô nhập tin nhắn và hiển thị thông báo: *"Hai bạn hiện không còn là bạn bè. Hãy kết bạn lại để tiếp tục trò chuyện."*

#### c. Định dạng & Loại tin nhắn
* **Tin nhắn văn bản (Text):** Độ dài từ **1 đến 1.000 ký tự**; tự động cắt khoảng trắng thừa đầu/cuối (`trim()`), không cho phép gửi tin nhắn rỗng.
* **Gửi ảnh trực tiếp (Locket / Photo Sharing):**
  * Cho phép người dùng gửi ảnh nhanh trong lúc trò chuyện (khoảnh khắc thường ngày, ảnh đồ ăn, ảnh check-in...).
  * Dung lượng ảnh tối đa: **5MB**, định dạng: `JPG`, `PNG`, `WebP`.
  * Upload an toàn qua Supabase Storage bucket `chat-attachments`.
* **Tính bất biến (Immutability):** Không hỗ trợ chỉnh sửa nội dung tin nhắn sau khi gửi để bảo đảm tính minh bạch.
* **Mốc thời gian hiển thị thông minh:** Gom nhóm tin nhắn theo ngày (*Hôm nay, Hôm qua, dd/MM/yyyy*); hiển thị giờ gửi chi tiết (*HH:mm*) theo múi giờ `Asia/Ho_Chi_Minh`.

#### d. Quản lý trạng thái Đã đọc / Chưa đọc (Read Receipts & Unread Badges)
* **Lưu vết mốc đọc:** Bảng dữ liệu lưu trường `last_read_at` của từng người dùng trong cuộc hội thoại.
* **Tự động đánh dấu đã đọc:** Khi người dùng mở cửa sổ chat 1-1 với một người bạn, hệ thống tự động cập nhật `last_read_at = now()`.
* **Công thức đếm tin chưa đọc (Unread Count):**
  $$\text{unread\_count} = \text{Count}(\text{messages}) \text{ thỏa mãn: } \text{conversation\_id} = \text{target\_conv} \land \text{created\_at} > \text{last\_read\_at} \land \text{sender\_id} \neq \text{auth.uid()}$$
* **Hiển thị Badge số tin chưa đọc:**
  * Hiển thị chấm hồng / số đếm trên từng item bạn bè trong danh sách `/chat`.
  * Hiển thị tổng số tin chưa đọc (`total_unread_chat`) trên thanh điều hướng Header/Sidebar (icon `MessageCircle`).

#### e. Realtime & Trải nghiệm tương tác (UX)
* **Đồng bộ thời gian thực (Supabase Realtime):** Lắng nghe sự kiện `INSERT` trên bảng tin nhắn realtime; cập nhật tức thì cả nội dung chat lẫn vị trí hội thoại lên đầu danh sách.
* **Chống trùng lặp (Deduplication):** Client kiểm tra `id` tin nhắn trước khi append vào state để tránh duplicate giữa optimistic state và broadcast response.
* **Tự động cuộn:** Tự động cuộn xuống cuối màn hình khi có tin nhắn mới hoặc khi vừa mở khung chat.
* **Phím tắt nhập liệu:** Nhấn `Enter` để gửi tin nhắn, `Shift + Enter` để xuống dòng.

---

### 2. 🔔 Hệ Thống Thông Báo (Notifications)

* **Thông báo sự kiện cuộc hẹn:** Lời mời tham gia cuộc hẹn mới, thành viên phản hồi lời mời, cập nhật thời gian/địa điểm, hủy cuộc hẹn, hoàn thành cuộc hẹn, nhắc nhở trước giờ hẹn.
* **Thông báo bạn bè:** Lời mời kết bạn mới, lời mời được chấp nhận.
* **Thông báo công nợ:** Hóa đơn mới phát sinh công nợ, người nợ báo đã chuyển khoản, chủ nợ xác nhận đã nhận tiền, chủ nợ từ chối kèm lý do.
* **Kênh truyền tải:** Thông báo in-app realtime (Supabase Realtime) + Toast notification tức thời.

---

## VIII. CÁC TÍNH NĂNG NÂNG CAO TRONG CUỘC HẸN

### 1. 🧾 Chia Bill / Chi Phí Nâng Cao với AI Gemini (OCR) & Nhập Thủ Công

* **Quy tắc tách món độc lập (Không gộp theo số lượng)**:
  * Áp dụng bắt buộc cho cả **Quét hóa đơn bằng OCR AI (Gemini)** và **Nhập thủ công**.
  * Không gộp chung các món giống nhau theo số lượng $Q > 1$. Mọi hạng mục có số lượng $Q$ đều phải được phân rã/tách thành $Q$ dòng đơn lẻ độc lập (mỗi dòng số lượng = 1 và thành tiền = đơn giá).
  * *Ví dụ:* Hóa đơn có 2 Nước lọc A (45.000đ/chai), 1 Cafe B (55.000đ/cốc), 1 Nước ép C (60.000đ/ly). Khi OCR hoặc nhập thủ công, hệ thống phải tách thành **4 dòng riêng biệt**:
    1. Nước lọc A (45.000đ)
    2. Nước lọc A (45.000đ)
    3. Cafe B (55.000đ)
    4. Nước ép C (60.000đ)
  * Đối với AI Gemini: Structured prompt yêu cầu mô hình AI tự động làm phẳng (flatten/unbundle) các món có số lượng $> 1$ thành từng phần tử item độc lập.
  * Đối với Nhập thủ công: Hệ thống hỗ trợ người dùng nhập nhanh hoặc tự động sinh các dòng độc lập tương ứng để dễ dàng phân bổ.

* **2 Cơ chế chia bill linh hoạt (Split Modes)**:
  * **Cơ chế 1 — Chia đều cho tất cả thành viên (Split Equally)**:
    * Không yêu cầu gán món cho từng thành viên.
    * Lấy toàn bộ tổng hóa đơn thực tế (bao gồm tiền món, cộng chi phí phát sinh/thuế/phí, trừ giảm giá/voucher) chia đều cho số lượng thành viên xác nhận tham gia cuộc hẹn ($N$).
    * Số tiền tạm tính mỗi người $= \lfloor \text{Tổng bill} / N \rfloor$.
  * **Cơ chế 2 — Chia theo đầu người / Gán món cho từng thành viên (Split by Item Assignment)**:
    * Cho phép gán từng thành viên chịu trách nhiệm chi trả cho từng món/hạng mục trong bill.
    * *Ví dụ:*
      * Nước lọc A (1) $\rightarrow$ Chịu trách nhiệm: Thành viên A
      * Nước lọc A (2) $\rightarrow$ Chịu trách nhiệm: Thành viên B
      * Cafe B $\rightarrow$ Chịu trách nhiệm: Thành viên C
      * Nước ép C $\rightarrow$ Chịu trách nhiệm: Thành viên D
    * Cho phép **1 thành viên chịu trách nhiệm cho nhiều hạng mục trong cùng 1 bill** (phục vụ trường hợp bao bạn bè, thanh toán hộ, gọi nhiều món...).
    * Trường hợp món dùng chung cho một nhóm: Cho phép chọn nhiều thành viên cùng chia món đó (chia đều tiền món đó cho số người được chọn). Nếu không gán ai cụ thể, món đó được chia đều cho tất cả thành viên.

* **Công thức tính toán — Phân bổ Giảm giá & Chi phí phát sinh**:
  * Các hạng mục cấu thành hóa đơn:
    * **Tổng tiền món (Subtotal)**: Tổng tiền các món/dịch vụ đơn lẻ.
    * **Giảm giá / Voucher / Khuyến mãi (`discount`)**: Số tiền được giảm trừ trên hóa đơn.
    * **Chi phí phát sinh (`extraFee` bao gồm: tiền ship, phụ thu, thuế VAT, phí dịch vụ...)**: Các khoản chi phí cộng thêm ngoài tiền món.
  * **Quy tắc cốt lõi:** Cả **Giảm giá** và **Chi phí phát sinh** đều được **CHIA ĐỀU** vào số tiền phải thanh toán của mỗi thành viên tham gia chia bill (không chia theo tỷ lệ % tiền món).
  * **Công thức chi tiết cho từng thành viên $i$**:
    $$\text{itemTotal}_i = \sum \text{tiền các món thành viên } i \text{ chịu trách nhiệm}$$
    $$\text{discountPerMember} = \left\lfloor \frac{\text{Tổng giảm giá}}{N} \right\rfloor$$
    $$\text{extraPerMember} = \left\lfloor \frac{\text{Tổng chi phí phát sinh}}{N} \right\rfloor$$
    $$\text{tạm tính}_i = \text{itemTotal}_i - \text{discountPerMember} + \text{extraPerMember}$$

* **Thuật toán xử lý phần dư làm tròn (Rounding Remainder) & Chốt công nợ**:
  * Làm tròn toàn bộ số tiền về số nguyên VND (`Math.floor`).
  * Tính khoản chênh lệch làm tròn: $\Delta = \text{Tổng bill thực tế} - \sum_{i=1}^N \text{tạm tính}_i$.
  * Toàn bộ khoản chênh lệch $\Delta$ (1–2 VND hoặc phần dư phép chia) được dồn trực tiếp vào phần tiền của Người trả hóa đơn (`payer_id`) để đảm bảo $\sum \text{finalAmount}_i \equiv \text{Tổng bill thực tế}$.
  * Không tạo công nợ cho chính người trả hóa đơn (`payer_id`) hoặc các thành viên có tổng tiền phải trả $\le 0\text{ VND}$.

* **Ví dụ minh họa chuẩn**:
  * Giả sử cuộc hẹn có 2 thành viên A và B cùng tham gia:
    * Nước lọc A: 45.000 VND $\rightarrow$ Chịu trách nhiệm chi trả: Thành viên A
    * Cafe B: 55.000 VND $\rightarrow$ Chịu trách nhiệm chi trả: Thành viên B
    * Giảm giá (Voucher): 30.000 VND $\rightarrow$ Mỗi người được giảm $30.000 / 2 = 15.000\text{ VND}$
    * Chi phí phát sinh (Ship / Phụ thu / Phí DV): 10.000 VND $\rightarrow$ Mỗi người chịu thêm $10.000 / 2 = 5.000\text{ VND}$
    * $\Rightarrow$ **Tổng tiền A phải thanh toán:** $45.000 - 15.000 + 5.000 = 35.000\text{ VND}$
    * $\Rightarrow$ **Tổng tiền B phải thanh toán:** $55.000 - 15.000 + 5.000 = 45.000\text{ VND}$
    * *Kiểm tra:* Tổng bill gốc = $45.000 + 55.000 - 30.000 + 10.000 = 80.000\text{ VND}$. Tổng tiền A + B = $35.000 + 45.000 = 80.000\text{ VND}$ (Chính xác tuyệt đối).

### 2. 🗳️ Bình Chọn (Voting)
- Bình chọn địa điểm / thời gian / hoạt động giữa các thành viên trong cuộc hẹn trước khi chốt.

### 3. 🗺️ Tích hợp Google Maps
- Tìm kiếm, hiển thị địa điểm hẹn trực quan và lấy chỉ đường.

### 4. 📸 Album Ảnh Kỷ Niệm
- Cho phép người tham gia tải ảnh lên album chung của cuộc hẹn sau khi hoàn thành.

---

## IX. LỊCH SỬ & HIỂN THỊ

- **Trang Trò chuyện (`/chat` & `/chat/[friendId]`)**: Trung tâm nhắn tin 1-1 trực tiếp phong cách Messenger / Locket giữa các bạn bè, xem lịch sử tin nhắn, gửi ảnh khoảnh khắc và quản lý danh sách hội thoại kèm unread badge.
- **Trang chi tiết bạn bè (`/friends/[profileId]`)**: Thông tin quan hệ, thống kê và danh sách cuộc hẹn chung, điểm/chuỗi theo cặp, danh sách công nợ hai chiều, QR thanh toán, luồng báo–xác nhận thanh toán có audit và nút shortcut mở phòng chat 1-1 với bạn đó.
- **Trang lịch sử (`/history`)**: Bộ lọc trạng thái (thành công/thất bại/hủy), thời gian, người tham gia, thống kê tổng quan và truy cập album kỷ niệm cũ.
- **Trang chính (Dashboard)**: Cuộc hẹn sắp tới, lời mời chờ, điểm bạn bè, quick create, huy hiệu đạt được và block top 5 chuỗi hẹn hò theo từng cặp bạn bè.
- **Trang chi tiết cuộc hẹn (`/dates/[id]`)**: Hiển thị tổng quan lịch trình, dress code, thành viên tham gia, danh sách hoạt động kèm bình chọn, quản lý chia bill & hóa đơn OCR, và album ảnh kỷ niệm (hoàn toàn không chứa chat).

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
| **Backend & DB** | **Supabase** (Auth, Database, Realtime Direct Chat 1-1 / Notification, Storage lưu ảnh đại diện, hoá đơn, ảnh kỷ niệm & ảnh đính kèm chat: `avatars`, `receipts`, `date-photos`, `chat-attachments`) |
| **AI Integration** | **Gemini API** (google-genai / Gemini 2.5 Flash OCR hoá đơn) |
| **Deployment** | **Vercel** |

---

> **Tài liệu này là nguồn chân lý (source of truth)** cho toàn bộ quá trình phát triển project Date khum?
