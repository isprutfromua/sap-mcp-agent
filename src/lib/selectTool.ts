import type { ToolName } from './tools';

export type ToolSelection = {
  name: ToolName;
  input: Record<string, unknown>;
};

const statuses = ['draft', 'pending', 'approved', 'received'];

export function selectTool(question: string): ToolSelection | null {
  if (question.trim() === '') {
    return null;
  }

  const lower = question.toLowerCase();
  const sku = question.match(/SKU-\d+/i)?.[0];
  const orderId = question.match(/PO-\d+/i)?.[0];

  if ((lower.includes('stock') || lower.includes('склад')) && sku) {
    return { name: 'get_stock_level', input: { sku } };
  }

  if ((lower.includes('order') || lower.includes('замовлення')) && orderId) {
    return { name: 'get_purchase_order', input: { id: orderId } };
  }

  const status = statuses.find((value) => lower.includes(value));
  if (status) {
    return { name: 'list_purchase_orders', input: { status } };
  }

  return { name: 'list_purchase_orders', input: {} };
}
