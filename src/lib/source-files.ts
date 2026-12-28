/**
 * Text of the source files the site and the MCP server show, keyed by project path ("/src/registry/ui/dock.tsx").
 * They are bundled at build time instead of read from disk, because serverless hosts such as
 * Cloudflare Workers don't have the project's files at runtime.
 */
const files = import.meta.glob<string>(
  [
    "/src/registry/**/*.{ts,tsx}",
    "/src/components/devsloka-components/demo/**/*.{ts,tsx}",
    "/skills/devsloka-anti-slop/**/*.md",
  ],
  { query: "?raw", import: "default" }
);

/** Reads a file by its path from the project root, such as "src/registry/ui/dock.tsx". */
export async function readProjectFile(path: string) {
  const load = files[`/${path}`];
  if (!load) throw new Error(`${path} is not a bundled source file`);
  return load();
}
