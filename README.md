# Date khum?

Nền tảng web giúp hội bạn thân kết bạn, trò chuyện trực tiếp 1-1 (Messenger / Locket style), lên lịch hẹn, bình chọn hoạt động, lưu album và chia hóa đơn bằng Gemini OCR.

## Chạy dự án

```bash
npm install
copy .env.example .env.local
npm run dev
```

Mở `http://localhost:3000`. Nếu chưa cấu hình Supabase, ứng dụng tự chạy ở chế độ minh họa để có thể xem và thử toàn bộ giao diện.

## Kết nối dịch vụ

1. Tạo dự án Supabase, chạy migration trong `supabase/migrations`.
2. Tắt xác nhận số điện thoại trong Supabase Auth để dùng đúng luồng số điện thoại + mật khẩu, không OTP.
3. Điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` vào `.env.local`.
4. Điền `GEMINI_API_KEY` để bật OCR hóa đơn thật.
5. Chạy `npm run build` trước khi triển khai lên Vercel.

Toàn bộ bucket Storage là `avatars`, `receipts`, `date-photos`, `chat-attachments`; policy và realtime cho direct chat/thông báo đã được khai báo trong migration.
