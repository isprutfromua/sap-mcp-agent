import { describe, expect, it } from 'vitest';
import type { PurchaseOrderStatus } from '../types';
import { getPurchaseOrder, getStockLevel, listPurchaseOrders } from './tools';

describe('listPurchaseOrders', () => {
  it('lists six orders by default', () => {
    const result = listPurchaseOrders({});
    expect(result.isError).toBeUndefined();
    expect(JSON.parse(result.content[0].text)).toHaveLength(6);
  });

  it('filters by status', () => {
    const result = listPurchaseOrders({ status: 'approved' });
    const rows = JSON.parse(result.content[0].text);
    expect(rows).toHaveLength(2);
    expect(rows.every((row: { status: string }) => row.status === 'approved')).toBe(true);
  });

  it('respects the limit', () => {
    const result = listPurchaseOrders({ limit: 2 });
    expect(JSON.parse(result.content[0].text)).toHaveLength(2);
  });

  it('reports an invalid limit as a tool error', () => {
    const result = listPurchaseOrders({ limit: 0 });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(/limit/i);
  });

  it('returns an empty list without an error when nothing matches', () => {
    const result = listPurchaseOrders({ status: 'cancelled' as PurchaseOrderStatus });
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toMatch(/no orders found/i);
  });
});

describe('getPurchaseOrder', () => {
  it('returns supplier and line items for a known id', () => {
    const result = getPurchaseOrder({ id: 'PO-1001' });
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain('Acme Industrial');
    expect(result.content[0].text).toContain('Steel bracket');
  });

  it('lists known ids for an unknown id', () => {
    const result = getPurchaseOrder({ id: 'PO-9999' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('PO-1001');
  });

  it('rejects an empty id', () => {
    const result = getPurchaseOrder({ id: '' });
    expect(result.isError).toBe(true);
  });
});

describe('getStockLevel', () => {
  it('returns the quantity for a known SKU', () => {
    const result = getStockLevel({ sku: 'SKU-1001' });
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain('320');
  });

  it('lists known SKUs for an unknown SKU', () => {
    const result = getStockLevel({ sku: 'SKU-9999' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('SKU-1001');
  });
});

describe('invalid input objects', () => {
  it('does not throw when the list input is missing', () => {
    const result = listPurchaseOrders(undefined as unknown as { limit?: number });
    expect(result.isError).toBeUndefined();
    expect(JSON.parse(result.content[0].text)).toHaveLength(6);
  });

  it('returns a tool error when a lookup input is missing', () => {
    expect(getPurchaseOrder(undefined as unknown as { id: string }).isError).toBe(true);
    expect(getStockLevel(null as unknown as { sku: string }).isError).toBe(true);
  });
});
