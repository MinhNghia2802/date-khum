import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ message: "Gemini chưa được cấu hình." }, { status: 503 });
  const form = await request.formData();
  const file = form.get("receipt");
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) return NextResponse.json({ message: "Ảnh hóa đơn không hợp lệ." }, { status: 400 });

  try {
    const ai = new GoogleGenAI({ apiKey });
    const image = Buffer.from(await file.arrayBuffer()).toString("base64");
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [{ role: "user", parts: [{ text: "Đọc chính xác hóa đơn này. Tiền tệ là VND; trả số nguyên, không có ký hiệu tiền. TUYỆT ĐỐI KHÔNG GỘP MÓN THEO SỐ LƯỢNG: nếu một dòng có số lượng n > 1, phải tạo đúng n phần tử riêng trong items; mỗi phần tử quantity = 1, unitPrice và total đều bằng giá của một đơn vị. Trích xuất tổng tạm tính, thuế, phí phục vụ, chi phí phát sinh/phụ thu/ship, giảm giá/voucher và tổng thanh toán. Nếu không thấy trường nào thì dùng 0. Không tự bịa dữ liệu." }, { inlineData: { mimeType: file.type, data: image } }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["merchantName", "items", "subtotal", "tax", "serviceFee", "extraFee", "discount", "total", "confidence"],
          properties: {
            merchantName: { type: Type.STRING },
            items: { type: Type.ARRAY, items: { type: Type.OBJECT, required: ["id", "name", "quantity", "unitPrice", "total", "assigneeIds"], properties: { id: { type: Type.STRING }, name: { type: Type.STRING }, quantity: { type: Type.NUMBER }, unitPrice: { type: Type.NUMBER }, total: { type: Type.NUMBER }, assigneeIds: { type: Type.ARRAY, items: { type: Type.STRING } } } } },
            subtotal: { type: Type.NUMBER }, tax: { type: Type.NUMBER }, serviceFee: { type: Type.NUMBER }, extraFee: { type: Type.NUMBER }, discount: { type: Type.NUMBER }, total: { type: Type.NUMBER }, confidence: { type: Type.NUMBER },
          },
        },
      },
    });
    const rawBillSchema = z.object({ merchantName: z.string(), items: z.array(z.object({ id: z.string(), name: z.string().min(1), quantity: z.number().int().positive(), unitPrice: z.number().int().nonnegative(), total: z.number().int().nonnegative(), assigneeIds: z.array(z.string()) })), subtotal: z.number().int().nonnegative(), tax: z.number().int().nonnegative(), serviceFee: z.number().int().nonnegative(), extraFee: z.number().int().nonnegative(), discount: z.number().int().nonnegative(), total: z.number().int().nonnegative(), confidence: z.number().min(0).max(1) });
    const rawBill = rawBillSchema.parse(JSON.parse(response.text ?? "{}"));
    const items = rawBill.items.flatMap((item) => Array.from({ length: item.quantity }, (_, index) => ({ ...item, id: `${item.id}-${index + 1}`, quantity: 1 as const, total: item.unitPrice, assigneeIds: [] })));
    return NextResponse.json({ ...rawBill, items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể đọc hóa đơn.";
    return NextResponse.json({ message }, { status: 502 });
  }
}
