# 🧾 Phiếu Khảo Sát Chuyên Sâu: Tính Năng Chia Bill, Công Nợ, Thuật Toán Tài Chính & VietQR (Date khum?)

> **Mục tiêu:** Bao quát 100% tất cả các trường hợp nghiệp vụ (edge cases), bảo toàn tính toàn vẹn dữ liệu kế toán/tài chính, chuẩn hóa luồng thanh toán VietQR động, cơ chế cấn trừ nợ và audit trail minh bạch.
>
> **Hướng dẫn:** Đánh dấu `[x]` vào lựa chọn mong muốn hoặc điền câu trả lời vào dòng `- Đáp án: ...`. Nếu có đóng góp thêm, vui lòng ghi vào mục `Ý kiến khác` hoặc phần ghi chú cuối tài liệu.

---

## 1. Cấu hình Tài khoản Ngân hàng & Chuẩn Sinh Mã VietQR Động

**Câu 1.1: Thông tin tài khoản nhận tiền được lưu trong Settings của từng User:**
- [ ] A. **Chuẩn VietQR Quốc gia (Napas 247)**:
  - Chọn Ngân hàng từ danh mục chuẩn (tự động map sang Mã BIN 6 số của Napas, ví dụ: MBBank = 970422, Vietcombank = 970436)
  - Số tài khoản (STK)
  - Tên chủ tài khoản (hệ thống tự động chuẩn hóa sang CHỮ IN HOA KHÔNG DẤU, ví dụ: `NGUYEN VAN A`)
  *(Khuyên dùng - tương thích 100% với tất cả các ứng dụng Mobile Banking tại Việt Nam)*
- [ ] B. **Chỉ tải ảnh QR tĩnh** (ảnh chụp màn hình từ app ngân hàng)
- [ ] C. **Hỗ trợ cả hai**: Nhập STK chuẩn Napas, nếu không có thì cho phép upload ảnh QR cá nhân
- [ ] D. Ý kiến khác: ____________________
- Đáp án: 

**Câu 1.2: Chuẩn định dạng tạo mã VietQR động khi người nợ quét thanh toán:**
- [ ] A. **Dynamic VietQR (QuickLink + EMVCo chuẩn)**:
  - Tự động nhúng sẵn: **Số tiền nợ chính xác đến từng đồng** + **Nội dung chuyển khoản mặc định** + **Tên người nhận**
  - Người nợ chỉ cần mở camera/app ngân hàng quét là toàn bộ thông tin được điền tự động 100%, không cần gõ tay bất kỳ số nào
- [ ] B. **Static VietQR**: Chỉ chứa STK và Tên ngân hàng, người nợ phải tự gõ số tiền và nội dung chuyển khoản
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 1.3: Cú pháp Nội dung chuyển khoản (Transfer Memo) tự động:**
*(Quy tắc: Ngân hàng thường cắt chữ nếu quá dài hoặc có ký tự đặc biệt; memo cần ngắn gọn, không dấu, dễ nhận diện khi đối soát)*
- [ ] A. `DK <Short_Debt_ID> <Username_Người_Nợ>` *(Ví dụ: `DK D789 nguyen_a` - tối ưu dưới 25 ký tự, không dấu, chống trùng lặp)*
- [ ] B. `DK <Mã_Cuộc_Hẹn> <Username_Người_Nợ>` *(Ví dụ: `DK DATE12 nguyen_a`)*
- [ ] C. `DK <Số_Điện_Thoại_Người_Nợ> <Mã_Bill>` *(Ví dụ: `DK 0987654321 B05`)*
- [ ] D. Ý kiến khác: ____________________
- Đáp án: 

**Câu 1.4: Bộ công cụ hỗ trợ copy thông minh khi người dùng thanh toán trên điện thoại (không tiện quét QR):**
- [ ] A. **Đầy đủ nút copy 1-chạm**:
  - `Nút Copy Số tài khoản`
  - `Nút Copy Số tiền chính xác`
  - `Nút Copy Nội dung chuyển khoản`
  - `Nút Tải ảnh mã QR về máy`
