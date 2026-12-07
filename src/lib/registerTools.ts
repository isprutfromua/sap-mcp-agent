import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import type { PurchaseOrderStatus } from '../types';
import { getPurchaseOrder, getStockLevel, listPurchaseOrders } from './tools';

export function registerTools(server: McpServer): void {
  server.registerTool(
    'list_purchase_orders',
    {
      description: 'List purchase orders, optionally filtered by status and limited in count.',
      inputSchema: z.object({
        status: z.enum(['draft', 'pending', 'approved', 'received']).optional(),
        limit: z.number().int().min(1).max(50).optional(),
      }),
    },
    async (args) => listPurchaseOrders(args as { status?: PurchaseOrderStatus; limit?: number }),
  );

  server.registerTool(
    'get_purchase_order',
    {
      description: 'Get one purchase order by id, including its line items.',
      inputSchema: z.object({ id: z.string().min(1) }),
    },
    async (args) => getPurchaseOrder(args as { id: string }),
  );

  server.registerTool(
    'get_stock_level',
    {
      description: 'Get the on-hand quantity for a stock keeping unit.',
      inputSchema: z.object({ sku: z.string().min(1) }),
    },
    async (args) => getStockLevel(args as { sku: string }),
  );
}
