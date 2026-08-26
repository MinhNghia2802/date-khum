import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export const runtime = "nodejs";

const qrOcrSchema = z.object({
  bankCode: z.string().default(""),
  bankName: z.string().default(""),
  bankAccountNumber: z.string().default(""),
  bankAccountName: z.string().default(""),
  confidence: z.number().min(0).max(1).default(0),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: "Gemini chưa được cấu hình." }, { status: 503 });
  }

  const form = await request.formData();
  const file = form.get("qrImage") || form.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ message: "Ảnh mã QR không hợp lệ (tối đa 10 MB)." }, { status: 400 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const image = Buffer.from(await file.arrayBuffer()).toString("base64");

    const promptText = `
Bạn là chuyên gia OCR và nhận diện tài khoản ngân hàng, mã QR VietQR và thẻ ngân hàng Việt Nam.
Hãy phân tích hình ảnh được cung cấp (ảnh mã QR tài khoản, ảnh chụp màn hình ứng dụng ngân hàng, ảnh in VietQR hoặc thẻ ngân hàng) và trích xuất chính xác các thông tin sau:

1. bankCode: Mã viết tắt chuẩn VietQR của ngân hàng (BẮT BUỘC CHUẨN HÓA IN HOA, ví dụ: MB, VCB, TCB, ICB, BIDV, ACB, VPB, TPB, STB, VBA, MSB, OCB, SHB, HDB, VIB, LPB, SEAB, NAB, BAB, BVB, KLB, PGB, SCB, CAKE, TIMO, VIETTELPAY).
   - Nếu thấy tên ngân hàng (ví dụ Quân Đội -> MB, Ngoại thương / Vietcombank -> VCB, Kỹ thương / Techcombank -> TCB, Công thương / Vietinbank -> ICB, Nông nghiệp / Agribank -> VBA), hãy chuyển thành mã VietQR tương ứng.
   - Nếu thấy mã BIN 6 số (ví dụ 970422 -> MB, 970436 -> VCB, 970407 -> TCB, 970415 -> ICB, 970418 -> BIDV, 970416 -> ACB, 970432 -> VPB, 970423 -> TPB, 970403 -> STB, 970405 -> VBA), hãy chuyển thành mã VietQR tương ứng.
2. bankAccountNumber: Số tài khoản ngân hàng (chuỗi số hoặc ký tự số, loại bỏ khoảng trắng, dấu cách, dấu gạch ngang).
3. bankAccountName: Tên chủ tài khoản ngân hàng (viết HOA, ví dụ: NGUYEN VAN A).
4. bankName: Tên thương mại/đầy đủ của ngân hàng nếu có (ví dụ: Ngân hàng TMCP Quân Đội).
5. confidence: Điểm độ tin cậy từ 0.0 đến 1.0.

Lưu ý:
- Nếu hình ảnh không phải là mã QR/tài khoản ngân hàng hoặc không đọc được thông tin nào, hãy để các chuỗi là "" và confidence = 0.
- Tuyệt đối không tự bịa dữ liệu.
`;

    const response = await ai.models.generateContent({
      // Gemini 2.5 Flash không còn được cấp cho project Google AI mới.
      // Cho phép ghim model qua env để không phải sửa code khi Google thay đổi model.
      model: process.env.GEMINI_MODEL ?? "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: promptText },
            { inlineData: { mimeType: file.type, data: image } },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["bankCode", "bankName", "bankAccountNumber", "bankAccountName", "confidence"],
          properties: {
            bankCode: { type: Type.STRING },
            bankName: { type: Type.STRING },
            bankAccountNumber: { type: Type.STRING },
            bankAccountName: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
          },
        },
      },
    });

    const parsedJson = JSON.parse(response.text ?? "{}");
    const result = qrOcrSchema.parse(parsedJson);

    // Chuẩn hóa dữ liệu trả về
    return NextResponse.json({
      bankCode: result.bankCode.trim().toUpperCase(),
      bankName: result.bankName.trim(),
      bankAccountNumber: result.bankAccountNumber.trim().replace(/\s+/g, ""),
      bankAccountName: result.bankAccountName.trim().toUpperCase(),
      confidence: result.confidence,
    });
  } catch (error) {
    const geminiError = error as { status?: number; message?: string };
    console.error("[ocr-bank-qr] Gemini error:", geminiError.status ?? "không rõ", geminiError.message ?? error);
    if (geminiError.status === 403) {
      return NextResponse.json({ message: "Project Google AI của khóa Gemini hiện không được phép truy cập model. Hãy tạo khóa API từ project đã bật Gemini API." }, { status: 503 });
    }
    if (geminiError.status === 404) {
      return NextResponse.json({ message: "Model Gemini đang cấu hình không còn khả dụng cho project này." }, { status: 503 });
    }
    return NextResponse.json({ message: "Gemini chưa thể nhận diện ảnh QR. Bạn có thể nhập thông tin bằng tay." }, { status: 502 });
  }
}
