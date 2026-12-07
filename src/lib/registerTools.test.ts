import type { McpServer } from '@modelcontextprotocol/server';
import { describe, expect, it, vi } from 'vitest';
import { registerTools } from './registerTools';

describe('registerTools', () => {
  it('registers the three ERP tools with descriptions and schemas', () => {
    const registerTool = vi.fn();
    const server = { registerTool } as unknown as McpServer;

    registerTools(server);

    expect(registerTool).toHaveBeenCalledTimes(3);
    expect(registerTool.mock.calls.map((call) => call[0])).toEqual([
      'list_purchase_orders',
      'get_purchase_order',
      'get_stock_level',
    ]);

    for (const [, config] of registerTool.mock.calls) {
      expect(config.description).toBeTruthy();
      expect(config.inputSchema).toBeTruthy();
    }
  });
});
