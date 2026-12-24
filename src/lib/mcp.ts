import { siteUrl } from "@/config/seo/seo.config";

// The MCP server answers at /mcp. Its tools live in src/lib/mcp-tools.ts; this module holds its identity
// and feeds the /mcp guide and the AI context files.
const url = siteUrl("mcp");

export const MCP = {
  name: "devsloka-ui",
  version: "1.0.0",
  url,
  summary:
    "A free, hosted MCP server that lets AI coding agents search Devsloka UI, read a component's source and usage example, and follow the Anti-Slop design guide.",
  instructions: [
    "Devsloka UI is a free, MIT-licensed library of animated React components, page blocks, backgrounds and hooks for React 19 and Tailwind CSS v4, installed with the shadcn CLI.",
    "Call search_components to find items, then get_component for the props and source of the ones you pick. Use get_component_demo to see an item in use.",
    "Install with the command each tool returns; don't retype the source by hand. The installed file belongs to the user's project and can be edited.",
    "When building or redesigning a whole page, read get_design_guide first.",
  ].join("\n"),
} as const;

export const MCP_TOOLS = [
  { name: "search_components", body: "Finds components, blocks, backgrounds and hooks by name, purpose or type." },
  { name: "get_component", body: "Returns an item's source, props, dependencies, import path and install command." },
  { name: "get_component_demo", body: "Returns a working usage example with imports that match an installed project." },
  { name: "get_design_guide", body: "Returns the Anti-Slop guide: art directions, layout, motion, SEO and the ban list." },
] as const;

export const MCP_CLIENTS = [
  {
    name: "Claude Code",
    note: "Run this in your terminal, then type /mcp in Claude Code to check the connection.",
    command: `claude mcp add --transport http devsloka ${url}`,
  },
  {
    name: "Cursor",
    note: "Add this to .cursor/mcp.json in your project, or ~/.cursor/mcp.json for every project.",
    config: JSON.stringify({ mcpServers: { devsloka: { url } } }, null, 2),
  },
  {
    name: "VS Code",
    note: "Add this to .vscode/mcp.json, then select Start above the server name.",
    config: JSON.stringify({ servers: { devsloka: { type: "http", url } } }, null, 2),
  },
  {
    name: "Other clients",
    note: "Any client that supports remote servers over Streamable HTTP can use the URL directly. For clients that only run local commands, use mcp-remote:",
    config: JSON.stringify({ mcpServers: { devsloka: { command: "npx", args: ["-y", "mcp-remote", url] } } }, null, 2),
  },
] as const;

export const MCP_PROMPTS = [
  "Find a Devsloka pricing section with a monthly and yearly toggle and add it to my page.",
  "Show me the props for the Devsloka receipt printer, then use it for our order confirmation.",
  "Build a landing page for my app with Devsloka blocks. Read the design guide first and pick a preset.",
] as const;

export const MCP_FAQ = [
  {
    question: "Is it free? Do I need an account?",
    answer: "It is free, and there is no account or API key. The server only reads the open-source library, which is MIT licensed.",
  },
  {
    question: "Can it change my files?",
    answer: "No. Its tools only return text: search results, source code, examples and guidance. Your AI agent makes the changes in your project, under that agent's own permission settings.",
  },
  {
    question: "What does it receive from me?",
    answer: "Only what your agent sends in a tool call, such as a search phrase or a component name. It does not read your project.",
  },
  {
    question: "Can I use the shadcn MCP server instead?",
    answer: "Yes. Devsloka UI is in the shadcn registry directory as @devsloka, so the shadcn MCP server can search and install it too. The Devsloka server adds usage examples with matching imports and the design guide.",
  },
  {
    question: "How is this different from the Anti-Slop skill?",
    answer: "The skill is a folder you install, with a full landing page workflow and scripts that screenshot and audit the result. The MCP server needs no files in your project and gives any connected agent the component library plus the skill's written guidance.",
  },
] as const;
