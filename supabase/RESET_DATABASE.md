# Dựng lại database Supabase

> Cảnh báo: quy trình này xóa tàn bộ Auth users, dữ liệu `public` và file trong ba bucket của Date khum?.

## Chạy bằng Supabase CLI

Từ thư mục gốc dự án:

```powershell
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npx supabase db reset --linked --yes
```

`PROJECT_REF` là chuỗi nằm giữa `https://` và `.supabase.co` trong `NEXT_PUBLIC_SUPABASE_URL`.

## Chạy bằng SQL Editor

Trước tiên xóa Storage qua API:

```powershell
npm run db:reset-storage
```

Sau đó, trong Supabase Dashboard, chạy từng file theo thứ tự tên trong `supabase/migrations`, bắt đầu bằng `202608210000_reset_database.sql`. Dừng ngay khi có lỗi; không bỏ qua file.

Sau file cuối, chạy:

```sql
notify pgrst, 'reload schema';
```

Sau khi reset, phải đăng ký lại tài khoản vì `auth.users` và `profiles` đã bị xóa.
