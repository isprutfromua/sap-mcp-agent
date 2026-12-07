import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { findOrder, findStock, listOrders, loadJson, orderIds } from './repository';

describe('ERP repository', () => {
  it('lists all six orders', () => {
    expect(listOrders()).toHaveLength(6);
  });

  it('filters orders by status', () => {
    const approved = listOrders('approved');
    expect(approved.length).toBeGreaterThan(0);
    expect(approved.every((order) => order.status === 'approved')).toBe(true);
  });

  it('finds an order by id', () => {
    expect(findOrder('PO-1001')?.supplier).toBe('Acme Industrial');
  });

  it('returns null for an unknown order id', () => {
    expect(findOrder('PO-9999')).toBeNull();
  });

  it('finds stock by SKU and returns null for an unknown SKU', () => {
    expect(findStock('SKU-1001')?.onHand).toBeGreaterThan(0);
    expect(findStock('SKU-9999')).toBeNull();
  });

  it('has six unique order ids', () => {
    const ids = orderIds();
    expect(ids).toHaveLength(6);
    expect(new Set(ids).size).toBe(6);
  });

  it('reports invalid JSON with a clear message', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sap-agent-'));
    const file = join(dir, 'broken.json');
    writeFileSync(file, '{ broken');

    try {
      expect(() => loadJson(pathToFileURL(file))).toThrow(/Invalid JSON/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