- [ ] B. Chỉ cần hiển thị thông tin dạng văn bản để người dùng tự bôi đen copy
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 1.5: Xử lý trường hợp Chủ nợ (`creditor_id`) CHƯA cài đặt tài khoản ngân hàng trong Settings:**
- [ ] A. **Fallback thông minh**:
  - Vẫn cho phép chốt bill và sinh công nợ bình thường
  - Ở màn thanh toán của người nợ: Ẩn nút VietQR, hiển thị thông báo *"Chủ nợ chưa thiết lập STK nhận tiền"* kèm **Nút gửi thông báo in-app nhắc chủ nợ cập nhật STK**
  - Cho phép người nợ chọn hình thức *"Thanh toán bằng tiền mặt"* để báo đã trả
  - Ngay khi chủ nợ cập nhật STK trong Settings, màn thanh toán tự động hiển thị mã VietQR động mà không cần tính toán lại bill
- [ ] B. **Chặn chốt bill**: Bắt buộc người trả tiền (`payer_id`) phải cập nhật STK trước thì mới cho phép bấm "Chốt hóa đơn"
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

---

## 2. Quản Lý Hóa Đơn Trong Cuộc Hẹn (Multi-Receipts, Multi-Payers & Nhập Liệu)

**Câu 2.1: Một cuộc hẹn có thể có nhiều hóa đơn (Multi-receipts) do nhiều người trả khác nhau không?**
*(Ví dụ thực tế: Tăng 1 ăn lẩu do A trả 1.500.000đ; Tăng 2 cafe do B trả 300.000đ; Tăng 3 Grab do C trả 150.000đ)*
- [ ] A. **Hỗ trợ nhiều hóa đơn độc lập trong 1 cuộc hẹn**:
  - Mỗi hóa đơn có tên, thời gian, ảnh bill, `payer_id` (người trả) riêng
  - Hệ thống tính toán chi tiết từng hóa đơn và tổng hợp bảng công nợ chung của cuộc hẹn
- [ ] B. **Chỉ hỗ trợ duy nhất 1 hóa đơn tổng cho mỗi cuộc hẹn**: Nếu có nhiều khoản chi phải cộng dồn vào 1 bill duy nhất
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 2.2: Trường hợp 1 hóa đơn nhưng có 2 người cùng đóng tiền trả trước (Co-payers cho 1 bill):**
*(Ví dụ: Bill 2 triệu, bạn A quẹt thẻ 1.2 triệu, bạn B trả tiền mặt 800k)*
- [ ] A. **Quy về 1 người đại diện (`payer_id`) duy nhất cho mỗi bill**: Nếu có nhiều người cùng trả, người dùng tạo 2 hóa đơn con tương ứng số tiền mỗi người đã thanh toán *(Đơn giản, dễ đối soát, không bị phức tạp hóa database)*
- [ ] B. **Cho phép 1 hóa đơn có nhiều `co_payers` kèm số tiền mỗi người đã trả trước**
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 2.3: Ai có quyền tạo, sửa và tải hóa đơn lên cuộc hẹn?**
- [ ] A. **Tất cả thành viên tham gia (`response = accepted`)**: Bất kỳ ai trong date đều có thể tạo bill, chọn người trả (`payer_id`) và người thụ hưởng
- [ ] B. **Chỉ Host (Người tạo cuộc hẹn)**
- [ ] C. **Chỉ người trực tiếp trả tiền (`payer_id`) mới được tạo/sửa bill của mình**
- [ ] D. Ý kiến khác: ____________________
- Đáp án: 

**Câu 2.4: Cơ chế nhập liệu hóa đơn (AI OCR Gemini vs Thủ công):**
- [ ] A. **Hybrid (AI hỗ trợ + Tự do chỉnh sửa 100%)**:
  - Tải ảnh bill -> AI Gemini quét bóc tách: Tên quán, danh sách món (tên món, số lượng, đơn giá, thành tiền), Giảm giá/Voucher, Phí dịch vụ/VAT, Tổng tiền
  - Cho phép người dùng chỉnh sửa/thêm/xóa bất kỳ dòng nào nếu AI nhận diện sai hoặc thiếu
  - Cho phép tạo hóa đơn thủ công hoàn toàn từ đầu (không cần tải ảnh nếu đi ăn quán vỉa hè/không có bill)
- [ ] B. **Chỉ cho phép tạo bill khi có ảnh và AI quét được**
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

---

## 3. Thuật Toán Chia Tiền, Chiết Khấu, Thuế & Làm Tròn (Exact Financial Math 100%)

