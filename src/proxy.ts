import { NextResponse, type NextRequest } from "next/server";

// /mcp is both the MCP endpoint and its setup guide. MCP clients POST, or open an event stream with GET;
// everything else is a person or a crawler, who gets the page.
export function proxy(request: NextRequest) {
  const isPageRequest =
    (request.method === "GET" || request.method === "HEAD") &&
    !request.headers.get("accept")?.includes("text/event-stream");

  return isPageRequest
    ? NextResponse.next()
    : NextResponse.rewrite(new URL("/api/mcp", request.url));
}

export const config = { matcher: "/mcp" };
