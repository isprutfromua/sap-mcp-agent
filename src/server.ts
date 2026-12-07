import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { registerTools } from './lib/registerTools';

const server = new McpServer({ name: 'sap-mcp-agent', version: '1.0.0' });
registerTools(server);

const transport = new StdioServerTransport();
await server.connect(transport);