**Câu 3.1: Các cơ chế phân bổ món ăn / dịch vụ (Item Allocation):**
- [ ] A. **Đầy đủ 4 hình thức phân bổ**:
  1. `Món cá nhân (Solo)`: Gán 100% cho 1 người cụ thể
  2. `Món chung toàn nhóm (All)`: Chia đều cho tất cả thành viên tham gia date
  3. `Món nhóm nhỏ (Custom Subgroup)`: Chia đều cho một nhóm người được tích chọn (ví dụ: 3/5 người uống bia, 2 người không uống thì không chịu tiền bia)
  4. `Món theo số lượng / tỷ lệ (Portion-based)`: Người A ăn 2 phần, người B ăn 1 phần
- [ ] B. **3 hình thức cơ bản**: Món cá nhân (1 người), Món chung toàn nhóm (tất cả), Món nhóm nhỏ (tích chọn danh sách người chia)
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 3.2: Công thức phân bổ Khuyến mãi (Voucher/Discount) và Thuế / Phí dịch vụ (VAT, Tip):**
*(Ví dụ: Bill có món A = 100k, món B = 300k. Tổng trước giảm 400k. Voucher giảm 40k. VAT 10% = 36k. Tổng bill = 396k)*
- [ ] A. **Phân bổ theo tỷ trọng tiền món (Proportional to Subtotal)** *(Chuẩn kế toán công bằng nhất)*:
  - Tỷ trọng của người $i$: $w_i = \frac{\text{Subtotal}_i}{\text{Tổng tiền món}}$
  - $\text{Giảm giá}_i = \text{Tổng giảm giá} \times w_i$
  - $\text{Thuế/Phí}_i = \text{Tổng thuế/phí} \times w_i$
  - $\text{Tiền cuối}_i = \text{Subtotal}_i - \text{Giảm giá}_i + \text{Thuế/Phí}_i$
- [ ] B. **Chia đều (Equal Split)**: Lấy tổng giảm giá và tổng thuế/phí chia đều cho số lượng người tham gia chia bill, không phụ thuộc vào tiền món ăn nhiều hay ít
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 3.3: Thuật toán làm tròn tiền VND và Bảo toàn Tổng tiền (Zero-Sum Financial Invariant):**
*(Vấn đề: Khi chia lẻ như 100.000đ cho 3 người = 33.333,333...đ, nếu làm tròn mỗi người 33.333đ thì tổng 3 người là 99.999đ, lệch 1đ so với bill gốc 100.000đ)*
- [ ] A. **Làm tròn xuống số nguyên VND (`Math.floor`) + Dồn phần dư 1–2đ lẻ vào Người trả tiền (`payer_id`)**:
  - Mỗi người nợ nhận số tiền nguyên VND: $\text{Amount}_i = \lfloor \text{FinalAmount}_i \rfloor$
  - Phần dư chênh lệch: $\Delta = \text{TotalReceipt} - \sum \text{Amount}_i$
  - Phần tiền thực tế của người trả bill: $\text{Amount}_{\text{payer}} = \text{TotalReceipt} - \sum_{i \neq \text{payer}} \text{Amount}_i$
  - Đảm bảo bất biến tài chính: $\sum \text{Amount}_i \equiv \text{TotalReceipt}$ chính xác 100%
- [ ] B. **Làm tròn đến 1.000đ gần nhất (Round to nearest 1,000 VND)** và dồn phần lệch cho người trả bill
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 3.4: Xử lý thành viên tham gia có số tiền tính ra bằng 0đ (`amount = 0 VND`):**
*(Ví dụ: Bạn tham gia nhưng không ăn uống gì, hoặc được bạn khác bao trọn)*
- [ ] A. **Không tạo bản ghi công nợ** (không sinh nợ 0đ, không xuất hiện trong danh sách cần thanh toán)
- [ ] B. **Vẫn tạo bản ghi nhưng tự động set trạng thái `confirmed` ngay lập tức**
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

---

## 4. Mô Hình Công Nợ & Cơ Chế Bù Trừ Đối Soát (Debt Netting & Settlement)

**Câu 4.1: Cơ chế Bù trừ công nợ giữa hai người bạn (Bilateral Debt Netting):**
*(Ví dụ: Bill 1 A nợ B 100.000đ. Bill 2 B nợ A 60.000đ)*
- [ ] A. **Minh bạch theo từng hóa đơn + Tùy chọn Bù trừ gộp (Recommended)**:
  - *Mặc định*: Giữ nguyên từng khoản nợ riêng gắn liền với từng bill để minh bạch lịch sử ăn uống
  - *Ở màn Chi tiết bạn bè / Quản lý nợ*: Hiển thị dòng **Số dư ròng (Net Balance)**: *"A nợ ròng B 40.000đ"*, kèm nút *"Tất toán bù trừ"* (cho phép tạo 1 mã VietQR 40.000đ để thanh toán hết cả 2 bill cùng lúc)
