# SAP MCP Agent

A small MCP server with three ERP-style tools and an agent CLI that calls them. The same tool handlers work with a real Claude API key or with a local selector that needs no key.

## Tools

- `list_purchase_orders` with optional `status` (`draft`, `pending`, `approved`, `received`) and `limit` from 1 to 50.
- `get_purchase_order` with a required `id`, for example `PO-1001`.
- `get_stock_level` with a required `sku`, for example `SKU-1001`.

## Run the demo

```bash
npm install
npm run build
npm run start:agent -- "stock SKU-1001"
```

Without `ANTHROPIC_API_KEY`, the CLI selects a tool from keywords in the question and prints its result. No network access or payment is needed.

## Use with an MCP client

Build the server first, then add it to the client's MCP configuration:

```json
{
  "mcpServers": {
    "sap-mcp-agent": {
      "command": "node",
      "args": ["/absolute/path/to/sap-mcp-agent/dist/server.js"]
    }
  }
}
```

The server reads JSON-RPC over stdio. It reads the data files next to `dist/server.js`, so the absolute path works from any working directory.

## Use with Claude

Set `ANTHROPIC_API_KEY` in your environment. The agent then runs a tool-use loop: Claude chooses a tool, the handler runs locally, and the result goes back to Claude. Set `ANTHROPIC_MODEL` to change the default `claude-haiku-5-5`.

```bash
npm run start:agent -- "which orders are approved?"
```

### Example dialogue

> **User:** Which purchase orders are approved?
> **Agent:** Calls `list_purchase_orders` with `status: "approved"` and returns PO-1001 and PO-1005.

> **User:** How many steel brackets are on hand?
> **Agent:** Calls `get_stock_level` with `sku: "SKU-1001"` and returns 320 pcs.

## Skills demonstrated

- TypeScript and Node.js with a typed repository layer over local data.
- An MCP server over stdio with Zod input schemas and recoverable tool errors.
- Anthropic function calling with a two-round tool loop and a key-free fallback.
- Vitest unit tests and checks in GitHub Actions.
- ERP domain mock data for purchase orders and stock.

## Related project

The companion repository shows a Fiori-style UI over the same ERP domain: [fiori-orders-dashboard](https://github.com/isprutfromua/fiori-orders-dashboard).

## Data

All orders and stock items are local mock data under `src/data`. The tools have no SAP connection and need no credentials.
