# 🤖 QUY TẮC PHÁT TRIỂN & CHỈ THỊ DÀNH CHO AI AGENT (PROJECT: "DATE KHUM?")

> **BẮT BUỘC:** Tất cả các AI Agent trước khi đọc code, đề xuất kiến trúc hoặc viết mã cho dự án **"Date khum?"** PHẢI đọc kỹ và tuân thủ tuyệt đối các quy tắc trong tài liệu này.
> 
> **Nguồn chân lý (Source of Truth):** [`DATE_KHUM_REQUIREMENTS.md`](file:///e:/date-khum/DATE_KHUM_REQUIREMENTS.md)

---

## 📌 I. NGUYÊN TẮC CỐT LÕI
1. **Tuân thủ đúng requirements:** Tuyệt đối không tự sửa logic hoặc tạo tính năng ngoài phạm vi.
2. **Giao diện 100% Tiếng Việt:** Tất cả labels, buttons, toasts, errors, modals phải dùng Tiếng Việt.
3. **Chất lượng UI/UX chuẩn cao cấp:** Dark Mode độc quyền, màu sắc chuẩn, hiệu ứng mượt, responsive mobile & desktop.
4. **Bảo mật & RLS:** Sử dụng Supabase Row Level Security cho tất cả các bảng.

---

## 🎨 II. DESIGN SYSTEM & UI RULES
* `Logo`: `/Date-khum-logo.png` (tại `public/Date-khum-logo.png`, dùng cho Header, Auth, Favicon)
* `Icon Library`: `lucide-react` (nét vẽ đồng bộ, tối giản)
* `Background`: `#1C1540`
* `Header / Accent`: `#FF61BF`
* `Text`: `#F2EDE3`
* `Font`: Inter (Sans-serif)
* `Grid System & Layout`: Bắt buộc theo CSS Grid / Flexbox chuẩn. Các block nội dung ngang hàng phải có **cùng kích thước chiều cao (Equal Height)**, không được thò thụt, lệch hàng.
* `Hover & Animation`: Chỉ sử dụng animation phát sáng/đổi màu (glow/color/opacity/border) cho các hiệu ứng hover. **Tuyệt đối không sử dụng các animation làm thay đổi kích thước block** (như phóng to nhẹ `scale-*` khi hover).

---

## 🛠️ III. TECH STACK CHUẨN
* **Frontend:** Next.js 15 (App Router) + Tailwind CSS v4 + Shadcn/ui + Zustand
* **Backend / Database:** Supabase (Auth, Postgres, Realtime, Storage)
* **AI OCR:** Gemini API (Gemini Flash)

---

## 📋 IV. QUY TẮC BẤT DI BẤT DỊCH
* Đăng nhập bằng **SĐT + Mật khẩu** (Không OTP, Không MXH).
* Username có `@`, tối thiểu 3 ký tự, **bắt buộc unique**.
* **Tối đa 10 bạn bè** cho mỗi tài khoản.
* Trạng thái Date: `Pending` -> `Upcoming` -> `AwaitingReview` / `Completed` (hoàn thành sớm từ Upcoming hoặc sau giờ hẹn từ AwaitingReview) / `Cancelled`.
* **Cộng 1 điểm bạn bè** cho các cặp bạn bè tham gia khi Date `Completed`. Điểm **không bao giờ bị trừ**.
* Dress Code tối đa **3 màu** từ bộ 13 màu quy định.
* Tách bill OCR AI chuẩn xác, gán món và chia tiền theo tỷ lệ.