- [ ] B. **Tự động cấn trừ ngay lập tức**: Hệ thống tự động triệt tiêu công nợ giữa 2 người, chỉ lưu 1 con số dư nợ cuối cùng
- [ ] C. **Không bao giờ bù trừ**: Tuyệt đối tách rời từng khoản, nợ khoản nào phải chuyển khoản đúng khoản đó
- [ ] D. Ý kiến khác: ____________________
- Đáp án: 

**Câu 4.2: Cơ chế Rút gọn công nợ đa phương trong nhóm (Multi-party Debt Simplification kiểu Splitwise):**
*(Ví dụ trong nhóm 3 người: A nợ B 50k, B nợ C 50k -> Rút gọn thành: A chuyển thẳng cho C 50k, B không cần chuyển)*
- [ ] A. **Không áp dụng rút gọn đa phương trong giai đoạn này**: Chỉ tính công nợ trực tiếp giữa người nợ và người thực tế bỏ tiền túi trả bill (`payer_id`) để dễ đối soát thực tế và tránh hiểu lầm giữa bạn bè
- [ ] B. **Áp dụng thuật toán rút gọn nợ đa phương toàn nhóm**
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 4.3: Thanh toán một phần (Partial Payments):**
*(Ví dụ: Khoản nợ 500.000đ, người nợ muốn chuyển trước 200.000đ, còn lại 300.000đ trả sau)*
- [ ] A. **Giai đoạn đầu chỉ hỗ trợ thanh toán 100% toàn bộ khoản nợ trong 1 lần**: Giúp logic đơn giản, không bị phát sinh tranh chấp số tiền lẻ
- [ ] B. **Hỗ trợ thanh toán từng phần**: Cho phép nhập số tiền thực trả, lưu lịch sử từng lần trả và tính dư nợ còn lại
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

---

## 5. Vòng Đời Thanh Toán, Bằng Chứng, Tiền Mặt & Chống Xung Đột Dữ Liệu

**Câu 5.1: Sơ đồ trạng thái thanh toán của 1 khoản nợ:**
```mermaid
stateDiagram-v2
    [*] --> Unpaid : Chốt hóa đơn
    Unpaid --> Submitted : Người nợ báo đã trả (VietQR / Tiền mặt)
    Submitted --> Confirmed : Chủ nợ xác nhận đã nhận đủ tiền
    Submitted --> Rejected : Chủ nợ từ chối (bắt buộc nhập lý do)
    Rejected --> Submitted : Người nợ gửi lại xác nhận / bằng chứng mới
    Confirmed --> [*]
```
Bạn có đồng ý với sơ đồ trạng thái này không?
- [ ] A. **Đồng ý 100% với sơ đồ trên**
- [ ] B. Cần bổ sung trạng thái khác: ____________________
- Đáp án: 

**Câu 5.2: Khi Người nợ bấm "Tôi đã thanh toán":**
- [ ] A. **Tùy chọn tải ảnh biên lai chuyển khoản (Proof of Payment) + Nhập ghi chú** (Không bắt buộc ảnh vì nhiều người chuyển qua app cùng điện thoại)
- [ ] B. **Bắt buộc phải tải ảnh chụp màn hình chuyển khoản** mới được submit
- [ ] C. **Không cần ảnh, chỉ bấm xác nhận**
- [ ] D. Ý kiến khác: ____________________
- Đáp án: 

**Câu 5.3: Hỗ trợ hình thức "Thanh toán bằng tiền mặt" (Cash):**
- [ ] A. **Có**: Người nợ có thể chọn phương thức: `Chuyển khoản (VietQR)` hoặc `Tiền mặt trực tiếp`. Khi chọn tiền mặt, hệ thống ghi chú rõ *"Thanh toán tiền mặt"* trong submission để chủ nợ biết
- [ ] B. **Không cần tách riêng**: Chỉ cần 1 nút *"Đã thanh toán"* chung
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 5.4: Chống Race Condition & Bấm Trùng (Idempotency & Optimistic Locking):**
- [ ] A. **Áp dụng cơ chế an toàn tài chính**:
  - Request submit/confirm nợ phải gửi kèm `idempotency_key` (chống bấm đúp nút thanh toán gửi 2 lần)
  - Sử dụng khóa dòng (Row-level Locking) trong Database khi xác nhận thanh toán để ngăn việc 2 request đồng thời xác nhận/từ chối cùng 1 khoản nợ
