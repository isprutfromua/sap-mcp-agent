export type PurchaseOrderStatus = 'draft' | 'pending' | 'approved' | 'received';

export type OrderLine = {
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type PurchaseOrder = {
  id: string;
  supplier: string;
  status: PurchaseOrderStatus;
  createdAt: string;
  currency: string;
  lines: OrderLine[];
};

export type StockItem = {
  sku: string;
  description: string;
  onHand: number;
  unit: string;
};
