import { findOrder, findStock, listOrders, orderIds, stockSkus } from './repository';
import type { PurchaseOrderStatus } from '../types';

export type ToolName = 'list_purchase_orders' | 'get_purchase_order' | 'get_stock_level';

export type ToolResult = {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
};

function ok(value: unknown): ToolResult {
  return { content: [{ type: 'text', text: JSON.stringify(value) }] };
}

function fail(message: string): ToolResult {
  return { content: [{ type: 'text', text: message }], isError: true };
}

export function listPurchaseOrders(
  input: { status?: PurchaseOrderStatus; limit?: number } | null = {},
): ToolResult {
  const limit = input?.limit ?? 10;

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    return fail('limit must be an integer between 1 and 50');
  }

  const orders = listOrders(input?.status).slice(0, limit);

  if (orders.length === 0) {
    return ok('No orders found');
  }

  return ok(orders);
}

export function getPurchaseOrder(input: { id?: string } | null = {}): ToolResult {
  const id = input?.id;

  if (typeof id !== 'string' || id.trim() === '') {
    return fail('id must be a non-empty string');
  }

  const order = findOrder(id);

  if (!order) {
    return fail(`No purchase order with id "${id}". Known ids: ${orderIds().join(', ')}`);
  }

  return ok(order);
}

export function getStockLevel(input: { sku?: string } | null = {}): ToolResult {
  const sku = input?.sku;

  if (typeof sku !== 'string' || sku.trim() === '') {
    return fail('sku must be a non-empty string');
  }

  const item = findStock(sku);

  if (!item) {
    return fail(`No stock item with SKU "${sku}". Known SKUs: ${stockSkus().join(', ')}`);
  }

  return ok(item);
}