- [ ] B. Chỉ xử lý phía client (disable button khi click)
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

---

## 6. Cơ Chế Nhắc Nợ (Nudge), Từ Chối & Khiếu Nại

**Câu 6.1: Khi Chủ nợ bấm "Chưa nhận được tiền" (Rejected):**
- [ ] A. **Bắt buộc nhập lý do từ chối (1–300 ký tự)**:
  - Ví dụ: *"Chưa thấy tiền vào tài khoản Techcombank"*, *"Bạn chuyển thiếu 20k rồi nè"*
  - Hệ thống chuyển khoản nợ về `rejected`, gửi thông báo in-app cho người nợ kèm lý do
  - Người nợ có thể kiểm tra lại, chuyển lại hoặc upload lại biên lai đúng và submit lại
- [ ] B. Không cần lý do, bấm từ chối là xong
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 6.2: Tính năng "Nhắc nợ" / "Giục duyệt tiền" (Nudge / Reminder):**
- [ ] A. **Có tính năng Nhắc nhẹ (Nudge)**:
  - Chủ nợ có nút *"Nhắc thanh toán"* nếu người nợ chưa trả sau 24h
  - Người nợ có nút *"Nhắc duyệt tiền"* nếu chủ nợ chưa xác nhận submission sau 24h
  - **Giới hạn chống spam**: Tối đa **1 lần / 24h** cho mỗi khoản nợ
- [ ] B. **Không cần nút bấm thủ công**: Hệ thống tự động gửi thông báo nhắc định kỳ sau 3 ngày
- [ ] C. **Không cần tính năng nhắc nợ**
- [ ] D. Ý kiến khác: ____________________
- Đáp án: 

---

## 7. Phân Quyền, Sửa/Hủy Bill Đã Chốt & Lịch Sử Kiểm Toán (Audit Trail)

**Câu 7.1: Sửa hoặc Hủy Hóa đơn sau khi đã chốt (`finalized`) và đã sinh công nợ:**
- [ ] A. **Cho phép Người tạo bill hoặc Host HỦY/SỬA bill NẾU CHƯA CÓ AI trong bill đó được `confirmed`**:
  - Nếu sửa bill: Hệ thống xóa các khoản nợ cũ chưa thanh toán và tính toán lại công nợ mới
  - Nếu đã có ít nhất 1 người đã thanh toán (`confirmed`): Khóa cứng bill, KHÔNG cho phép sửa/hủy trực tiếp để bảo vệ tính toàn vẹn số tiền đã trả
- [ ] B. **Khóa cứng vĩnh viễn (Immutable)**: Đã chốt là không được sửa/hủy; nếu sai phải tự thỏa thuận bù trừ bên ngoài
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 7.2: Quản lý Công nợ khi Người dùng HỦY KẾT BẠN (Unfriend) hoặc xóa tài khoản:**
- [ ] A. **Bảo lưu 100% nghĩa vụ tài chính**:
  - Hủy kết bạn không làm mất lịch sử hóa đơn và các khoản nợ chưa thanh toán
  - Hai người vẫn có thể xem và đối soát thanh toán các khoản nợ cũ thông qua **Màn Quản Lý Công Nợ Tập Trung (`/expenses` hoặc `/debts`)** hoặc tại **Màn Chi Tiết Cuộc Hẹn (`/dates/[id]`)**
- [ ] B. Hủy kết bạn thì xóa hết công nợ giữa 2 người
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

**Câu 7.3: Lịch sử kiểm toán (Audit Trail):**
- [ ] A. **Lưu vết chi tiết mọi hành động tài chính vào bảng `debt_audit_logs`**:
  - Ai tạo bill, ai sửa bill, thời gian
  - Ai submit thanh toán, phương thức gì, mã giao dịch, ảnh biên lai
  - Ai confirm / reject, lý do reject, thời gian
  *(Đảm bảo minh bạch 100%, có thể tra cứu lại khi có tranh chấp)*
- [ ] B. Chỉ lưu trạng thái hiện tại, không cần bảng log riêng
- [ ] C. Ý kiến khác: ____________________
- Đáp án: 

---

## 8. Ghi chú & Tình huống đặc biệt khác của bạn (Nếu có)
> ✍️ **Ghi chú của bạn:**
> 
