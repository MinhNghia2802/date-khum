import type { ScannedBill } from "@/types";

export function calculateBillShares(bill: ScannedBill, participantIds: string[], payerId?: string) {
  const itemShares = new Map<string, number>();
  participantIds.forEach((id) => itemShares.set(id, 0));

  bill.items.forEach((item) => {
    const assignees = item.assigneeIds.length ? item.assigneeIds : participantIds;
    if (!assignees.length) return;
    const base = Math.floor(item.total / assignees.length);
    let remainder = item.total - base * assignees.length;
    assignees.forEach((id) => {
      const amount = base + (remainder > 0 ? 1 : 0);
      remainder -= remainder > 0 ? 1 : 0;
      itemShares.set(id, (itemShares.get(id) ?? 0) + amount);
    });
  });

  const adjustments = bill.tax + bill.serviceFee - bill.discount;
  const adjustmentPerPerson = participantIds.length ? adjustments / participantIds.length : 0;
  const result = participantIds.map((id) => {
    const items = itemShares.get(id) ?? 0;
    const adjustment = Math.floor(adjustmentPerPerson);
    return { participantId: id, itemTotal: items, adjustment, total: Math.max(0, Math.floor(items + adjustmentPerPerson)) };
  });

  const expected = bill.total;
  const actual = result.reduce((sum, row) => sum + row.total, 0);
  const remainderRecipient = result.find((row) => row.participantId === payerId) ?? result[0];
  if (remainderRecipient && expected !== actual) remainderRecipient.total += expected - actual;
  return result;
}

export const sampleBill: ScannedBill = {
  merchantName: "Pizza 4P’s Saigon Centre",
  items: [
    { id: "b1", name: "Pizza 4 Cheese", quantity: 1, unitPrice: 268000, total: 268000, assigneeIds: [] },
    { id: "b2", name: "Mì cua cay", quantity: 2, unitPrice: 188000, total: 376000, assigneeIds: [] },
    { id: "b3", name: "Salad cá hồi", quantity: 1, unitPrice: 158000, total: 158000, assigneeIds: [] },
    { id: "b4", name: "Nước uống", quantity: 5, unitPrice: 45000, total: 225000, assigneeIds: [] },
  ],
  subtotal: 1027000,
  tax: 82160,
  serviceFee: 51350,
  discount: 100000,
  total: 1060510,
  confidence: 0.96,
};
