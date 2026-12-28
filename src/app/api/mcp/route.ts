import { createMcpHandler } from "mcp-handler";
import { MCP } from "@/lib/mcp";
import { registerTools } from "@/lib/mcp-tools";

// Public URL: /mcp (see the rewrites in next.config.ts).
const handler = createMcpHandler(registerTools, {
  serverInfo: { name: MCP.name, version: MCP.version },
  instructions: MCP.instructions,
});

export { handler as GET, handler as POST, handler as DELETE };
