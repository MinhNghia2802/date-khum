import type { BillSplitMode, ScannedBill } from "@/types";

export type BillShare = {
  participantId: string;
  itemTotal: number;
  discountShare: number;
  extraShare: number;
  total: number;
};

export function calculateBillShares(bill: ScannedBill, participantIds: string[], payerId?: string, splitMode: BillSplitMode = "by_item"): BillShare[] {
  if (!participantIds.length) return [];
  const remainderRecipientId = participantIds.includes(payerId ?? "") ? payerId! : participantIds[0];

  if (splitMode === "equal") {
    const base = Math.floor(bill.total / participantIds.length);
    const diff = bill.total - base * participantIds.length;
    return participantIds.map((participantId) => ({ participantId, itemTotal: base, discountShare: 0, extraShare: 0, total: base + (participantId === remainderRecipientId ? diff : 0) }));
  }

  const itemShares = new Map(participantIds.map((id) => [id, 0]));
  bill.items.forEach((item) => {
    const selected = item.assigneeIds.filter((id) => itemShares.has(id));
    const assignees = selected.length ? selected : participantIds;
    const base = Math.floor(item.total / assignees.length);
    let remainder = item.total - base * assignees.length;
    assignees.forEach((id) => { const amount = base + (remainder > 0 ? 1 : 0); remainder = Math.max(0, remainder - 1); itemShares.set(id, (itemShares.get(id) ?? 0) + amount); });
  });

  const discountShare = Math.floor((bill.discount || 0) / participantIds.length);
  const extraTotal = (bill.tax || 0) + (bill.serviceFee || 0) + (bill.extraFee || 0);
  const extraShare = Math.floor(extraTotal / participantIds.length);
  const result = participantIds.map((participantId) => ({ participantId, itemTotal: itemShares.get(participantId) ?? 0, discountShare, extraShare, total: (itemShares.get(participantId) ?? 0) - discountShare + extraShare }));
  const diff = bill.total - result.reduce((sum, share) => sum + share.total, 0);
  result.find((share) => share.participantId === remainderRecipientId)!.total += diff;
  return result;
}

export const sampleBill: ScannedBill = {
  merchantName: "Pizza 4P’s Saigon Centre",
  items: [
    { id: "b1", name: "Pizza 4 Cheese", quantity: 1, unitPrice: 268000, total: 268000, assigneeIds: [] },
    { id: "b2", name: "Mì cua cay", quantity: 1, unitPrice: 188000, total: 188000, assigneeIds: [] },
    { id: "b3", name: "Mì cua cay", quantity: 1, unitPrice: 188000, total: 188000, assigneeIds: [] },
    { id: "b4", name: "Salad cá hồi", quantity: 1, unitPrice: 158000, total: 158000, assigneeIds: [] },
    { id: "b5", name: "Nước uống", quantity: 1, unitPrice: 45000, total: 45000, assigneeIds: [] },
    { id: "b6", name: "Nước uống", quantity: 1, unitPrice: 45000, total: 45000, assigneeIds: [] },
    { id: "b7", name: "Nước uống", quantity: 1, unitPrice: 45000, total: 45000, assigneeIds: [] },
    { id: "b8", name: "Nước uống", quantity: 1, unitPrice: 45000, total: 45000, assigneeIds: [] },
    { id: "b9", name: "Nước uống", quantity: 1, unitPrice: 45000, total: 45000, assigneeIds: [] },
  ],
  subtotal: 1027000,
  tax: 82160,
  serviceFee: 51350,
  extraFee: 0,
  discount: 100000,
  total: 1060510,
  confidence: 0.96,
};
