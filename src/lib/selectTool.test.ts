import { describe, expect, it } from 'vitest';
import { selectTool } from './selectTool';

describe('selectTool', () => {
  it('selects stock lookup and extracts the SKU', () => {
    expect(selectTool('what is the stock for SKU-1001?')).toEqual({
      name: 'get_stock_level',
      input: { sku: 'SKU-1001' },
    });
  });

  it('selects order lookup and extracts the order id', () => {
    expect(selectTool('замовлення PO-1002')).toEqual({
      name: 'get_purchase_order',
      input: { id: 'PO-1002' },
    });
  });

  it('selects a filtered order list for an explicit status', () => {
    expect(selectTool('approved orders')).toEqual({
      name: 'list_purchase_orders',
      input: { status: 'approved' },
    });
  });

  it('falls back to listing orders for a generic question', () => {
    expect(selectTool('hello')).toEqual({ name: 'list_purchase_orders', input: {} });
  });

  it('returns null for an empty question', () => {
    expect(selectTool('   ')).toBeNull();
  });
});
