import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser } from "@/lib/demo-data";
import type { Debt } from "@/types";

export async function getDebts(filter = "all", profileId?: string): Promise<{ debts: Debt[]; currentUserId?: string }> {
  if (!isSupabaseConfigured) return { debts: [], currentUserId: currentUser.id };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { debts: [] };
  let query = supabase.from("debts").select("id,receipt_id,amount,status,creditor_id,debtor_id,payment_code,rejection_reason,created_at,receipts(total,merchant_name,date_id,dates(title)),creditor:profiles!debts_creditor_id_fkey(full_name),debtor:profiles!debts_debtor_id_fkey(full_name)").order("created_at", { ascending: false }).limit(50);
  if (profileId) query = query.or(`and(creditor_id.eq.${auth.user.id},debtor_id.eq.${profileId}),and(creditor_id.eq.${profileId},debtor_id.eq.${auth.user.id})`);
  if (filter === "pay") query = query.eq("debtor_id", auth.user.id).neq("status", "confirmed");
  else if (filter === "receive") query = query.eq("creditor_id", auth.user.id).neq("status", "confirmed");
  else if (filter === "submitted") query = query.eq("status", "submitted");
  else if (filter === "confirmed") query = query.eq("status", "confirmed");
  const { data } = await query;
  const creditorIds = [...new Set((data ?? []).filter((row) => row.debtor_id === auth.user!.id && row.status !== "confirmed").map((row) => row.creditor_id))];
  const { data: banks } = creditorIds.length ? await supabase.from("bank_accounts").select("profile_id,bank_code,account_number,account_name").in("profile_id", creditorIds) : { data: [] };
  const bankMap = new Map((banks ?? []).map((bank) => [bank.profile_id, bank]));
  const one = (value: unknown) => Array.isArray(value) ? value[0] : value;
  return { currentUserId: auth.user.id, debts: (data ?? []).map((row: Record<string, unknown>) => {
    const receipt = one(row.receipts) as Record<string, unknown> | undefined; const date = one(receipt?.dates) as Record<string, unknown> | undefined;
    const creditor = one(row.creditor) as Record<string, unknown> | undefined; const debtor = one(row.debtor) as Record<string, unknown> | undefined; const bank = bankMap.get(String(row.creditor_id));
    return { id: String(row.id), receiptId: String(row.receipt_id), amount: Number(row.amount), status: row.status as Debt["status"], creditorId: String(row.creditor_id), debtorId: String(row.debtor_id), paymentCode: String(row.payment_code), rejectionReason: row.rejection_reason ? String(row.rejection_reason) : undefined, createdAt: String(row.created_at), merchantName: receipt?.merchant_name ? String(receipt.merchant_name) : undefined, receiptTotal: Number(receipt?.total ?? 0), dateId: String(receipt?.date_id), dateTitle: String(date?.title ?? "Cuộc hẹn"), creditorName: String(creditor?.full_name ?? "Chủ nợ"), debtorName: String(debtor?.full_name ?? "Người nợ"), bankCode: bank?.bank_code, bankAccountNumber: bank?.account_number, bankAccountName: bank?.account_name };
  }) };
}
