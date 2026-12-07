import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { PurchaseOrder, PurchaseOrderStatus, StockItem } from '../types';

export function loadJson<T>(file: URL): T {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON: ${detail}`);
  }
}

function dataFile(name: string): URL {
  const candidates = [
    new URL(`../data/${name}`, import.meta.url),
    new URL(`./data/${name}`, import.meta.url),
    pathToFileURL(join(process.cwd(), 'src', 'data', name)),
    pathToFileURL(join(process.cwd(), 'data', name)),
  ];

  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) {
    throw new Error(`Missing data file: ${name}`);
  }
  return found;
}

function allOrders(): PurchaseOrder[] {
  return loadJson<PurchaseOrder[]>(dataFile('purchase-orders.json'));
}

function allStock(): StockItem[] {
  return loadJson<StockItem[]>(dataFile('stock.json'));
}

export function listOrders(status?: PurchaseOrderStatus): PurchaseOrder[] {
  const orders = allOrders();
  return status ? orders.filter((order) => order.status === status) : orders;
}

export function findOrder(id: string): PurchaseOrder | null {
  return allOrders().find((order) => order.id === id) ?? null;
}

export function findStock(sku: string): StockItem | null {
  return allStock().find((item) => item.sku === sku) ?? null;
}

export function orderIds(): string[] {
  return allOrders().map((order) => order.id);
}

export function stockSkus(): string[] {
  return allStock().map((item) => item.sku);
}
