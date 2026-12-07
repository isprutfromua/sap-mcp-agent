import { afterEach, describe, expect, it } from 'vitest';
import { runAgent, type MessagesClient } from './agent';

const originalKey = process.env.ANTHROPIC_API_KEY;

afterEach(() => {
  if (originalKey === undefined) {
    delete process.env.ANTHROPIC_API_KEY;
  } else {
    process.env.ANTHROPIC_API_KEY = originalKey;
  }
});

describe('runAgent', () => {
  it('uses local tool selection without an API key', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const answer = await runAgent('stock SKU-1001');
    expect(answer).toContain('320');
    expect(answer).toMatch(/demo/i);
  });

  it('does not throw when the model names an unknown tool', async () => {
    const client: MessagesClient = {
      messages: {
        create: async (params: unknown) => {
          const call = params as { messages: unknown[] };
          if (call.messages.length === 1) {
            return {
              role: 'assistant',
              stop_reason: 'tool_use',
              content: [{ type: 'tool_use', id: 'tu_x', name: 'unknown_tool', input: {} }],
            };
          }
          return { role: 'assistant', stop_reason: 'end_turn', content: [] };
        },
      },
    };

    const answer = await runAgent('anything', client);
    expect(answer).toMatch(/Unknown tool/);
  });

  it('runs a tool-use loop with an injected messages client', async () => {
    const calls: unknown[] = [];
    const client: MessagesClient = {
      messages: {
        create: async (params: unknown) => {
          calls.push(params);
          if (calls.length === 1) {
            return {
              role: 'assistant',
              stop_reason: 'tool_use',
              content: [{ type: 'tool_use', id: 'tu_1', name: 'list_purchase_orders', input: { limit: 2 } }],
            };
          }
          return {
            role: 'assistant',
            stop_reason: 'end_turn',
            content: [{ type: 'text', text: 'Found two orders' }],
          };
        },
      },
    };

    const answer = await runAgent('list orders', client);

    expect(answer).toBe('Found two orders');
    expect(calls).toHaveLength(2);

    const secondCall = calls[1] as {
      messages: Array<{ content?: Array<{ type: string; tool_use_id?: string }> }>;
    };
    const toolResult = secondCall.messages.at(-1)?.content?.[0];
    expect(toolResult?.type).toBe('tool_result');
    expect(toolResult?.tool_use_id).toBe('tu_1');
  });
});
