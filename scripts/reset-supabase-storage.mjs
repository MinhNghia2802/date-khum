import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.");
}

const parsedUrl = new URL(url);
if (!parsedUrl.hostname.endsWith(".supabase.co")) {
  throw new Error("Từ chối reset: NEXT_PUBLIC_SUPABASE_URL không phải project Supabase hợp lệ.");
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

for (const bucket of ["avatars", "receipts", "date-photos"]) {
  const { error: emptyError } = await supabase.storage.emptyBucket(bucket);
  if (emptyError && !/not found/i.test(emptyError.message)) {
    throw new Error(`Không thể làm rỗng bucket ${bucket}: ${emptyError.message}`);
  }
  const { error: deleteError } = await supabase.storage.deleteBucket(bucket);
  if (deleteError && !/not found/i.test(deleteError.message)) {
    throw new Error(`Không thể xóa bucket ${bucket}: ${deleteError.message}`);
  }
  console.log(`Đã xử lý bucket: ${bucket}`);
}
