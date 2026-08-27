import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const resultSchema = z.object({ bankCode: z.string().trim().min(1).max(20), bankAccountNumber: z.string().trim().min(1).max(30), bankAccountName: z.string().trim().min(1).max(100) });

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ message: "Gemini chưa được cấu hình." }, { status: 503 });
  const form = await request.formData();
  const file = form.get("qr");
  if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) return NextResponse.json({ message: "Ảnh QR phải là JPG, PNG hoặc WebP và không quá 5 MB." }, { status: 400 });
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({ model: "gemini-3.6-flash", contents: [{ role: "user", parts: [{ text: "Đọc ảnh QR chuyển khoản ngân hàng Việt Nam/VietQR. Trích xuất mã ngân hàng ngắn gọn, số tài khoản và tên chủ tài khoản. Không suy đoán; nếu ảnh không chứa đủ cả ba trường thì không trả dữ liệu giả." }, { inlineData: { mimeType: file.type, data: Buffer.from(await file.arrayBuffer()).toString("base64") } }] }], config: { responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, required: ["bankCode", "bankAccountNumber", "bankAccountName"], properties: { bankCode: { type: Type.STRING }, bankAccountNumber: { type: Type.STRING }, bankAccountName: { type: Type.STRING } } } } });
    const parsed = resultSchema.parse(JSON.parse(response.text ?? "{}"));
    return NextResponse.json({ bankCode: parsed.bankCode.toUpperCase(), bankAccountNumber: parsed.bankAccountNumber.replace(/\s/g, ""), bankAccountName: parsed.bankAccountName.toUpperCase() });
  } catch {
    return NextResponse.json({ message: "Không thể nhận diện đủ thông tin tài khoản từ ảnh QR này." }, { status: 422 });
  }
}
