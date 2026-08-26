# 📸 Phiếu Khảo Sát Yêu Cầu: Tính Năng Album Ảnh Kỷ Niệm (Date khum?)

> **Hướng dẫn:** Đánh dấu `[x]` vào lựa chọn bạn muốn (có thể chọn nhiều nếu câu hỏi cho phép), hoặc ghi thêm ý kiến tại mục `Ý kiến khác`.

---

## 1. Thời điểm & Điều kiện được Upload ảnh
**Câu 1.1: Thành viên được phép tải ảnh lên album vào thời điểm nào?**
- [ ] A. **Chỉ khi cuộc hẹn đã hoàn thành (`Completed`)** *(Khuyên dùng để đúng ý nghĩa kỷ niệm)*
- [ ] B. **Bắt đầu từ lúc cuộc hẹn diễn ra (`AwaitingReview` trở đi)**
- [ ] C. **Bất kỳ lúc nào sau khi cuộc hẹn được tạo (`Upcoming`, `AwaitingReview`, `Completed`)**
- [ ] D. Ý kiến khác: ____________________

**Câu 1.2: Ai có quyền tải ảnh lên album?**
- [ ] A. **Chỉ những người tham gia đã đồng ý (`response = accepted`)** *(Bao gồm cả người tạo)*
- [ ] B. **Chỉ người tạo cuộc hẹn (Host)**
- [ ] C. **Tất cả mọi người có tên trong danh sách mời** *(Kể cả chưa phản hồi hoặc đã từ chối)*
- [ ] D. Ý kiến khác: ____________________

---

## 2. Giới hạn & Quy cách File ảnh
**Câu 2.1: Giới hạn số lượng ảnh cho mỗi cuộc hẹn là bao nhiêu?**
- [ ] A. **Tối đa 20 ảnh / cuộc hẹn** *(Phù hợp quy mô nhóm bạn, tiết kiệm dung lượng)*
- [ ] B. **Tối đa 50 ảnh / cuộc hẹn**
- [ ] C. **Tối đa 10 ảnh / mỗi thành viên** *(Ai tham gia cũng có quota riêng)*
- [ ] D. **Không giới hạn số lượng**
- [ ] E. Ý kiến khác: ____________________

**Câu 2.2: Giới hạn dung lượng mỗi bức ảnh tải lên?**
- [ ] A. **Tối đa 5MB / ảnh** *(Hệ thống tự động nén webp/jpeg phía client để tối ưu tốc độ)*
- [ ] B. **Tối đa 10MB / ảnh**
- [ ] C. **Tối đa 20MB / ảnh**
- [ ] D. Ý kiến khác: ____________________

**Câu 2.3: Định dạng ảnh cho phép:**
- [ ] A. **Các định dạng phổ biến: JPG, PNG, WEBP, HEIC** (tự chuyển đổi sang WEBP)
- [ ] B. **Chỉ JPG và PNG**
- [ ] C. Ý kiến khác: ____________________

**Câu 2.4: Mỗi lần bấm upload, cho phép chọn tối đa bao nhiêu ảnh cùng lúc (batch upload)?**
- [ ] A. **Tối đa 5 ảnh / lần chọn**
- [ ] B. **Tối đa 10 ảnh / lần chọn**
- [ ] C. **Tối đa 20 ảnh / lần chọn**
- [ ] D. Ý kiến khác: ____________________

---

## 3. Quyền Quản lý & Xóa ảnh
**Câu 3.1: Ai có quyền XÓA ảnh trong album?**
- [ ] A. **Người đăng ảnh đó + Người tạo cuộc hẹn (Host)** *(Host có quyền quản trị album)*
- [ ] B. **Chỉ người đã đăng bức ảnh đó mới được xóa ảnh của mình**
- [ ] C. **Bất kỳ ai tham gia cuộc hẹn cũng có quyền xóa**
- [ ] D. Ý kiến khác: ____________________

---

## 4. Trải nghiệm xem & Tương tác với ảnh
**Câu 4.1: Có cho phép nhập Chú thích (Caption) khi đăng ảnh không?**
- [ ] A. **Có, chú thích tùy chọn (tối đa 200 ký tự)**
- [ ] B. **Không cần chú thích, chỉ đăng ảnh thuần túy**
- [ ] C. Ý kiến khác: ____________________

**Câu 4.2: Có tính năng "Ảnh bìa đại diện" (Cover Photo) cho cuộc hẹn không?**
- [ ] A. **Có, cho phép chọn 1 bức ảnh trong album làm ảnh bìa đại diện cuộc hẹn**
- [ ] B. **Không cần, cuộc hẹn dùng avatar mặc định theo chủ đề/màu sắc**
- [ ] C. Ý kiến khác: ____________________

**Câu 4.3: Có tính năng Thả tim / Reaction trên từng bức ảnh không?**
- [ ] A. **Có (Thả tim ❤️ / Haha 😂 / v.v.)**
- [ ] B. **Chỉ cần nút Thả tim ❤️ (đếm số lượt tim)**
- [ ] C. **Không cần reaction, chỉ để xem kỷ niệm**
- [ ] D. Ý kiến khác: ____________________

**Câu 4.4: Tải ảnh về thiết bị (Download):**
- [ ] A. **Cho phép tải từng ảnh + Tải toàn bộ album (file .zip)**
- [ ] B. **Chỉ cho phép tải từng ảnh lẻ**
- [ ] C. **Chỉ xem trên web, không cần nút tải riêng**
- [ ] D. Ý kiến khác: ____________________

---

## 5. Giao diện hiển thị Album (UI/UX)
**Câu 5.1: Chế độ hiển thị danh sách ảnh:**
- [ ] A. **Dạng lưới chuẩn (Grid) + Bấm vào mở Lightbox phóng to lướt qua lại** *(Phổ biến, đẹp mắt)*
- [ ] B. **Dạng Masonry (các ảnh kích thước khác nhau xếp so le kiểu Pinterest) + Lightbox**
- [ ] C. **Dạng Feed dòng thời gian (cuộn dọc từng ảnh kèm người đăng)**
- [ ] D. Ý kiến khác: ____________________

**Câu 5.2: Thông tin hiển thị khi phóng to xem ảnh (Lightbox):**
- [ ] A. **Avatar & tên người đăng + Thời gian đăng + Caption + Nút xóa (nếu có quyền) + Nút tải về**
- [ ] B. **Tối giản: Chỉ hiển thị ảnh phóng to và nút đóng**
- [ ] C. Ý kiến khác: ____________________

---

## 6. Tổng hợp nhanh & Yêu cầu bổ sung khác (Nếu có)
> Hãy ghi lại bất kỳ ý tưởng hoặc lưu ý đặc biệt nào bạn muốn cho phần Album ảnh này:
> 
> *Ví dụ: Sau khi hoàn thành date, có thông báo nhắc mọi người vào đăng ảnh kỷ niệm không? v.v.*
>
> ✍️ **Ghi chú của bạn:**
> 
