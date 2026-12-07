import Anthropic from '@anthropic-ai/sdk';
import { pathToFileURL } from 'node:url';
import { selectTool } from './lib/selectTool';
import type { PurchaseOrderStatus } from './types';
import {
  getPurchaseOrder,
  getStockLevel,
  listPurchaseOrders,
  type ToolName,
  type ToolResult,
} from './lib/tools';

export type AgentMessage = {
  role?: string;
  stop_reason: string | null;
  content: Array<{
    type: string;
    id?: string;
    name?: string;
    input?: unknown;
    text?: string;
  }>;
};

export type MessagesClient = {
  messages: { create(params: unknown): Promise<AgentMessage> };
};

const toolDefinitions = [
  {
    name: 'list_purchase_orders',
    description: 'List purchase orders, optionally filtered by status and limited in count.',
    input_schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['draft', 'pending', 'approved', 'received'] },
        limit: { type: 'integer', minimum: 1, maximum: 50 },
      },
    },
  },
  {
    name: 'get_purchase_order',
    description: 'Get one purchase order by id, including its line items.',
    input_schema: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
    },
  },
  {
    name: 'get_stock_level',
    description: 'Get the on-hand quantity for a stock keeping unit.',
    input_schema: {
      type: 'object',
      properties: { sku: { type: 'string' } },
      required: ['sku'],
    },
  },
];

function invokeTool(name: ToolName, input: Record<string, unknown>): ToolResult {
  switch (name) {
    case 'get_purchase_order':
      return getPurchaseOrder({ id: String(input.id ?? '') });
    case 'get_stock_level':
      return getStockLevel({ sku: String(input.sku ?? '') });
    case 'list_purchase_orders':
      return listPurchaseOrders({
        status: input.status as PurchaseOrderStatus | undefined,
        limit: input.limit === undefined ? undefined : Number(input.limit),
      });
    default:
      return {
        content: [{ type: 'text', text: `Unknown tool: ${String(name)}` }],
        isError: true,
      };
  }
}

function textOf(message: AgentMessage): string {
  return message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('\n');
}

export async function runAgent(question: string, client?: MessagesClient): Promise<string> {
  const messagesClient = client
    ?? (process.env.ANTHROPIC_API_KEY ? (new Anthropic() as unknown as MessagesClient) : null);

  if (!messagesClient) {
    const selection = selectTool(question);
    const notice = 'Local demo mode: no ANTHROPIC_API_KEY.';
    if (!selection) {
      return `${notice} Ask a question about purchase orders or stock.`;
    }
    return `${notice} ${invokeTool(selection.name, selection.input).content[0].text}`;
  }

  const model = process.env.ANTHROPIC_MODEL ?? 'claude-haiku-5-5';
  const userMessage = { role: 'user', content: question };
  const first = await messagesClient.messages.create({
    model,
    max_tokens: 1024,
    messages: [userMessage],
    tools: toolDefinitions,
  });

  const toolUse = first.content.find((block) => block.type === 'tool_use');
  if (!toolUse) {
    return textOf(first);
  }

  const result = invokeTool(toolUse.name as ToolName, (toolUse.input ?? {}) as Record<string, unknown>);
  const second = await messagesClient.messages.create({
    model,
    max_tokens: 1024,
    messages: [
      userMessage,
      { role: first.role ?? 'assistant', content: first.content },
      {
        role: 'user',
        content: [{
          type: 'tool_result',
          tool_use_id: toolUse.id,
          content: result.content[0].text,
          is_error: result.isError,
        }],
      },
    ],
    tools: toolDefinitions,
  });

  return textOf(second) || result.content[0].text;
}

const invokedDirectly = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  runAgent(process.argv.slice(2).join(' '))
    .then((answer) => console.log(answer))
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
